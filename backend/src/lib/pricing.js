// All bill maths lives here. Change the rates in RATES to tune the app.
// Money is calculated in paise (whole numbers) so there are no decimal errors.
const RATES = {
  packagingPerItem: 5,
  platformFee: 10,
  handlingFee: 7,
  smallOrderBelow: 149,
  smallOrderFee: 20,
  deliveryBase: 30,          // covers the first deliveryBaseKm
  deliveryBaseKm: 2,
  deliveryPerKm: 8,
  freeDeliveryAbove: 499,    // waives deliveryBase only
  gstFood: 0.05,             // food + packaging
  gstService: 0.18,          // delivery, platform, handling, small order
  commission: 0.20,          // taken from the restaurant
  riderBase: 25,
  riderPerKm: 7,
  maxDistanceKm: 15,
};

const COUPONS = {
  WELCOME50: { text: '50% off up to ₹100 on your first order (min ₹199)', min: 199, firstOrder: true, off: t => Math.min(t * 0.5, 100) },
  FLAT75: { text: 'Flat ₹75 off above ₹399', min: 399, off: () => 75 },
  TASTY10: { text: '10% off up to ₹60', min: 149, off: t => Math.min(t * 0.1, 60) },
};

const paise = rupees => Math.round(rupees * 100);
const rupees = p => p / 100;

function calculateBill({ items, distanceKm, couponCode = '', tip = 0, isFirstOrder = false }) {
  const itemTotal = items.reduce((s, i) => s + paise(i.price) * i.quantity, 0);
  const count = items.reduce((s, i) => s + i.quantity, 0);

  let discount = 0;
  let couponError = '';
  const code = String(couponCode).trim().toUpperCase();
  if (code) {
    const c = COUPONS[code];
    if (!c) couponError = 'Invalid coupon code.';
    else if (itemTotal < paise(c.min)) couponError = `Add items worth ₹${c.min} to use ${code}.`;
    else if (c.firstOrder && !isFirstOrder) couponError = `${code} works only on your first order.`;
    else discount = paise(c.off(rupees(itemTotal)));
  }

  const packaging = paise(RATES.packagingPerItem) * count;
  const extraKm = Math.max(0, Math.ceil(distanceKm - RATES.deliveryBaseKm));
  const deliveryFull = paise(RATES.deliveryBase + extraKm * RATES.deliveryPerKm);
  const deliveryWaived = itemTotal >= paise(RATES.freeDeliveryAbove) ? paise(RATES.deliveryBase) : 0;
  const delivery = deliveryFull - deliveryWaived;
  const platform = paise(RATES.platformFee);
  const handling = paise(RATES.handlingFee);
  const smallOrder = itemTotal < paise(RATES.smallOrderBelow) ? paise(RATES.smallOrderFee) : 0;

  const gstFood = Math.round((itemTotal - discount + packaging) * RATES.gstFood);
  const gstService = Math.round((delivery + platform + handling + smallOrder) * RATES.gstService);
  const tipP = paise(Math.min(500, Math.max(0, Number(tip) || 0)));

  const exact = itemTotal - discount + packaging + delivery + platform + handling + smallOrder + gstFood + gstService + tipP;
  const total = Math.round(exact / 100) * 100;

  // Who gets what
  const commission = Math.round((itemTotal - discount) * RATES.commission);
  const commissionGst = Math.round(commission * RATES.gstService);
  const restaurantPayout = itemTotal - discount + packaging - commission - commissionGst;
  const riderEarning = paise(RATES.riderBase + RATES.riderPerKm * distanceKm) + tipP;

  const r = rupees;
  return {
    item_total: r(itemTotal), discount: r(discount), coupon_code: discount ? code : '', coupon_error: couponError,
    packaging: r(packaging), delivery_fee: r(delivery), delivery_waived: r(deliveryWaived),
    platform_fee: r(platform), handling_fee: r(handling), small_order_fee: r(smallOrder),
    gst_food: r(gstFood), gst_service: r(gstService), tip: r(tipP),
    round_off: r(total - exact), total: r(total), distance_km: distanceKm,
    settlement: { commission: r(commission), commission_gst: r(commissionGst), restaurant_payout: r(restaurantPayout), rider_earning: r(riderEarning) },
  };
}

module.exports = { RATES, COUPONS, calculateBill };
