import { useState } from 'react';
import { api } from '../../api.js';
import { usePoll } from '../../usePoll.js';
import { money, when, STATUS_TEXT } from '../../utils.js';

const TABS = { New: ['PLACED'], Preparing: ['PREPARING'], 'Ready / on the way': ['READY', 'PICKED_UP'], Past: ['DELIVERED', 'CANCELLED', 'REJECTED'] };

export default function Orders() {
  const { data, error, reload } = usePoll('/restaurant', 3000);
  const [tab, setTab] = useState('New');
  const [prep, setPrep] = useState({});
  if (!data) return <p>{error || 'Loading...'}</p>;

  async function send(path, options) {
    try { await api(path, options); } catch (e) { window.alert(e.message); }
    reload();
  }

  const open = data.restaurant.KITCHEN_STATUS === 'OPEN';
  const list = data.orders.filter(o => TABS[tab].includes(o.order_status));

  return (
    <div className="mx-auto max-w-3xl">
      <div className="card mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold">{data.restaurant.RESTAURANT_NAME}</h1>
          <p className={`text-sm font-bold ${open ? 'text-green-600' : 'text-red-600'}`}>{open ? 'Accepting orders' : 'Closed'}</p>
        </div>
        <button className="btn-light" onClick={() => send('/restaurant/status', { method: 'PATCH', body: { open: !open } })}>{open ? 'Close' : 'Open'} restaurant</button>
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        {Object.keys(TABS).map(t => (
          <button key={t} className={`chip ${tab === t ? 'chip-on' : ''}`} onClick={() => setTab(t)}>
            {t} ({data.orders.filter(o => TABS[t].includes(o.order_status)).length})
          </button>
        ))}
      </div>
      {!list.length && <p className="text-stone-500">No orders here.</p>}
      {list.map(o => (
        <div key={o.order_id} className="card mb-3">
          <div className="flex justify-between font-bold"><span>#{String(o.order_id).slice(-5)} · {o.customer_name}</span><span>{STATUS_TEXT[o.order_status]}</span></div>
          <p className="text-xs text-stone-500">{when(o.created_at)} · {o.payment_method}{o.rider_name && ` · Rider: ${o.rider_name}`}</p>
          <ul className="my-2 text-sm">{o.items.map(i => <li key={i.item_id}>{i.quantity} × {i.item_name}</li>)}</ul>
          <p className="text-sm">Item total {money(o.item_total)} · You receive <b>{money(o.settlement.restaurant_payout)}</b></p>
          {o.order_status === 'PLACED' && (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
              Prep time
              <input type="number" min="5" max="90" className="input !w-20" value={prep[o.order_id] ?? 20} onChange={e => setPrep({ ...prep, [o.order_id]: e.target.value })} /> min
              <button className="btn" onClick={() => send(`/restaurant/orders/${o.order_id}/accept`, { method: 'POST', body: { prep_minutes: prep[o.order_id] ?? 20 } })}>Accept</button>
              <button className="btn-light" onClick={() => window.confirm('Reject this order?') && send(`/restaurant/orders/${o.order_id}/reject`, { method: 'POST' })}>Reject</button>
            </div>
          )}
          {o.order_status === 'PREPARING' && <button className="btn mt-3" onClick={() => send(`/restaurant/orders/${o.order_id}/ready`, { method: 'POST' })}>Food is ready</button>}
        </div>
      ))}
    </div>
  );
}
