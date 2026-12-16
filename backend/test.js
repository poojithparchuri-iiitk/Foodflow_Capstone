// Run with: npm test   (checks the bill maths)
const assert = require('assert');
const { calculateBill } = require('./src/lib/pricing');

const bill = calculateBill({ items: [{ price: 260, quantity: 2 }], distanceKm: 3.5, couponCode: 'FLAT75', tip: 20 });
assert.strictEqual(bill.item_total, 520);
assert.strictEqual(bill.discount, 75);
assert.strictEqual(bill.delivery_fee, 16);      // 30 + 2 extra km x 8 - 30 waived
assert.strictEqual(bill.gst_food, 22.75);       // 5% of (520 - 75 + 10)
assert.strictEqual(bill.gst_service, 5.94);     // 18% of (16 + 10 + 7)
assert.strictEqual(bill.total, 537);
assert.ok(calculateBill({ items: [{ price: 90, quantity: 1 }], distanceKm: 1 }).small_order_fee === 20);
console.log('Bill calculations are correct.');
