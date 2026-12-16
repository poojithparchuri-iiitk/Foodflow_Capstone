import { Link } from 'react-router-dom';
import { usePoll } from '../../usePoll.js';
import { money, when, STATUS_TEXT } from '../../utils.js';

export default function Orders() {
  const { data, error } = usePoll('/orders/my', 5000);
  if (!data) return <p>{error || 'Loading...'}</p>;
  if (!data.length) return <p>No orders yet.</p>;
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {data.map(o => (
        <Link key={o.order_id} to={`/customer/orders/${o.order_id}`} className="card block">
          <div className="flex justify-between font-bold"><span>{o.restaurant_name}</span><span>{money(o.bill.total)}</span></div>
          <p className="text-sm text-stone-500">{o.items.map(i => `${i.quantity} × ${i.item_name}`).join(', ')}</p>
          <p className="text-sm"><b className="text-brand-600">{STATUS_TEXT[o.order_status]}</b> · {when(o.created_at)}</p>
        </Link>
      ))}
    </div>
  );
}
