import { useState } from 'react';
import { usePoll } from '../usePoll.js';
import { CUISINES } from '../roles.js';
import RestaurantCard from './RestaurantCard.jsx';

// Search, cuisine tiles and filters. Used on the home page and the customer page.
export default function Browse({ linkFor }) {
  const { data, error } = usePoll('/restaurants', 15000);
  const [search, setSearch] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [veg, setVeg] = useState(false);
  const [sort, setSort] = useState('');

  const q = search.toLowerCase();
  let list = (data || []).filter(r =>
    [r.RESTAURANT_NAME, r.CUISINE, ...r.dish_names].join(' ').toLowerCase().includes(q) &&
    (!cuisine || r.CUISINE === cuisine) && (!veg || r.has_veg));
  if (sort === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
  if (sort === 'price') list = [...list].sort((a, b) => a.price_for_two - b.price_for_two);

  return (
    <div id="browse">
      <input className="input mb-4 !py-3" placeholder="🔍 Search for restaurants or dishes" value={search} onChange={e => setSearch(e.target.value)} />
      <h2 className="mb-2 text-lg font-extrabold">What&apos;s on your mind?</h2>
      <div className="mb-4 flex gap-4 overflow-x-auto pb-2">
        {CUISINES.map(([name, icon]) => (
          <button key={name} onClick={() => setCuisine(cuisine === name ? '' : name)} className="shrink-0 text-center">
            <span className={`flex h-20 w-20 items-center justify-center rounded-full text-4xl transition hover:scale-110 ${cuisine === name ? 'bg-brand-200 ring-4 ring-brand-500' : 'bg-white shadow'}`}>{icon}</span>
            <span className="mt-1 block text-xs font-bold">{name}</span>
          </button>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-2">
        <button className={`chip ${veg ? 'chip-on' : ''}`} onClick={() => setVeg(!veg)}>Has veg</button>
        <button className={`chip ${sort === 'rating' ? 'chip-on' : ''}`} onClick={() => setSort(sort === 'rating' ? '' : 'rating')}>Top rated</button>
        <button className={`chip ${sort === 'price' ? 'chip-on' : ''}`} onClick={() => setSort(sort === 'price' ? '' : 'price')}>Price: low to high</button>
      </div>
      <p className="mb-3 text-sm font-bold text-stone-500">{data ? `${list.length} restaurants` : error || 'Loading...'}</p>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {list.map(r => <RestaurantCard key={r.RESTAURANT_ID} r={r} to={linkFor(r)} />)}
      </div>
    </div>
  );
}
