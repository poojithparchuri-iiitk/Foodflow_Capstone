import { usePoll } from '../../usePoll.js';
import { money, when } from '../../utils.js';

export default function Earnings() {
  const { data, error } = usePoll('/restaurant', 5000);
  if (!data) return <p>{error || 'Loading...'}</p>;
  const done = data.orders.filter(o => o.order_status === 'DELIVERED');
  const sum = pick => done.reduce((s, o) => s + pick(o), 0);

  return (
    <>
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        {[['Delivered orders', done.length], ['Item sales', money(sum(o => o.item_total))], ['Your payout', money(sum(o => o.settlement.restaurant_payout))]].map(([label, value]) => (
          <div key={label} className="card"><p className="text-sm text-stone-500">{label}</p><p className="text-2xl font-extrabold">{value}</p></div>
        ))}
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead><tr className="border-b">{['Order', 'Item total', 'Discount', 'Packaging', 'Commission 20%', 'GST on commission', 'Payout'].map(h => <th key={h} className="p-2">{h}</th>)}</tr></thead>
          <tbody>
            {done.map(o => (
              <tr key={o.order_id} className="border-b">
                <td className="p-2 text-left">#{String(o.order_id).slice(-5)}<br /><span className="text-xs text-stone-400">{when(o.created_at)}</span></td>
                <td className="p-2">{money(o.item_total)}</td>
                <td className="p-2">-{money(o.discount)}</td>
                <td className="p-2">{money(o.packaging)}</td>
                <td className="p-2">-{money(o.settlement.commission)}</td>
                <td className="p-2">-{money(o.settlement.commission_gst)}</td>
                <td className="p-2 font-bold">{money(o.settlement.restaurant_payout)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!done.length && <p className="p-3 text-stone-500">No delivered orders yet.</p>}
      </div>
    </>
  );
}
