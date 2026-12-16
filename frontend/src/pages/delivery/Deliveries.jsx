import { useState } from 'react';
import { api } from '../../api.js';
import { usePoll } from '../../usePoll.js';
import LiveMap from '../../components/LiveMap.jsx';
import { money, STATUS_TEXT } from '../../utils.js';

export default function Deliveries() {
  const { data, error, reload } = usePoll('/delivery', 2000);
  const [otp, setOtp] = useState('');
  if (!data) return <p>{error || 'Loading...'}</p>;

  async function send(path, options) {
    try {
      await api(path, options);
      setOtp('');
    } catch (e) {
      window.alert(e.message);
    }
    reload();
  }

  const o = data.active;
  let points = [];
  if (o) {
    points = [{ type: 'restaurant', ...o.restaurant_location }, { type: 'home', ...o.location }];
    if (o.rider_position) points.push({ type: 'rider', ...o.rider_position });
  }
  const pickedUp = o?.order_status === 'PICKED_UP';
  const arrived = o?.rider_position?.arrived;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="card flex items-center justify-between">
        <p className="font-extrabold">{data.online ? '🟢 You are online' : '⚪ You are offline'}</p>
        <button className="btn" onClick={() => send('/delivery/online', { method: 'PATCH', body: { online: !data.online } })}>{data.online ? 'Go offline' : 'Go online'}</button>
      </div>

      {o && (
        <div className="card space-y-3">
          <h2 className="font-extrabold">{pickedUp ? 'Deliver to customer' : 'Go to restaurant'} · {STATUS_TEXT[o.order_status]}</h2>
          <LiveMap points={points} route={pickedUp ? o.route_drop : o.route_pickup} height={340} />
          <p className="text-sm"><b>{o.restaurant_name}</b> → <b>{o.customer_name}</b>, {o.address} ({o.distance_km} km)</p>
          <p className="text-sm">{o.items.map(i => `${i.quantity} × ${i.item_name}`).join(', ')}</p>
          <p className="text-sm">You earn <b>{money(o.earning)}</b>{o.tip > 0 && ` (includes ${money(o.tip)} tip)`}</p>
          {o.collect_cash > 0 && <p className="rounded-xl bg-amber-100 p-2 text-sm font-bold">Collect {money(o.collect_cash)} in cash</p>}
          {!pickedUp ? (
            <button className="btn w-full" disabled={!arrived || o.order_status !== 'READY'} onClick={() => send(`/delivery/orders/${o.order_id}/pickup`, { method: 'POST' })}>
              {!arrived ? 'Riding to restaurant...' : o.order_status !== 'READY' ? 'Waiting for food to be ready' : 'Picked up the order'}
            </button>
          ) : (
            <div className="flex gap-2">
              <input className="input" inputMode="numeric" maxLength="4" placeholder="Customer's 4-digit OTP" value={otp} onChange={e => setOtp(e.target.value)} />
              <button className="btn whitespace-nowrap" disabled={!arrived || otp.length !== 4} onClick={() => send(`/delivery/orders/${o.order_id}/deliver`, { method: 'POST', body: { otp } })}>
                {arrived ? 'Complete delivery' : 'Riding...'}
              </button>
            </div>
          )}
        </div>
      )}

      {!o && data.online && !data.offers.length && <p className="text-stone-500">Waiting for new orders. They appear once a restaurant accepts.</p>}
      {data.offers.map(offer => (
        <div key={offer.order_id} className="card">
          <div className="flex justify-between font-bold"><span>{offer.restaurant_name}</span><span className="text-green-600">{money(offer.earning)}</span></div>
          <p className="text-sm text-stone-500">Drop: {offer.address} · {offer.distance_km} km</p>
          <button className="btn mt-2 w-full" onClick={() => send(`/delivery/orders/${offer.order_id}/accept`, { method: 'POST' })}>Accept delivery</button>
        </div>
      ))}
    </div>
  );
}
