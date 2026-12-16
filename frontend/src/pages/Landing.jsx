import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ROLES } from '../roles.js';
import Logo from '../components/Logo.jsx';

const PARTNERS = ['customer', 'restaurant', 'delivery'];
const QUOTES = ['Good food brings people together.', 'Every order supports a local kitchen.', 'From their stove to your door, with care.'];
const COSTS = {
  Customers: [['Platform fee', '₹10'], ['Handling fee', '₹7'], ['Packaging', '₹5 per item'], ['Delivery up to 2 km', '₹30'], ['Each extra km', '₹8'], ['Free delivery*', 'Orders ₹499+'], ['Small order fee', '₹20 below ₹149'], ['GST on food / fees', '5% / 18%']],
  Restaurants: [['Joining fee', 'Free'], ['Commission', '20% of food value'], ['GST on commission', '18%'], ['Packaging charge', 'Paid to you']],
  'Delivery partners': [['Joining fee', 'Free'], ['Pay per delivery', '₹25'], ['Distance pay', '₹7 per km'], ['Customer tips', '100% yours']],
};
const POLICIES = [
  ['Ordering', 'Each order is placed with one restaurant. The full bill, including fees and GST, is shown before you confirm.'],
  ['Cancellation', 'You can cancel free of charge until the restaurant accepts your order. After that, it cannot be cancelled.'],
  ['Refunds', 'If you cancel in time, or the restaurant rejects a prepaid order, the full amount is marked for refund.'],
  ['Delivery', 'We deliver within 15 km of the restaurant. Share your 4-digit OTP only after you meet your delivery partner.'],
  ['Restaurant partners', 'A valid FSSAI licence number, GSTIN and PAN are required. Each account starts taking orders after admin approval.'],
  ['Delivery partners', 'A valid driving licence, vehicle type and number plate are required. Each account is activated after admin approval.'],
  ['Privacy', 'Passwords are stored hashed. Licence numbers are private; customers see only their delivery partner\'s name, phone, vehicle and number plate.'],
];
const STEPS = [['Choose', 'Log in and pick your favourite restaurant.'], ['Pay', 'See every charge clearly before you order.'], ['Track', 'Follow your delivery partner on the map.']];

export default function Landing() {
  const [who, setWho] = useState('Customers');
  const [open, setOpen] = useState(0);

  return (
    <div>
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
          <Logo />
          <nav className="flex flex-wrap gap-2">
            {PARTNERS.map(k => <Link key={k} to={`/login/${k}`} className="chip hover:chip-on">{ROLES[k].icon} {ROLES[k].title}</Link>)}
          </nav>
        </div>
      </header>

      <section className="bg-gradient-to-br from-orange-500 to-rose-500 px-4 py-14 text-center text-white">
        <h1 className="text-4xl font-extrabold sm:text-5xl">Good food, delivered with care.</h1>
        <p className="mt-3">Connecting customers, local kitchens and delivery partners in Kurnool.</p>
        <Link to="/login/customer" className="mt-5 inline-block rounded-full bg-white px-6 py-3 font-extrabold text-orange-600 transition hover:scale-105">Order now →</Link>
        <div className="mx-auto mt-8 grid max-w-4xl gap-4 sm:grid-cols-3">
          {PARTNERS.map(k => (
            <Link key={k} to={`/login/${k}`} className="rounded-2xl bg-white p-5 text-stone-800 shadow-lg transition hover:-translate-y-2 hover:shadow-2xl">
              <span className="text-5xl">{ROLES[k].icon}</span>
              <p className="mt-2 font-extrabold">{ROLES[k].title}</p>
              <p className="text-sm text-stone-500">{ROLES[k].line} →</p>
            </Link>
          ))}
        </div>
      </section>

      <main className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <section className="mx-auto max-w-2xl text-center">
          <h2 className="text-2xl font-extrabold">About FoodFlow</h2>
          <p className="mt-3 text-stone-600">FoodFlow is a food ordering and delivery platform for Kurnool. Customers order from nearby restaurants and follow each order on a map until it arrives.</p>
          <p className="mt-2 text-stone-600">Restaurants manage their menus and orders in one place, and delivery partners earn for every trip. Every charge is shown clearly to the people who pay it.</p>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {QUOTES.map(q => <blockquote key={q} className="card text-center text-lg font-bold italic text-brand-700">&ldquo;{q}&rdquo;</blockquote>)}
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          {STEPS.map(([title, text], i) => (
            <div key={title} className="card text-center">
              <p className="text-3xl font-extrabold text-brand-500">{i + 1}</p>
              <p className="font-extrabold">{title}</p>
              <p className="text-sm text-stone-500">{text}</p>
            </div>
          ))}
        </section>

        <section className="card">
          <h2 className="text-center text-2xl font-extrabold">Our charges</h2>
          <div className="my-4 flex flex-wrap justify-center gap-2">
            {Object.keys(COSTS).map(k => <button key={k} className={`chip ${who === k ? 'chip-on' : ''}`} onClick={() => setWho(k)}>{k}</button>)}
          </div>
          <div className="mx-auto max-w-md">
            {COSTS[who].map(([label, value]) => (
              <p key={label} className="flex justify-between border-b border-dashed py-2 text-sm"><span>{label}</span><b>{value}</b></p>
            ))}
            {who === 'Customers' && <p className="mt-2 text-xs text-stone-400">*Waives the ₹30 base fee; extra distance is still charged.</p>}
          </div>
        </section>

        <section>
          <h2 className="mb-4 text-center text-2xl font-extrabold">Our policies</h2>
          <div className="mx-auto max-w-2xl space-y-2">
            {POLICIES.map(([title, text], i) => (
              <div key={title} className="card">
                <button className="flex w-full justify-between font-bold" onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{title}</span><span className="text-brand-500">{open === i ? '−' : '+'}</span>
                </button>
                {open === i && <p className="mt-2 text-sm text-stone-500">{text}</p>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="bg-stone-900 py-6 text-center text-sm text-stone-400">
        <p className="mb-2"><Logo light /></p>
        <p>Kurnool · <Link to="/login/admin" className="underline">Admin login</Link></p>
      </footer>
    </div>
  );
}