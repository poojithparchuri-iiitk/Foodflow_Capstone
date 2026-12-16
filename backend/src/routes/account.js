// Register, login (one page per role) and Google sign-in for customers
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { ok, fail, auth, makeToken } = require('../lib/http');
const { readStore, writeStore } = require('../lib/store');
const { restaurantDetails, deliveryDetails } = require('../lib/validate');

const publicUser = u => ({
  user_id: u.user_id, full_name: u.full_name, email: u.email, phone: u.phone || '', role: u.role,
  delivery_address: u.delivery_address || '', location: u.location || null,
  approval_status: u.approval_status || 'APPROVED', reject_reason: u.reject_reason || '',
});
const session = user => ({ token: makeToken(user), user: publicUser(user) });

router.get('/config', (_req, res) => ok(res, { google_client_id: process.env.GOOGLE_CLIENT_ID || '' }));

router.post('/auth/register', async (req, res) => {
  const body = req.body || {};
  const { full_name, email, phone, password, role = 'CUSTOMER' } = body;
  if (!full_name || !email || !password) return fail(res, 400, 'Name, email and password are required.');
  if (String(password).length < 4) return fail(res, 400, 'Password must contain at least 4 characters.');
  if (!['CUSTOMER', 'RESTAURANT', 'DELIVERY'].includes(role)) return fail(res, 400, 'Invalid account type.');
  let details;
  try {
    if (role !== 'CUSTOMER' && !/^[6-9]\d{9}$/.test(String(phone || ''))) throw new Error('Enter a 10-digit mobile number.');
    if (role === 'RESTAURANT') details = restaurantDetails(body);
    if (role === 'DELIVERY') details = deliveryDetails(body);
  } catch (e) { return fail(res, 400, e.message); }
  const password_hash = await bcrypt.hash(String(password), 10);

  const store = readStore();
  const mail = String(email).toLowerCase().trim();
  if (store.users.some(u => u.email === mail)) return fail(res, 409, 'This email is already registered.');
  const user = { user_id: Date.now(), full_name: String(full_name).trim(), email: mail, phone: phone || '', password_hash, role, account_status: 'ACTIVE', delivery_address: '' };

  // Restaurants and delivery agents wait for the admin
  if (role !== 'CUSTOMER') {
    user.approval_status = 'PENDING';
    user.licence = details;
  }
  if (role === 'RESTAURANT') {
    const id = Math.max(0, ...store.restaurants.map(r => r.RESTAURANT_ID)) + 1;
    store.restaurants.push({
      RESTAURANT_ID: id, RESTAURANT_NAME: String(body.restaurant_name).trim(), CUISINE: details.cuisine,
      DESCRIPTION: `${details.cuisine} kitchen, new on FoodFlow`, ADDRESS: details.address,
      IMAGE_URL: String(body.image_url).trim(), IS_AVAILABLE: 'N', rating: 4.0, owner_user_id: user.user_id,
      KITCHEN_STATUS: 'OPEN', lat: Number(body.location.lat), lng: Number(body.location.lng),
    });
    user.restaurant_id = id;
  }
  store.users.push(user);
  writeStore(store);
  return ok(res, publicUser(user), 'Account created', 201);
});

router.post('/auth/login', async (req, res) => {
  const { email, password, role } = req.body || {};
  const user = readStore().users.find(u => u.email === String(email || '').toLowerCase().trim());
  const valid = user && (user.demo_account === true ? String(password) === '1234' : !!user.password_hash && await bcrypt.compare(String(password || ''), user.password_hash));
  if (!valid) return fail(res, 401, 'Incorrect email or password.');
  if (role && user.role !== role) return fail(res, 403, `This is a ${user.role.toLowerCase()} account. Use the ${user.role.toLowerCase()} login page.`);
  return ok(res, session(user), 'Login successful');
});

// The browser sends Google's ID token; Google confirms it is genuine
router.post('/auth/google', async (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) return fail(res, 400, 'Google sign-in is not set up.');
  let info;
  try {
    const reply = await fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(req.body?.credential || ''), { signal: AbortSignal.timeout(8000) });
    info = await reply.json();
    if (!reply.ok) throw new Error();
  } catch { return fail(res, 401, 'Google sign-in failed. Please try again.'); }
  const issuer = ['accounts.google.com', 'https://accounts.google.com'].includes(info.iss);
  if (info.aud !== clientId || !issuer || String(info.email_verified) !== 'true') return fail(res, 401, 'Google sign-in failed.');

  const store = readStore();
  const mail = String(info.email).toLowerCase();
  let user = store.users.find(u => u.email === mail);
  if (user && user.role !== 'CUSTOMER') return fail(res, 403, `This email belongs to a ${user.role.toLowerCase()} account.`);
  if (!user) {
    user = { user_id: Date.now(), full_name: info.name || mail, email: mail, phone: '', role: 'CUSTOMER', account_status: 'ACTIVE', delivery_address: '', sign_in: 'GOOGLE' };
    store.users.push(user);
    writeStore(store);
  }
  return ok(res, session(user), 'Login successful');
});

router.get('/auth/me', auth(), (req, res) => ok(res, publicUser(req.user)));

module.exports = router;
