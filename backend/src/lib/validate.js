// Format checks for licence details. They do not contact any government service.
const clean = v => String(v || '').toUpperCase().replace(/[\s-]/g, '');
const isLink = v => /^https?:\/\/\S+$/i.test(String(v || '').trim());
const VEHICLES = ['Motorcycle', 'Scooter', 'Electric two-wheeler'];

function need(ok, message) { if (!ok) throw new Error(message); }

function restaurantDetails(b) {
  const d = {
    fssai: clean(b.fssai), gstin: clean(b.gstin), pan: clean(b.pan),
    address: String(b.address || '').trim(), cuisine: String(b.cuisine || '').trim(),
  };
  need(String(b.restaurant_name || '').trim(), 'Restaurant name is required.');
  need(d.cuisine, 'Cuisine is required.');
  need(d.address, 'Restaurant address is required.');
  need(Number(b.location?.lat) && Number(b.location?.lng), 'Mark your restaurant on the map.');
  need(isLink(b.image_url), 'Paste a restaurant image link starting with http or https.');
  need(/^\d{14}$/.test(d.fssai), 'FSSAI licence number must be 14 digits.');
  need(/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(d.gstin), 'GSTIN must be 15 characters, like 37ABCDE1234F1Z5.');
  need(/^[A-Z]{5}\d{4}[A-Z]$/.test(d.pan), 'PAN must look like ABCDE1234F.');
  return d;
}

function deliveryDetails(b) {
  const d = { driving_licence: clean(b.driving_licence), licence_expiry: String(b.licence_expiry || ''), vehicle_type: b.vehicle_type, number_plate: clean(b.number_plate) };
  need(/^[A-Z]{2}\d{13}$/.test(d.driving_licence), 'Driving licence must look like AP2120190001234.');
  need(Date.parse(d.licence_expiry) > Date.now(), 'Enter a licence expiry date in the future.');
  need(VEHICLES.includes(d.vehicle_type), 'Choose a vehicle type.');
  need(/^([A-Z]{2}\d{1,2}[A-Z]{0,3}\d{4}|\d{2}BH\d{4}[A-Z]{1,2})$/.test(d.number_plate), 'Number plate must look like AP21AB1234.');
  return d;
}

module.exports = { restaurantDetails, deliveryDetails, isLink };
