import { usePoll } from '../../usePoll.js';
import Browse from '../../components/Browse.jsx';
import FoodAssistant from '../../components/customer/FoodAssistant.jsx';

export default function Home() {
  const coupons = usePoll('/coupons', 0).data || [];
  return (
    <>
      <div className="mb-5 flex gap-3 overflow-x-auto">
        {coupons.map(c => (
          <div key={c.code} className="min-w-[240px] flex-1 rounded-2xl bg-gradient-to-r from-brand-500 to-amber-400 p-4 text-white">
            <p className="text-lg font-extrabold">{c.code}</p>
            <p className="text-xs">{c.text}</p>
          </div>
        ))}
      </div>
      <Browse linkFor={r => `/customer/restaurant/${r.RESTAURANT_ID}`} />
      <FoodAssistant />
    </>
  );
}
