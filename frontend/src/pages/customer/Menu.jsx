import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { usePoll } from '../../usePoll.js';
import { useCart } from '../../context/CartContext.jsx';
import VegMark from '../../components/VegMark.jsx';
import { money } from '../../utils.js';

export default function Menu() {
  const { id } = useParams();
  const { data, error } = usePoll(`/restaurants/${id}`, 10000);
  const cart = useCart();
  const [veg, setVeg] = useState(false);
  const [search, setSearch] = useState('');
  if (!data) return <p>{error || 'Loading...'}</p>;

  const { restaurant } = data;
  const open = restaurant.KITCHEN_STATUS === 'OPEN';
  const dishes = data.dishes.filter(d => (!veg || d.is_veg === 'Y') && d.item_name.toLowerCase().includes(search.toLowerCase()));
  const sections = [...new Set(dishes.map(d => d.category_name))];
  const quantity = dish => cart.items.find(i => i.item_id === dish.item_id)?.quantity || 0;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="card mb-4">
        <h1 className="text-2xl font-extrabold">{restaurant.RESTAURANT_NAME}</h1>
        <p className="font-bold text-green-700">★ {restaurant.rating}</p>
        <p className="text-sm text-stone-500">{restaurant.DESCRIPTION}</p>
        {!open && <p className="mt-2 font-bold text-red-600">This restaurant is closed right now.</p>}
      </div>
      <input className="input mb-3" placeholder="Search in this menu" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="mb-2 flex flex-wrap gap-2">
        <button className={`chip ${veg ? 'chip-on' : ''}`} onClick={() => setVeg(!veg)}>Veg only</button>
        {sections.map(s => <button key={s} className="chip" onClick={() => document.getElementById('sec-' + s)?.scrollIntoView({ behavior: 'smooth' })}>{s}</button>)}
      </div>
      {!dishes.length && <p className="text-stone-500">No dishes to show.</p>}
      {sections.map(section => (
        <section key={section} id={'sec-' + section} className="scroll-mt-20">
          <h2 className="mt-6 text-lg font-extrabold">{section}</h2>
          {dishes.filter(d => d.category_name === section).map(d => {
        const available = open && d.is_available === 'Y' && d.quantity_on_hand > 0;
        const q = quantity(d);
        return (
          <div key={d.item_id} className="flex justify-between gap-4 border-b border-stone-200 py-5">
            <div>
              <h3 className="font-bold"><VegMark veg={d.is_veg} />{d.item_name}</h3>
              <p className="font-semibold">{money(d.price)}</p>
              <p className="mt-1 text-sm text-stone-500">{d.description}</p>
            </div>
            <div className="w-32 shrink-0 text-center">
              <img src={d.image_url} alt={d.item_name} className="h-28 w-32 rounded-2xl object-cover" />
              {!available ? <p className="mt-2 text-sm font-bold text-stone-400">Unavailable</p> : q ? (
                <div className="mx-auto mt-2 flex w-28 items-center justify-between rounded-xl border border-stone-300 bg-white px-3 py-1.5 font-extrabold text-green-600">
                  <button aria-label="Remove one" onClick={() => cart.change(restaurant, d, -1)}>−</button>
                  <span>{q}</span>
                  <button aria-label="Add one" disabled={q >= d.quantity_on_hand} onClick={() => cart.change(restaurant, d, 1)}>+</button>
                </div>
              ) : (
                <button className="btn-light mt-2 w-28 !text-green-600" onClick={() => cart.change(restaurant, d, 1)}>ADD</button>
              )}
            </div>
          </div>
        );
      })}
        </section>
      ))}
      {cart.count > 0 && (
        <Link to="/customer/cart" className="fixed inset-x-4 bottom-4 z-30 mx-auto flex max-w-3xl justify-between rounded-2xl bg-green-600 px-5 py-4 font-extrabold text-white shadow-xl">
          <span>{cart.count} item(s) | {money(cart.total)}</span><span>View cart →</span>
        </Link>
      )}
    </div>
  );
}
