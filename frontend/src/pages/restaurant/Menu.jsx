import { useState } from 'react';
import { api } from '../../api.js';
import { usePoll } from '../../usePoll.js';
import VegMark from '../../components/VegMark.jsx';
import { money } from '../../utils.js';

const EMPTY = { item_name: '', description: '', price: '', quantity_on_hand: 30, is_veg: 'Y', image_url: '' };

export default function Menu() {
  const { data, error, reload } = usePoll('/restaurant', 0);
  const [form, setForm] = useState(EMPTY);
  const [profile, setProfile] = useState(null);
  if (!data) return <p>{error || 'Loading...'}</p>;

  const set = field => e => setForm({ ...form, [field]: e.target.value });

  async function send(path, options) {
    try {
      await api(path, options);
      reload();
      return true;
    } catch (e) {
      window.alert(e.message);
      return false;
    }
  }

  async function save(e) {
    e.preventDefault();
    const path = form.item_id ? `/restaurant/dishes/${form.item_id}` : '/restaurant/dishes';
    if (await send(path, { method: form.item_id ? 'PUT' : 'POST', body: form })) setForm(EMPTY);
  }

  const setInfo = field => e => setProfile({ ...profile, [field]: e.target.value });

  async function saveProfile(e) {
    e.preventDefault();
    if (await send('/restaurant/profile', { method: 'PUT', body: profile })) setProfile(null);
  }

  const r = data.restaurant;

  return (
    <div className="space-y-5">
      {profile ? (
        <form onSubmit={saveProfile} className="card space-y-2">
          <h2 className="font-extrabold">Edit profile</h2>
          <input className="input" placeholder="Restaurant name" required value={profile.RESTAURANT_NAME} onChange={setInfo('RESTAURANT_NAME')} />
          <input className="input" placeholder="Description" value={profile.DESCRIPTION} onChange={setInfo('DESCRIPTION')} />
          <input className="input" placeholder="Address" value={profile.ADDRESS} onChange={setInfo('ADDRESS')} />
          <input className="input" type="url" placeholder="Restaurant image URL" required value={profile.IMAGE_URL} onChange={setInfo('IMAGE_URL')} />
          <img src={profile.IMAGE_URL} alt="Preview" className="h-40 w-full rounded-xl object-cover" />
          <button className="btn">Save profile</button>
          <button type="button" className="btn-light ml-2" onClick={() => setProfile(null)}>Cancel</button>
        </form>
      ) : (
        <div className="card flex flex-wrap items-center gap-3">
          <img src={r.IMAGE_URL} alt="" className="h-20 w-28 rounded-xl object-cover" />
          <div className="min-w-[160px] flex-1">
            <p className="font-extrabold">{r.RESTAURANT_NAME}</p>
            <p className="text-sm text-stone-500">{r.DESCRIPTION}</p>
            <p className="text-sm text-stone-500">{r.ADDRESS}</p>
          </div>
          <button className="btn-light" onClick={() => setProfile(r)}>Edit profile</button>
        </div>
      )}
    <div className="grid gap-5 lg:grid-cols-3">
      <form onSubmit={save} className="card h-fit space-y-2">
        <h2 className="font-extrabold">{form.item_id ? 'Edit dish' : 'Add dish'}</h2>
        <input className="input" placeholder="Dish name" required value={form.item_name} onChange={set('item_name')} />
        <input className="input" placeholder="Description" value={form.description} onChange={set('description')} />
        <label className="block text-xs">Price (₹)<input className="input" type="number" min="1" required value={form.price} onChange={set('price')} /></label>
        <label className="block text-xs">Stock<input className="input" type="number" min="0" required value={form.quantity_on_hand} onChange={set('quantity_on_hand')} /></label>
        <select className="input" value={form.is_veg} onChange={set('is_veg')}><option value="Y">Veg</option><option value="N">Non-veg</option></select>
        <input className="input" type="url" placeholder="Dish image URL" required value={form.image_url} onChange={set('image_url')} />
        {form.image_url && <img src={form.image_url} alt="Preview" className="h-32 w-full rounded-xl object-cover" />}
        <button className="btn w-full">Save dish</button>
        {form.item_id && <button type="button" className="btn-light w-full" onClick={() => setForm(EMPTY)}>Cancel</button>}
      </form>
      <div className="space-y-3 lg:col-span-2">
        {!data.dishes.length && <p className="text-stone-500">No dishes yet. Add your first one.</p>}
        {data.dishes.map(d => (
          <div key={d.item_id} className="card flex flex-wrap items-center gap-3">
            <img src={d.image_url} alt="" className="h-16 w-16 rounded-xl object-cover" />
            <div className="min-w-[140px] flex-1">
              <p className="font-bold"><VegMark veg={d.is_veg} />{d.item_name}</p>
              <p className="text-sm text-stone-500">{money(d.price)} · stock {d.quantity_on_hand}</p>
            </div>
            <button className={`chip ${d.is_available === 'Y' ? 'chip-on' : ''}`} onClick={() => send(`/restaurant/dishes/${d.item_id}`, { method: 'PUT', body: { is_available: d.is_available === 'Y' ? 'N' : 'Y' } })}>
              {d.is_available === 'Y' ? 'Available' : 'Unavailable'}
            </button>
            <button className="btn-light" onClick={() => setForm(d)}>Edit</button>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}
