// Admin: approve or reject partners, delete restaurants
const router = require('express').Router();
const { ok, fail, auth } = require('../lib/http');
const { readStore, writeStore } = require('../lib/store');

router.use(auth('ADMIN'));

router.get('/', (_req, res) => {
  const store = readStore();
  const applications = store.users.filter(u => u.licence).map(u => ({
    user_id: u.user_id, full_name: u.full_name, email: u.email, phone: u.phone, role: u.role,
    approval_status: u.approval_status, licence: u.licence,
    restaurant_name: store.restaurants.find(r => r.RESTAURANT_ID === u.restaurant_id)?.RESTAURANT_NAME || '',
  }));
  ok(res, { applications, restaurants: store.restaurants });
});

router.post('/users/:id/:action', (req, res) => {
  const status = { approve: 'APPROVED', reject: 'REJECTED' }[req.params.action];
  const store = readStore();
  const user = store.users.find(u => u.user_id === Number(req.params.id) && u.licence);
  if (!status || !user) return fail(res, 404, 'Application not found.');
  user.approval_status = status;
  user.reject_reason = status === 'REJECTED' ? String(req.body?.reason || 'Details could not be verified.') : '';
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === user.restaurant_id);
  if (restaurant) restaurant.IS_AVAILABLE = status === 'APPROVED' ? 'Y' : 'N';
  writeStore(store);
  ok(res, { approval_status: status });
});

router.delete('/restaurants/:id', (req, res) => {
  const store = readStore();
  const id = Number(req.params.id);
  if (!store.restaurants.some(r => r.RESTAURANT_ID === id)) return fail(res, 404, 'Restaurant not found.');
  if (store.orders.some(o => o.restaurant_id === id && !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(o.order_status))) {
    return fail(res, 400, 'This restaurant has an order in progress.');
  }
  store.restaurants = store.restaurants.filter(r => r.RESTAURANT_ID !== id);
  store.dishes = store.dishes.filter(d => d.restaurant_id !== id);
  store.categories = store.categories.filter(c => c.restaurant_id !== id);
  store.users = store.users.filter(u => u.restaurant_id !== id);
  writeStore(store);
  ok(res, { deleted: true });
});

module.exports = router;
