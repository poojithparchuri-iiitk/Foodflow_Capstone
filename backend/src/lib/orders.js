// What each role is allowed to see about an order
function customerView(o) {
  const { settlement, ...bill } = o.bill;
  return { ...o, bill };
}

// The restaurant never sees the delivery OTP or the customer's full bill split
function restaurantView(o) {
  return {
    order_id: o.order_id, order_status: o.order_status, created_at: o.created_at, times: o.times,
    customer_name: o.customer_name, items: o.items, prep_minutes: o.prep_minutes, payment_method: o.payment_method,
    rider_name: o.rider?.name || '',
    item_total: o.bill.item_total, discount: o.bill.discount, packaging: o.bill.packaging, settlement: o.bill.settlement,
  };
}

function riderView(o) {
  return {
    order_id: o.order_id, order_status: o.order_status, created_at: o.created_at,
    restaurant_name: o.restaurant_name, restaurant_location: o.restaurant_location,
    customer_name: o.customer_name, address: o.address, location: o.location,
    items: o.items, distance_km: o.bill.distance_km, earning: o.bill.settlement.rider_earning, tip: o.bill.tip,
    payment_method: o.payment_method, collect_cash: o.payment_method === 'COD' ? o.bill.total : 0,
    route_drop: o.route_drop, route_pickup: o.rider?.route_pickup,
  };
}

function restoreStock(store, order) {
  order.items.forEach(i => {
    const dish = store.dishes.find(d => d.item_id === i.item_id);
    if (dish) dish.quantity_on_hand += i.quantity;
  });
}

module.exports = { customerView, restaurantView, riderView, restoreStock };
