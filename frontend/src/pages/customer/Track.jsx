import { useParams } from 'react-router-dom';
import { api } from '../../api.js';
import { usePoll } from '../../usePoll.js';
import LiveMap from '../../components/LiveMap.jsx';
import Bill from '../../components/Bill.jsx';
import { money, when, STATUS_TEXT } from '../../utils.js';

const STEPS = ['PLACED', 'PREPARING', 'READY', 'PICKED_UP', 'DELIVERED'];

export default function Track() {
  const { id } = useParams();
  const { data: order, error, reload } = usePoll(`/orders/${id}`, 2000);
  if (!order) return <p>{error || 'Loading...'}</p>;

  const stopped = ['CANCELLED', 'REJECTED'].includes(order.order_status);
  const rider = order.rider_position;
  const points = [{ type: 'restaurant', ...order.restaurant_location }, { type: 'home', ...order.location }];
  if (rider) points.push({ type: 'rider', ...rider });

  let headline = STATUS_TEXT[order.order_status];
  if (order.order_status === 'PLACED') headline = 'Waiting for the restaurant to accept';
  else if (order.order_status === 'PICKED_UP') headline = rider?.arrived ? 'Your delivery partner is at your door' : 'On the way to you';
  else if (order.order_status === 'PREPARING') headline = `Food is being prepared (about ${order.prep_minutes} min)`;

  async function send(path, options) {
    try { await api(path, options); } catch (e) { window.alert(e.message); }
    reload();
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="card">
          <h1 className="text-xl font-extrabold">{headline}</h1>
          <p className="text-sm text-stone-500">Order #{order.order_id} from {order.restaurant_name}</p>
          {order.rider && <p className="mt-2 text-sm">🛵 <b>{order.rider.name}</b> {order.rider.phone} {order.rider.number_plate && `· ${order.rider.vehicle_type} ${order.rider.number_plate}`}</p>}
          {!stopped && order.order_status !== 'DELIVERED' && (
            <p className="mt-3 rounded-xl bg-brand-50 p-3 text-center">Delivery OTP: <b className="text-2xl tracking-widest">{order.delivery_otp}</b></p>
          )}
          {order.payment_status === 'REFUNDED' && <p className="mt-2 text-green-700">{money(order.bill.total)} refunded (simulated).</p>}
        </div>
        <LiveMap points={points} route={order.route_drop} height={360} />
        {!stopped && (
          <ol className="card space-y-2">
            {STEPS.map(step => (
              <li key={step} className={`flex justify-between text-sm ${order.times[step] ? 'font-bold' : 'text-stone-400'}`}>
                <span>{order.times[step] ? '✅' : '⚪'} {STATUS_TEXT[step]}</span>
                <span>{order.times[step] ? when(order.times[step]) : ''}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
      <div className="card h-fit">
        <h2 className="mb-2 font-extrabold">Bill details</h2>
        {order.items.map(i => <p key={i.item_id} className="text-sm">{i.quantity} × {i.item_name}</p>)}
        <div className="my-3 border-t" />
        <Bill bill={order.bill} />
        <p className="mt-2 text-xs text-stone-500">Payment: {order.payment_method} ({order.payment_status})</p>
        {order.order_status === 'PLACED' && (
          <button className="btn-light mt-3 w-full" onClick={() => window.confirm('Cancel this order?') && send(`/orders/${id}/cancel`, { method: 'PATCH' })}>Cancel order</button>
        )}
        {order.order_status === 'DELIVERED' && (
          <div className="mt-3 text-center">
            <p className="text-sm font-bold">{order.stars ? 'Your rating' : 'Rate this order'}</p>
            {[1, 2, 3, 4, 5].map(n => (
              <button key={n} disabled={!!order.stars} aria-label={`${n} stars`} className={`text-3xl ${n <= (order.stars || 0) ? 'text-amber-400' : 'text-stone-300'}`}
                onClick={() => send(`/orders/${id}/rating`, { method: 'POST', body: { stars: n } })}>★</button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
