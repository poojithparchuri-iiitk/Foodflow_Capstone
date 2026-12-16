import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../api.js';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import LiveMap from '../../components/LiveMap.jsx';
import Bill from '../../components/Bill.jsx';
import VegMark from '../../components/VegMark.jsx';
import { money } from '../../utils.js';

export default function Cart() {
  const cart = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user.delivery_address || '');
  const [location, setLocation] = useState(user.location || null);
  const [codeText, setCodeText] = useState('');
  const [coupon, setCoupon] = useState('');
  const [tip, setTip] = useState(0);
  const [method, setMethod] = useState('UPI');
  const [bill, setBill] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const body = {
    restaurant_id: cart.restaurant?.RESTAURANT_ID,
    items: cart.items.map(({ item_id, quantity }) => ({ item_id, quantity })),
    location, coupon_code: coupon, tip,
  };
  const key = JSON.stringify(body);

  // Ask the server for a fresh bill whenever something changes
  useEffect(() => {
    let current = true;
    setBill(null);
    setError('');
    if (cart.restaurant && location) {
      api('/orders/quote', { method: 'POST', body })
        .then(b => current && setBill(b))
        .catch(e => current && setError(e.message));
    }
    return () => { current = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!cart.restaurant) return <p>Your cart is empty. <Link className="font-bold text-brand-600" to="/customer">Browse restaurants</Link></p>;

  async function pay() {
    setBusy(true);
    try {
      const order = await api('/orders', { method: 'POST', body: { ...body, address, payment_method: method } });
      cart.clear();
      navigate(`/customer/orders/${order.order_id}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  const points = [{ type: 'restaurant', ...cart.restaurant }];
  if (location) points.push({ type: 'home', ...location });

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div className="space-y-4">
        <div className="card">
          <h2 className="mb-2 font-extrabold">Delivery location</h2>
          <p className="mb-2 text-sm text-stone-500">Tap the map where the food should be delivered 🏠</p>
          <LiveMap points={points} onPick={setLocation} />
          <textarea className="input mt-3" rows="2" placeholder="House no, street, landmark" value={address} onChange={e => setAddress(e.target.value)} />
        </div>
        <div className="card">
          <h2 className="mb-2 font-extrabold">Payment (simulated)</h2>
          {[['UPI', 'UPI'], ['CARD', 'Card'], ['COD', 'Cash on delivery']].map(([value, label]) => (
            <label key={value} className="mr-4 text-sm"><input type="radio" name="pay" checked={method === value} onChange={() => setMethod(value)} /> {label}</label>
          ))}
        </div>
      </div>

      <div className="card h-fit space-y-4">
        <h2 className="font-extrabold">{cart.restaurant.RESTAURANT_NAME}</h2>
        {cart.items.map(i => (
          <div key={i.item_id} className="flex items-center justify-between gap-2 text-sm">
            <span className="flex-1"><VegMark veg={i.is_veg} />{i.item_name}</span>
            <span className="flex items-center gap-3 rounded-lg border px-2 py-1 font-bold text-green-600">
              <button aria-label="Remove one" onClick={() => cart.change(cart.restaurant, i, -1)}>−</button>
              {i.quantity}
              <button aria-label="Add one" onClick={() => cart.change(cart.restaurant, i, 1)}>+</button>
            </span>
            <span className="w-16 text-right">{money(i.price * i.quantity)}</span>
          </div>
        ))}
        <div>
          <div className="flex gap-2">
            <input className="input" placeholder="Coupon code" value={codeText} onChange={e => setCodeText(e.target.value.toUpperCase())} />
            <button className="btn-light" onClick={() => setCoupon(codeText.trim())}>Apply</button>
          </div>
          {bill?.coupon_error && <p className="mt-1 text-sm text-red-600">{bill.coupon_error}</p>}
          {bill?.discount > 0 && <p className="mt-1 text-sm text-green-600">You saved {money(bill.discount)}</p>}
        </div>
        <div>
          <p className="mb-1 text-sm font-bold">Tip your delivery partner</p>
          <div className="flex gap-2">
            {[0, 20, 30, 50].map(t => <button key={t} className={`chip ${tip === t ? 'chip-on' : ''}`} onClick={() => setTip(t)}>{t ? money(t) : 'None'}</button>)}
          </div>
        </div>
        {bill ? <Bill bill={bill} /> : !error && <p className="text-sm text-stone-500">{location ? 'Calculating bill...' : 'Pick a location on the map to see your bill.'}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button className="btn w-full" disabled={!bill || !address.trim() || busy} onClick={pay}>
          {!address.trim() ? 'Enter your address' : bill ? `Place order • ${money(bill.total)}` : 'Place order'}
        </button>
      </div>
    </div>
  );
}
