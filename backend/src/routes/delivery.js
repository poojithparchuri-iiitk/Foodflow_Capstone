// Delivery agent: go online, accept, pick up, deliver with OTP
const router = require('express').Router();
const { ok, fail, auth } = require('../lib/http');
const { readStore, writeStore } = require('../lib/store');
const { getRoute, riderState } = require('../lib/geo');
const { riderView } = require('../lib/orders');

router.use(auth('DELIVERY'));

const OPEN_STATES = ['PREPARING', 'READY'];
const activeOrder = (store, id) => store.orders.find(o => o.rider?.user_id === id && !['DELIVERED', 'CANCELLED', 'REJECTED'].includes(o.order_status));

router.get('/', (req, res) => {
  const store = readStore();
  const online = !!req.user.online;
  const active = activeOrder(store, req.user.user_id);
  const done = store.orders.filter(o => o.rider?.user_id === req.user.user_id && o.order_status === 'DELIVERED');
  ok(res, {
    online,
    active: active ? { ...riderView(active), rider_position: riderState(active) } : null,
    offers: online && !active ? store.orders.filter(o => OPEN_STATES.includes(o.order_status) && !o.rider && o.bill).map(riderView) : [],
    history: done.map(riderView),
    earnings: Math.round(done.reduce((s, o) => s + o.bill.settlement.rider_earning, 0) * 100) / 100,
  });
});

router.patch('/online', (req, res) => {
  const store = readStore();
  store.users.find(u => u.user_id === req.user.user_id).online = !!req.body?.online;
  writeStore(store);
  ok(res, { online: !!req.body?.online });
});

router.post('/orders/:id/accept', async (req, res) => {
  const find = store => store.orders.find(o => o.order_id === Number(req.params.id) && o.bill && OPEN_STATES.includes(o.order_status) && !o.rider);
  const first = find(readStore());
  if (!first) return fail(res, 409, 'This order is no longer available.');
  // The simulated rider starts a short distance from the restaurant
  const r = first.restaurant_location;
  const route = await getRoute({ lat: r.lat - 0.007, lng: r.lng - 0.006 }, r);
  const store = readStore();
  const order = find(store);
  if (!order || activeOrder(store, req.user.user_id)) return fail(res, 409, 'This order is no longer available.');
  order.rider = { user_id: req.user.user_id, name: req.user.full_name, phone: req.user.phone || '', vehicle_type: req.user.licence?.vehicle_type || '', number_plate: req.user.licence?.number_plate || '', assigned_at: new Date().toISOString() };
  order.route_pickup = route;
  order.rider.route_pickup = route;
  writeStore(store);
  ok(res, riderView(order), 'Order accepted');
});

router.post('/orders/:id/pickup', (req, res) => {
  const store = readStore();
  const order = activeOrder(store, req.user.user_id);
  if (!order || order.order_id !== Number(req.params.id)) return fail(res, 404, 'Order not found.');
  if (order.order_status !== 'READY') return fail(res, 400, 'The restaurant has not marked the food ready yet.');
  if (!riderState(order).arrived) return fail(res, 400, 'You have not reached the restaurant yet.');
  order.order_status = 'PICKED_UP';
  order.times.PICKED_UP = new Date().toISOString();
  writeStore(store);
  ok(res, riderView(order));
});

router.post('/orders/:id/deliver', (req, res) => {
  const store = readStore();
  const order = activeOrder(store, req.user.user_id);
  if (!order || order.order_id !== Number(req.params.id) || order.order_status !== 'PICKED_UP') return fail(res, 400, 'This order cannot be delivered now.');
  if (!riderState(order).arrived) return fail(res, 400, 'You have not reached the customer yet.');
  if (String(req.body?.otp) !== order.delivery_otp) return fail(res, 400, 'Wrong OTP. Ask the customer for the 4-digit code.');
  order.order_status = 'DELIVERED';
  order.times.DELIVERED = new Date().toISOString();
  order.payment_status = 'PAID';
  writeStore(store);
  ok(res, riderView(order), 'Delivered');
});

module.exports = router;
