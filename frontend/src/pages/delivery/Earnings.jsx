import { usePoll } from '../../usePoll.js';
import { money, when } from '../../utils.js';

export default function Earnings() {
  const { data, error } = usePoll('/delivery', 5000);
  if (!data) return <p>{error || 'Loading...'}</p>;
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      <div className="card">
        <p className="text-sm text-stone-500">Total earnings ({data.history.length} deliveries)</p>
        <p className="text-3xl font-extrabold">{money(data.earnings)}</p>
        <p className="text-xs text-stone-500">₹25 base + ₹7 per km + 100% of tips</p>
      </div>
      {data.history.map(o => (
        <div key={o.order_id} className="card flex justify-between text-sm">
          <span>{o.restaurant_name} → {o.customer_name} · {o.distance_km} km<br /><span className="text-stone-400">{when(o.created_at)}</span></span>
          <b>{money(o.earning)}</b>
        </div>
      ))}
    </div>
  );
}
