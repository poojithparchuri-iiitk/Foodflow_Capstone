// Reading and writing data/store.json
const fs = require('fs');
const path = require('path');
const { CITY_CENTRE } = require('./geo');

const STORE_PATH = process.env.STORE_PATH || path.join(__dirname, '..', '..', 'data', 'store.json');

// Gives a restaurant a map position near the city centre if it has none
function placeRestaurant(r) {
  const angle = r.RESTAURANT_ID * 2.4;
  const radius = 0.008 + (r.RESTAURANT_ID % 5) * 0.004;
  r.lat = Number((CITY_CENTRE.lat + radius * Math.sin(angle)).toFixed(6));
  r.lng = Number((CITY_CENTRE.lng + radius * Math.cos(angle)).toFixed(6));
}

function readStore() {
  const store = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
  store.restaurants.forEach(r => { if (r.lat == null) placeRestaurant(r); });
  return store;
}

function writeStore(store) {
  const temp = STORE_PATH + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(store, null, 2));
  fs.renameSync(temp, STORE_PATH);
}

module.exports = { readStore, writeStore, placeRestaurant };
