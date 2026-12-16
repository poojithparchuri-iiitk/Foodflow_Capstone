import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';

const ICONS = { restaurant: '🍽️', home: '🏠', rider: '🛵' };
const STYLE = 'https://tiles.openfreemap.org/styles/liberty';

// points: [{ type, lat, lng }]  route: [[lat, lng]]  onPick: called when the map is clicked
export default function LiveMap({ points, route, onPick, height = 320 }) {
  const box = useRef(null);
  const map = useRef(null);
  const markers = useRef({});
  const fitted = useRef('');
  const pick = useRef(onPick);
  const [ready, setReady] = useState(false);
  pick.current = onPick;

  useEffect(() => {
    const m = new maplibregl.Map({ container: box.current, style: STYLE, center: [78.0373, 15.8281], zoom: 13 });
    m.addControl(new maplibregl.NavigationControl());
    m.on('load', () => setReady(true));
    m.on('click', e => pick.current?.({ lat: e.lngLat.lat, lng: e.lngLat.lng }));
    map.current = m;
    return () => { m.remove(); markers.current = {}; fitted.current = ''; setReady(false); };
  }, []);

  // Markers: create once, then just move them
  useEffect(() => {
    const m = map.current;
    Object.keys(markers.current).forEach(type => {
      if (!points.some(p => p.type === type)) { markers.current[type].remove(); delete markers.current[type]; }
    });
    points.forEach(p => {
      if (!markers.current[p.type]) {
        const el = document.createElement('div');
        el.className = 'map-pin';
        el.textContent = ICONS[p.type];
        markers.current[p.type] = new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).addTo(m);
      }
      markers.current[p.type].setLngLat([p.lng, p.lat]);
    });
    // Re-centre only when a new fixed point appears, not each time the rider moves
    const fixed = points.filter(p => p.type !== 'rider');
    const key = fixed.map(p => p.type).join();
    if (fixed.length && fitted.current !== key) {
      const bounds = new maplibregl.LngLatBounds();
      points.forEach(p => bounds.extend([p.lng, p.lat]));
      m.fitBounds(bounds, { padding: 50, maxZoom: 15, duration: 0 });
      fitted.current = key;
    }
  });

  // Route line
  useEffect(() => {
    const m = map.current;
    if (!ready) return;
    const data = { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: (route || []).map(([lat, lng]) => [lng, lat]) } };
    if (m.getSource('route')) m.getSource('route').setData(data);
    else {
      m.addSource('route', { type: 'geojson', data });
      m.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#f97316', 'line-width': 5 } });
    }
  }, [route, ready]);

  return <div ref={box} style={{ height }} className="w-full overflow-hidden rounded-2xl border border-stone-200" />;
}
