import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth, HOME_BY_ROLE } from '../context/AuthContext.jsx';
import { ROLES, CUISINES } from '../roles.js';
import LiveMap from '../components/LiveMap.jsx';

const EMPTY = { full_name: '', email: '', phone: '', password: '', restaurant_name: '', cuisine: '', address: '', image_url: '', fssai: '', gstin: '', pan: '', driving_licence: '', licence_expiry: '', vehicle_type: '', number_plate: '' };

export default function Register() {
  const { kind } = useParams();
  const page = ROLES[kind];
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [location, setLocation] = useState(null);
  const [error, setError] = useState('');
  if (!page || kind === 'admin') return <Navigate to="/" replace />;

  const field = (name, label, extra = {}) => (
    <label className="block text-xs font-bold text-stone-600">
      {label}{extra.required !== false && ' *'}
      <input className="input mt-1" required autoComplete="off" value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })} {...extra} />
    </label>
  );
  const select = (name, label, options) => (
    <label className="block text-xs font-bold text-stone-600">
      {label} *
      <select className="input mt-1" required value={form[name]} onChange={e => setForm({ ...form, [name]: e.target.value })}>
        <option value="">Choose...</option>
        {options.map(o => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  async function submit(e) {
    e.preventDefault();
    try {
      await register({ ...form, location, role: page.role });
      navigate(HOME_BY_ROLE[(await login(form.email, form.password, page.role)).role]);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${page.colour} px-4 py-10`}>
      <form onSubmit={submit} autoComplete="off" className="card mx-auto max-w-lg space-y-3 !p-6">
        <h1 className="text-2xl font-extrabold">{page.icon} {page.title} registration</h1>
        {field('full_name', kind === 'restaurant' ? 'Owner name' : 'Full name')}
        {field('email', 'Email', { type: 'email', name: 'new-email' })}
        {field('phone', 'Mobile number', kind === 'customer' ? { required: false } : { pattern: '[6-9][0-9]{9}', title: '10-digit mobile number', maxLength: 10 })}
        {field('password', 'Password (min 4)', { type: 'password', minLength: 4, autoComplete: 'new-password' })}

        {kind === 'restaurant' && (
          <>
            <h2 className="pt-2 font-extrabold">Restaurant details</h2>
            {field('restaurant_name', 'Restaurant name')}
            {select('cuisine', 'Main cuisine', CUISINES.map(c => c[0]))}
            {field('address', 'Address')}
            {field('image_url', 'Restaurant image URL', { type: 'url' })}
            {form.image_url && <img src={form.image_url} alt="Preview" className="h-32 w-full rounded-xl object-cover" />}
            <p className="text-xs font-bold text-stone-600">Tap your restaurant&apos;s location *{location && ' ✅'}</p>
            <LiveMap points={location ? [{ type: 'restaurant', ...location }] : []} onPick={setLocation} height={220} />
            <h2 className="pt-2 font-extrabold">Licences</h2>
            {field('fssai', 'FSSAI licence number (14 digits)', { maxLength: 14 })}
            {field('gstin', 'GSTIN (15 characters)', { maxLength: 15, placeholder: '37ABCDE1234F1Z5' })}
            {field('pan', 'PAN', { maxLength: 10, placeholder: 'ABCDE1234F' })}
          </>
        )}

        {kind === 'delivery' && (
          <>
            <h2 className="pt-2 font-extrabold">Licence and vehicle</h2>
            {field('driving_licence', 'Driving licence number', { placeholder: 'AP2120190001234' })}
            {field('licence_expiry', 'Licence valid until', { type: 'date' })}
            {select('vehicle_type', 'Vehicle type', ['Motorcycle', 'Scooter', 'Electric two-wheeler'])}
            {field('number_plate', 'Number plate', { placeholder: 'AP21AB1234' })}
          </>
        )}

        {error && <p className="text-sm font-bold text-red-600">{error}</p>}
        <button className="btn w-full">{kind === 'customer' ? 'Register' : 'Submit for approval'}</button>
        <Link to={`/login/${kind}`} className="block text-center text-sm font-bold text-brand-600">Back to login</Link>
      </form>
    </div>
  );
}
