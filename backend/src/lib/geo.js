// Distances, road routes and the simulated rider.
const CITY_CENTRE = { lat: 15.8281, lng: 78.0373 }; // Kurnool

// Seconds the simulated rider takes for each leg (kept short for demos)
const TO_RESTAURANT_SECONDS = Number(process.env.SIM_PICKUP_SECONDS || 30);
const TO_CUSTOMER_SECONDS = Number(process.env.SIM_DROP_SECONDS || 60);

function straightKm(a, b) {
  const rad = d => (d * Math.PI) / 180;
  const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lng - a.lng) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// Roads are longer than a straight line, so add 30%
const roadKm = (a, b) => Math.round(straightKm(a, b) * 1.3 * 10) / 10;

// Road path from the free OSRM server; a straight line if it cannot be reached
async function getRoute(a, b) {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
    const data = await res.json();
    const points = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
    return [[a.lat, a.lng], ...points, [b.lat, b.lng]];
  } catch {
    return [[a.lat, a.lng], [b.lat, b.lng]];
  }
}

// Position after travelling `fraction` (0 to 1) of the path
function pointAlong(path, fraction) {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]));
  let left = lengths.reduce((s, x) => s + x, 0) * fraction;
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] && lengths[i] > 0) {
      const t = left / lengths[i];
      return { lat: path[i][0] + (path[i + 1][0] - path[i][0]) * t, lng: path[i][1] + (path[i + 1][1] - path[i][1]) * t };
    }
    left -= lengths[i];
  }
  const last = path[path.length - 1];
  return { lat: last[0], lng: last[1] };
}

// Where the rider is right now, worked out from the time each leg started
function riderState(order, now = Date.now()) {
  if (!order.rider || ['DELIVERED', 'CANCELLED', 'REJECTED'].includes(order.order_status)) return null;
  const pickedUp = order.order_status === 'PICKED_UP';
  const started = pickedUp ? order.times.PICKED_UP : order.rider.assigned_at;
  const seconds = pickedUp ? TO_CUSTOMER_SECONDS : TO_RESTAURANT_SECONDS;
  const path = pickedUp ? order.route_drop : order.route_pickup;
  const progress = Math.min(1, (now - new Date(started).getTime()) / (seconds * 1000));
  return { ...pointAlong(path, progress), progress, arrived: progress >= 1, heading_to: pickedUp ? 'CUSTOMER' : 'RESTAURANT' };
}

module.exports = { CITY_CENTRE, roadKm, straightKm, getRoute, pointAlong, riderState };
