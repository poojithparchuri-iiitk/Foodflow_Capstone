import { Link } from 'react-router-dom';

export default function RestaurantCard({ r, to }) {
  const closed = r.KITCHEN_STATUS !== 'OPEN';
  return (
    <Link to={to} className="group block transition hover:-translate-y-1">
      <div className="relative h-44 overflow-hidden rounded-2xl bg-stone-200 shadow-sm group-hover:shadow-xl">
        <img src={r.IMAGE_URL} alt={r.RESTAURANT_NAME} className={`h-full w-full object-cover transition duration-500 group-hover:scale-110 ${closed ? 'grayscale' : ''}`} />
        <span className="absolute left-2 top-2 rounded-lg bg-white px-2 py-0.5 text-xs font-extrabold text-green-700">★ {r.rating}</span>
        {closed && <span className="absolute inset-x-0 bottom-0 bg-black/70 py-1 text-center text-sm font-bold text-white">Closed now</span>}
      </div>
      <h3 className="mt-2 font-extrabold">{r.RESTAURANT_NAME}</h3>
      <p className="text-sm text-stone-500">{r.CUISINE} · ₹{r.price_for_two} for two</p>
      <p className="line-clamp-1 text-sm text-stone-400">{r.DESCRIPTION}</p>
    </Link>
  );
}
