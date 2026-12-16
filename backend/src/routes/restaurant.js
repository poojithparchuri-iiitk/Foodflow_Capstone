// Restaurant owner: profile, orders, menu, open/closed
const router = require('express').Router();
const { ok, fail, auth } = require('../lib/http');
const { readStore, writeStore } = require('../lib/store');
const { restaurantView, restoreStock } = require('../lib/orders');

router.use(auth('RESTAURANT'));

router.get('/', (req, res) => {
  const store = readStore();
  const id = req.user.restaurant_id;
  ok(res, {
    restaurant: store.restaurants.find(r => r.RESTAURANT_ID === id),
    dishes: store.dishes.filter(d => d.restaurant_id === id),
    orders: store.orders.filter(o => o.restaurant_id === id && o.bill).map(restaurantView),
  });
});

const isLink = v => /^https?:\/\/\S+$/i.test(String(v || '').trim());

router.put('/profile', (req, res) => {
  const name = String(req.body?.RESTAURANT_NAME || '').trim();
  const image = String(req.body?.IMAGE_URL || '').trim();
  if (!name) return fail(res, 400, 'Restaurant name is required.');
  if (!isLink(image)) return fail(res, 400, 'Paste an image link starting with http or https.');
  const store = readStore();
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === req.user.restaurant_id);
  Object.assign(restaurant, {
    RESTAURANT_NAME: name,
    DESCRIPTION: String(req.body.DESCRIPTION || '').trim(),
    ADDRESS: String(req.body.ADDRESS || '').trim(),
    IMAGE_URL: image,
  });
  writeStore(store);
  ok(res, restaurant, 'Profile saved');
});

router.patch('/status', (req, res) => {
  const store = readStore();
  const restaurant = store.restaurants.find(r => r.RESTAURANT_ID === req.user.restaurant_id);
  restaurant.KITCHEN_STATUS = req.body?.open ? 'OPEN' : 'CLOSED';
  writeStore(store);
  ok(res, restaurant);
});

// action: accept, reject, ready
router.post('/orders/:id/:action', (req, res) => {
  const store = readStore();
  const order = store.orders.find(o => o.order_id === Number(req.params.id) && o.restaurant_id === req.user.restaurant_id && o.bill);
  if (!order) return fail(res, 404, 'Order not found.');
  const rules = { accept: ['PLACED', 'PREPARING'], reject: ['PLACED', 'REJECTED'], ready: ['PREPARING', 'READY'] };
  const rule = rules[req.params.action];
  if (!rule || order.order_status !== rule[0]) return fail(res, 400, 'That action is not possible now.');
  order.order_status = rule[1];
  order.times[rule[1]] = new Date().toISOString();
  if (req.params.action === 'accept') order.prep_minutes = Math.min(90, Math.max(5, Number(req.body?.prep_minutes) || 20));
  if (req.params.action === 'reject') {
    if (order.payment_status === 'PAID') order.payment_status = 'REFUNDED';
    restoreStock(store, order);
  }
  writeStore(store);
  ok(res, restaurantView(order));
});

function readDish(body) {
  const name = String(body.item_name || '').trim();
  const price = Number(body.price);
  const stock = Math.floor(Number(body.quantity_on_hand));
  if (!name) throw new Error('Dish name is required.');
  if (!(price > 0)) throw new Error('Price must be more than 0.');
  if (!(stock >= 0)) throw new Error('Stock cannot be negative.');
  const image_url = String(body.image_url || '').trim();
  if (!isLink(image_url)) throw new Error('Paste an image link starting with http or https.');
  return { image_url, item_name: name, price, quantity_on_hand: stock, description: String(body.description || ''), is_veg: body.is_veg === 'N' ? 'N' : 'Y', is_available: body.is_available === 'N' ? 'N' : 'Y' };
}

router.post('/dishes', (req, res) => {
  try {
    const store = readStore();
    const category = store.categories.find(c => c.restaurant_id === req.user.restaurant_id);
    const dish = {
      item_id: Math.max(0, ...store.dishes.map(d => d.item_id)) + 1, restaurant_id: req.user.restaurant_id,
      category_id: category?.category_id || 0, category_name: category?.category_name || 'Menu',
      ...readDish(req.body || {}),
    };
    store.dishes.push(dish);
    writeStore(store);
    ok(res, dish, 'Dish added', 201);
  } catch (e) { fail(res, 400, e.message); }
});

router.put('/dishes/:id', (req, res) => {
  try {
    const store = readStore();
    const dish = store.dishes.find(d => d.item_id === Number(req.params.id) && d.restaurant_id === req.user.restaurant_id);
    if (!dish) return fail(res, 404, 'Dish not found.');
    Object.assign(dish, readDish({ ...dish, ...req.body }));
    writeStore(store);
    ok(res, dish, 'Dish saved');
  } catch (e) { fail(res, 400, e.message); }
});

module.exports = router;
