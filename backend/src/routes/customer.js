// Browsing, bill preview, placing and following orders
const router = require('express').Router();
const { ok, fail, auth } = require('../lib/http');
const { readStore, writeStore } = require('../lib/store');
const { calculateBill, COUPONS, RATES } = require('../lib/pricing');
const { roadKm, getRoute, riderState } = require('../lib/geo');
const { customerView, restoreStock } = require('../lib/orders');

router.get('/restaurants', (_req, res) => {
  const store = readStore();
  ok(res, store.restaurants.filter(r => r.IS_AVAILABLE !== 'N').map(r => {
    const menu = store.dishes.filter(d => d.restaurant_id === r.RESTAURANT_ID);
    return { ...r, dish_names: menu.map(d => d.item_name), has_veg: menu.some(d => d.is_veg === 'Y'),
      price_for_two: menu.length ? Math.round((menu.reduce((s, d) => s + d.price, 0) / menu.length) * 2 / 10) * 10 : 0 };
  }));
});

router.get('/restaurants/:id', (req, res) => {
  const store = readStore();
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === Number(req.params.id) && r.IS_AVAILABLE !== 'N');
  if (!restaurant) return fail(res, 404, 'Restaurant not found.');
  ok(res, { restaurant, dishes: store.dishes.filter(d => d.restaurant_id === restaurant.RESTAURANT_ID) });
});

router.get('/coupons', (_req, res) => ok(res, Object.entries(COUPONS).map(([code, c]) => ({ code, text: c.text }))));

// Checks the cart against the menu. Prices always come from the server.
function readCart(store, body, user) {
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === Number(body.restaurant_id) && r.IS_AVAILABLE !== 'N');
  if (!restaurant) throw new Error('Please choose a restaurant.');
  if (restaurant.KITCHEN_STATUS !== 'OPEN') throw new Error(`${restaurant.RESTAURANT_NAME} is closed right now.`);
  if (!Array.isArray(body.items) || !body.items.length) throw new Error('Your cart is empty.');
  const items = body.items.map(line => {
    const dish = store.dishes.find(d => d.item_id === Number(line.item_id) && d.restaurant_id === restaurant.RESTAURANT_ID);
    const quantity = Math.floor(Number(line.quantity));
    if (!dish || dish.is_available !== 'Y') throw new Error('One of the dishes is no longer available.');
    if (!(quantity > 0)) throw new Error('Invalid quantity.');
    if (quantity > dish.quantity_on_hand) throw new Error(`Only ${dish.quantity_on_hand} of ${dish.item_name} left.`);
    return { item_id: dish.item_id, item_name: dish.item_name, price: dish.price, is_veg: dish.is_veg, quantity };
  });
  const lat = Number(body.location?.lat), lng = Number(body.location?.lng);
  if (!lat || !lng) throw new Error('Pick your delivery location on the map.');
  const location = { lat, lng };
  const distanceKm = roadKm(restaurant, location);
  if (distanceKm > RATES.maxDistanceKm) throw new Error(`This address is ${distanceKm} km away. We deliver up to ${RATES.maxDistanceKm} km.`);
  const isFirstOrder = !store.orders.some(o => o.user_id === user.user_id && !['CANCELLED', 'REJECTED'].includes(o.order_status));
  const bill = calculateBill({ items, distanceKm, couponCode: body.coupon_code, tip: body.tip, isFirstOrder });
  return { restaurant, items, location, bill };
}

router.post('/orders/quote', auth('CUSTOMER'), (req, res) => {
  try {
    const { bill } = readCart(readStore(), req.body || {}, req.user);
    const { settlement, ...visible } = bill;
    ok(res, visible);
  } catch (e) { fail(res, 400, e.message); }
});

router.post('/orders', auth('CUSTOMER'), async (req, res) => {
  const body = req.body || {};
  const address = String(body.address || '').trim();
  const method = ['UPI', 'CARD', 'COD'].includes(body.payment_method) ? body.payment_method : 'UPI';
  if (!address) return fail(res, 400, 'Enter your delivery address.');
  try {
    // Fetch the road route first, then read and write the store in one go
    const first = readCart(readStore(), body, req.user);
    const route = await getRoute(first.restaurant, first.location);
    const store = readStore();
    const { restaurant, items, location, bill } = readCart(store, body, req.user);

    items.forEach(i => { store.dishes.find(d => d.item_id === i.item_id).quantity_on_hand -= i.quantity; });
    const now = new Date().toISOString();
    const order = {
      order_id: Date.now(), user_id: req.user.user_id, customer_name: req.user.full_name,
      restaurant_id: restaurant.RESTAURANT_ID, restaurant_name: restaurant.RESTAURANT_NAME,
      restaurant_location: { lat: restaurant.lat, lng: restaurant.lng },
      items, bill, address, location, route_drop: route,
      payment_method: method, payment_status: method === 'COD' ? 'PENDING' : 'PAID',
      delivery_otp: String(1000 + Math.floor(Math.random() * 9000)),
      order_status: 'PLACED', times: { PLACED: now }, created_at: now, rider: null,
    };
    store.orders.unshift(order);
    const user = store.users.find(u => u.user_id === req.user.user_id);
    user.delivery_address = address;
    user.location = location;
    writeStore(store);
    ok(res, customerView(order), 'Order placed', 201);
  } catch (e) { fail(res, 400, e.message); }
});

router.get('/orders/my', auth('CUSTOMER'), (req, res) =>
  ok(res, readStore().orders.filter(o => o.user_id === req.user.user_id && o.bill).map(customerView)));

const findMine = (store, req) => store.orders.find(o => o.order_id === Number(req.params.id) && o.user_id === req.user.user_id && o.bill);

router.get('/orders/:id', auth('CUSTOMER'), (req, res) => {
  const order = findMine(readStore(), req);
  if (!order) return fail(res, 404, 'Order not found.');
  ok(res, { ...customerView(order), rider_position: riderState(order) });
});

router.patch('/orders/:id/cancel', auth('CUSTOMER'), (req, res) => {
  const store = readStore();
  const order = findMine(store, req);
  if (!order) return fail(res, 404, 'Order not found.');
  if (order.order_status !== 'PLACED') return fail(res, 400, 'The restaurant has already accepted, so this cannot be cancelled.');
  order.order_status = 'CANCELLED';
  order.times.CANCELLED = new Date().toISOString();
  if (order.payment_status === 'PAID') order.payment_status = 'REFUNDED';
  restoreStock(store, order);
  writeStore(store);
  ok(res, customerView(order), 'Order cancelled');
});

router.post('/orders/:id/rating', auth('CUSTOMER'), (req, res) => {
  const store = readStore();
  const order = findMine(store, req);
  const stars = Math.round(Number(req.body?.stars));
  if (!order || order.order_status !== 'DELIVERED' || order.stars) return fail(res, 400, 'This order cannot be rated.');
  if (!(stars >= 1 && stars <= 5)) return fail(res, 400, 'Choose 1 to 5 stars.');
  order.stars = stars;
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === order.restaurant_id);
  const count = restaurant.rating_count || 20;
  restaurant.rating = Math.round(((restaurant.rating * count + stars) / (count + 1)) * 100) / 100;
  restaurant.rating_count = count + 1;
  writeStore(store);
  ok(res, customerView(order), 'Thanks for rating');
});

module.exports = router;
