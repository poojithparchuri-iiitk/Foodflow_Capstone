import { Link, NavLink } from 'react-router-dom';
import { useAuth, HOME_BY_ROLE } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import Logo from './Logo.jsx';

const LINKS = {
  CUSTOMER: [['/customer', 'Home'], ['/customer/cart', 'Cart'], ['/customer/orders', 'My orders']],
  RESTAURANT: [['/restaurant', 'Orders'], ['/restaurant/menu', 'Menu'], ['/restaurant/earnings', 'Earnings']],
  DELIVERY: [['/delivery', 'Deliveries'], ['/delivery/earnings', 'Earnings']],
  ADMIN: [['/admin', 'Approvals']],
};
const TITLES = { CUSTOMER: '', RESTAURANT: 'Partner', DELIVERY: 'Delivery', ADMIN: 'Admin' };

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const { count } = useCart();
  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Link to={HOME_BY_ROLE[user.role]} className="flex items-center gap-2">
            <Logo /> <span className="text-sm text-stone-500">{TITLES[user.role]}</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm font-bold">
            {LINKS[user.role].map(([to, label]) => (
              <NavLink key={to} to={to} end className={({ isActive }) => (isActive ? 'text-brand-500' : 'text-stone-600')}>
                {label}{label === 'Cart' && count > 0 ? ` (${count})` : ''}
              </NavLink>
            ))}
            <button onClick={logout} className="text-stone-400">Logout</button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-5">{children}</main>
    </div>
  );
}