import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth, HOME_BY_ROLE } from '../context/AuthContext.jsx';
import { ROLES } from '../roles.js';
import GoogleButton from '../components/GoogleButton.jsx';

const DECOR = {
  customer: { items: ['🍛', '🍕', '🍔', '🥤', '🍰', '🍜'], line: 'Hungry? Your favourite food is a few taps away.' },
  restaurant: { items: ['👨‍🍳', '🍲', '🧾', '🔥', '🥘', '⭐'], line: 'Your kitchen, serving more of Kurnool.' },
  delivery: { items: ['🛵', '📦', '📍', '🗺️', '⏱️', '💰'], line: 'Every ride brings a smile to a doorstep.' },
  admin: { items: ['🛡️', '✅', '📋', '🔒', '🏪', '🛵'], line: 'Keeping FoodFlow safe and trusted.' },
};
const SPOTS = [['8%', '14%'], ['20%', '46%'], ['10%', '76%'], ['84%', '16%'], ['73%', '48%'], ['85%', '78%']];

export default function Login() {
  const { kind } = useParams();
  const page = ROLES[kind];
  const { user, login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  if (!page) return <Navigate to="/" replace />;
  if (user?.role === page.role) return <Navigate to={HOME_BY_ROLE[user.role]} replace />;

  async function go(action) {
    try {
      navigate(HOME_BY_ROLE[(await action()).role]);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className={`relative min-h-screen bg-gradient-to-br ${page.colour} overflow-hidden px-4 py-12`}>
      <style>{'@keyframes float { 50% { transform: translateY(-18px) rotate(8deg); } }'}</style>
      {DECOR[kind].items.map((icon, i) => (
        <span key={i} aria-hidden="true" className="pointer-events-none absolute text-6xl drop-shadow-lg sm:text-7xl"
          style={{ left: SPOTS[i][0], top: SPOTS[i][1], animation: `float ${4 + (i % 3)}s ease-in-out ${i * 0.4}s infinite` }}>{icon}</span>
      ))}
      <div className="relative z-10 mx-auto max-w-sm">
        <Link to="/" className="font-bold text-white">← Home</Link>
        <form onSubmit={e => { e.preventDefault(); go(() => login(email, password, page.role)); }} autoComplete="off" className="card mt-3 space-y-3 !p-6">
          <div className="text-center">
            <p className="text-5xl">{page.icon}</p>
            <h1 className="text-2xl font-extrabold">{page.title} login</h1>
          </div>
          <input className="input" type="email" name="login-email" autoComplete="off" placeholder="Email" required value={email} onChange={e => setEmail(e.target.value)} />
          <input className="input" type="password" name="login-password" autoComplete="new-password" placeholder="Password" required value={password} onChange={e => setPassword(e.target.value)} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="btn w-full">Log in</button>
          {kind === 'customer' && <GoogleButton onCredential={c => go(() => googleLogin(c))} />}
          {kind !== 'admin' && <p className="text-center text-sm">New here? <Link to={`/register/${kind}`} className="font-bold text-brand-600">Create a {page.title.toLowerCase()} account</Link></p>}
        </form>
        <p className="mt-6 text-center text-lg font-bold text-white">{DECOR[kind].line}</p>
      </div>
    </div>
  );
}