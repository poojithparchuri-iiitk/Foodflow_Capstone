// Adds the bigger restaurant list and menus to store.json (runs once, keeps your data)
const { readStore, writeStore, placeRestaurant } = require('./lib/store');

const VERSION = 2;
const img = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;

// The first keyword found in the dish name picks the photo
const PHOTOS = [
  [/biryani|pulao/i, '1633945274405-b6c8069047b0'], [/burger/i, '1568901346375-23c9450c58cd'], [/fries|wedges/i, '1573080496219-bb080dd4f877'],
  [/pizza|garlic bread/i, '1513104890138-7c749659a591'], [/noodle|chow|ramen|pasta/i, '1585032226651-759b368d7246'], [/fried rice/i, '1603133872878-684f208fb84b'],
  [/manchurian|momo|65|chilli/i, '1563245372-f21724e3856d'], [/waffle/i, '1562376552-0d160a2f238d'], [/cake/i, '1533134242443-d4fd215305ad'],
  [/brownie|chocolate|ice cream|sundae|kulfi/i, '1606313564200-e75d5e30476c'], [/pancake/i, '1528207776546-365bb710ee93'], [/dosa|uttapam|pesarattu/i, '1589302168068-964664d93dc0'],
  [/idli|upma|pongal/i, '1626132647523-66f5bf380027'], [/vada|bonda|samosa|pakora|puff/i, '1601050690597-df0568f70950'], [/naan|roti|paratha|kulcha/i, '1600628422019-6c5c5e3f9f3d'],
  [/butter chicken|chicken curry|kebab|tikka|tandoori/i, '1603894584373-5ac82b2ae398'], [/paneer/i, '1631452180519-c014fe946bc7'], [/taco|burrito/i, '1551504734-5ee1c4a1479b'],
  [/nachos|quesadilla/i, '1513456852971-30c0b8199d4d'], [/coffee|cappuccino|latte|tea|chai/i, '1509042239860-f550ce710b93'], [/shake|juice|lassi|soda|lime|mojito|smoothie/i, '1461023058943-07fcbe16d735'],
  [/sandwich|wrap|roll/i, '1528735602780-2552fd46c7af'], [/salad|bowl/i, '1512621776951-a57141f2eefd'], [/curry|meal|dal|sambar|thali/i, '1546833999-b9f581a1996d'],
];
const photo = name => img((PHOTOS.find(([re]) => re.test(name)) || [null, '1546069901-ba9599a7e63c'])[1]);

// Each dish: name, price, V (veg) or N (non-veg), menu section
const parse = text => text.trim().split(';').map(x => x.trim()).filter(Boolean).map(x => x.split(','));

const EXTRA = {
  1: 'Chicken 65,220,N,Starters; Paneer 65,200,V,Starters; Gutti Vankaya Curry,170,V,Mains; Natu Kodi Curry,320,N,Mains; Mutton Biryani,360,N,Biryani; Veg Dum Biryani,190,V,Biryani; Butter Roti,30,V,Breads; Sweet Lassi,70,V,Drinks',
  2: 'Double Patty Chicken Burger,270,N,Burgers; Mushroom Swiss Burger,220,V,Burgers; Aloo Tikki Burger,99,V,Burgers; Classic Salted Fries,100,V,Sides; Chicken Nuggets Bowl,160,N,Sides; Onion Ring Bowl,120,V,Sides; Chocolate Shake,150,V,Drinks; Mint Lime Soda,70,V,Drinks',
  3: 'Greek Salad,180,V,Salads; Chicken Caesar Salad,240,N,Salads; Falafel Wrap,190,V,Wraps; Grilled Chicken Wrap,220,N,Wraps; Sprouts Power Bowl,160,V,Bowls; Berry Smoothie,170,V,Drinks; Fresh Orange Juice,110,V,Drinks',
  4: 'Veggie Supreme Pizza,310,V,Pizza; Paneer Makhani Pizza,320,V,Pizza; Chicken Pepperoni Pizza,360,N,Pizza; Garlic Bread,120,V,Sides; Cheesy Garlic Bread,160,V,Sides; White Sauce Pasta,220,V,Pasta; Chicken Red Sauce Pasta,260,N,Pasta; Choco Lava Cake,110,V,Desserts',
  5: 'Chicken Hakka Noodles,220,N,Noodles; Veg Fried Rice,170,V,Rice; Egg Fried Rice,190,N,Rice; Chicken Manchurian,240,N,Starters; Veg Momos,120,V,Starters; Chicken Momos,150,N,Starters; Lemon Soda,60,V,Drinks',
  6: 'Vanilla Ice Cream Scoop,70,V,Ice Cream; Chocolate Sundae,150,V,Ice Cream; Red Velvet Cake,180,V,Cakes; Nutella Waffle,200,V,Waffles; Oreo Milkshake,160,V,Shakes; Mango Shake,140,V,Shakes; Kulfi Falooda,130,V,Ice Cream',
  7: 'Plain Dosa,80,V,Dosa; Onion Dosa,100,V,Dosa; Onion Uttapam,110,V,Dosa; Medu Vada,80,V,Tiffin; Ven Pongal,110,V,Tiffin; Poori Curry,100,V,Tiffin; Filter Coffee,40,V,Drinks; Masala Tea,30,V,Drinks',
  8: 'Paneer Tikka,240,V,Starters; Chicken Tikka,280,N,Starters; Kadai Paneer,240,V,Mains; Chicken Curry,260,N,Mains; Tandoori Roti,25,V,Breads; Aloo Paratha,90,V,Breads; Jeera Pulao,150,V,Rice; Mango Lassi,90,V,Drinks',
  9: 'Chicken Tacos,220,N,Tacos; Bean Tacos,170,V,Tacos; Veg Burrito,200,V,Burritos; Chicken Burrito,250,N,Burritos; Chicken Quesadilla,230,N,Sides; Mexican Fries,150,V,Sides; Virgin Mojito,120,V,Drinks',
  10: 'Latte,140,V,Coffee; Americano Coffee,110,V,Coffee; Hot Chocolate,150,V,Coffee; Paneer Sandwich,170,V,Sandwiches; Veg Puff,45,V,Snacks; Chocolate Brownie,130,V,Desserts; Iced Tea,100,V,Coffee',
};

// name | cuisine | description | dishes
const NEW = [
  ['Paradise Biryani Point', 'Biryani', 'Dum biryanis cooked in sealed pots.', 'Hyderabadi Chicken Biryani,280,N,Biryani; Mutton Dum Biryani,380,N,Biryani; Egg Biryani,200,N,Biryani; Paneer Biryani,240,V,Biryani; Veg Biryani,190,V,Biryani; Chicken 65,230,N,Starters; Mirchi Ka Salan Curry,80,V,Sides; Double Ka Meetha Cake,100,V,Desserts'],
  ['Kebab Junction', 'Kebabs', 'Smoky grills straight from the tandoor.', 'Chicken Seekh Kebab,260,N,Kebabs; Mutton Seekh Kebab,340,N,Kebabs; Tandoori Chicken Half,290,N,Kebabs; Hara Bhara Kebab,180,V,Kebabs; Paneer Tikka,240,V,Kebabs; Rumali Roti,30,V,Breads; Chicken Roll,150,N,Rolls; Paneer Roll,130,V,Rolls'],
  ['Amma Veg Meals', 'South Indian', 'Homestyle vegetarian meals.', 'Full Veg Thali,160,V,Meals; Mini Meal,110,V,Meals; Sambar Rice,90,V,Rice; Curd Rice,80,V,Rice; Lemon Rice,80,V,Rice; Tomato Pappu Curry,90,V,Mains; Payasam Bowl,60,V,Desserts; Buttermilk Lassi,30,V,Drinks'],
  ['Momo Station', 'Tibetan', 'Steamed, fried and tandoori momos.', 'Veg Steamed Momos,110,V,Momos; Chicken Steamed Momos,140,N,Momos; Paneer Momos,150,V,Momos; Veg Fried Momos,130,V,Momos; Chicken Tandoori Momos,180,N,Momos; Veg Thukpa Noodles,160,V,Noodles; Chicken Ramen,220,N,Noodles; Lemon Iced Tea,90,V,Drinks'],
  ['Pasta La Vista', 'Italian', 'Creamy pastas and oven bakes.', 'Alfredo Pasta,240,V,Pasta; Arrabiata Pasta,220,V,Pasta; Chicken Pesto Pasta,290,N,Pasta; Mac and Cheese Pasta,230,V,Pasta; Garlic Bread,130,V,Sides; Caprese Salad,200,V,Salads; Tiramisu Cake,190,V,Desserts; Virgin Mojito,120,V,Drinks'],
  ['Juice Junction', 'Juices', 'Fresh juices, shakes and smoothies.', 'Watermelon Juice,70,V,Juices; Mosambi Juice,80,V,Juices; Pineapple Juice,80,V,Juices; Banana Shake,100,V,Shakes; Chikoo Shake,110,V,Shakes; Mango Smoothie,150,V,Smoothies; Fruit Salad Bowl,130,V,Bowls; Fresh Lime Soda,60,V,Juices'],
  ['Roll Express', 'Rolls', 'Kathi rolls and wraps on the go.', 'Egg Roll,90,N,Rolls; Chicken Kathi Roll,160,N,Rolls; Mutton Kathi Roll,210,N,Rolls; Paneer Kathi Roll,140,V,Rolls; Aloo Roll,80,V,Rolls; Cheese Corn Wrap,130,V,Wraps; Peri Peri Fries,120,V,Sides; Masala Soda,50,V,Drinks'],
  ['Punjabi Tadka', 'North Indian', 'Hearty Punjabi curries and breads.', 'Chole Kulcha,150,V,Mains; Rajma Meal,160,V,Mains; Sarson Paneer Curry,230,V,Mains; Dal Tadka,160,V,Mains; Amritsari Kulcha,100,V,Breads; Butter Naan,50,V,Breads; Butter Chicken,290,N,Mains; Sweet Lassi,80,V,Drinks'],
  ['Sea Spice', 'Seafood', 'Coastal fish and prawn specials.', 'Fish Curry Meal,260,N,Meals; Prawn Biryani,340,N,Biryani; Fish Fry,250,N,Starters; Chilli Prawns,310,N,Starters; Fish Tikka,290,N,Starters; Veg Fried Rice,160,V,Rice; Veg Curry Meal,150,V,Meals; Lime Soda,60,V,Drinks'],
  ['Chaat Bazaar', 'Street Food', 'Tangy chaats and street favourites.', 'Pani Puri,50,V,Chaat; Bhel Puri,60,V,Chaat; Dahi Puri,80,V,Chaat; Samosa Chaat,90,V,Chaat; Pav Bhaji Meal,130,V,Mains; Vada Pav Sandwich,50,V,Snacks; Onion Pakora,80,V,Snacks; Cutting Chai,20,V,Drinks'],
  ['The Cake Studio', 'Desserts', 'Cakes and bakes made daily.', 'Black Forest Cake Slice,120,V,Cakes; Butterscotch Cake Slice,110,V,Cakes; Mango Cheesecake,200,V,Cakes; Chocolate Brownie,140,V,Bakes; Veg Puff,40,V,Bakes; Egg Puff,50,N,Bakes; Cold Coffee,130,V,Drinks; Blueberry Waffle,180,V,Waffles'],
  ['Tandoori Nights', 'Mughlai', 'Rich Mughlai gravies and grills.', 'Chicken Korma Curry,300,N,Mains; Mutton Rogan Josh Curry,380,N,Mains; Shahi Paneer,250,V,Mains; Chicken Tikka,290,N,Starters; Veg Seekh Kebab,200,V,Starters; Garlic Naan,70,V,Breads; Kashmiri Pulao,180,V,Rice; Kulfi,90,V,Desserts'],
  ['Green Leaf Salads', 'Healthy', 'Light bowls, salads and smoothies.', 'Quinoa Salad,220,V,Salads; Chicken Protein Bowl,280,N,Bowls; Tofu Stir Fry Bowl,240,V,Bowls; Fruit Yogurt Bowl,160,V,Bowls; Veg Club Sandwich,170,V,Sandwiches; Egg White Sandwich,160,N,Sandwiches; Green Smoothie,150,V,Drinks; Tender Coconut Juice,80,V,Drinks'],
  ['Noodle Nation', 'Chinese', 'Wok noodles and rice.', 'Veg Schezwan Noodles,170,V,Noodles; Chicken Chow Mein,210,N,Noodles; Egg Noodles,180,N,Noodles; Paneer Fried Rice,200,V,Rice; Chicken Fried Rice,210,N,Rice; Gobi Manchurian,160,V,Starters; Chilli Chicken,240,N,Starters; Lemon Iced Tea,90,V,Drinks'],
  ['Morning Glory Tiffins', 'South Indian', 'Breakfast all day.', 'Ghee Idli,90,V,Tiffin; Masala Vada,70,V,Tiffin; Rava Upma,70,V,Tiffin; Rava Dosa,120,V,Dosa; Paneer Dosa,150,V,Dosa; Chicken Keema Dosa,180,N,Dosa; Filter Coffee,35,V,Drinks; Badam Shake,90,V,Drinks'],
];

const CUISINES = ['Andhra', 'Burgers', 'Healthy', 'Pizza', 'Chinese', 'Desserts', 'South Indian', 'North Indian', 'Mexican', 'Cafe'];

function seed() {
  const store = readStore();
  if (store.seed_version >= VERSION) return;

  const addDishes = (restaurantId, text) => {
    for (const [name, price, veg, section] of parse(text)) {
      if (store.dishes.some(d => d.restaurant_id === restaurantId && d.item_name === name)) continue;
      let category = store.categories.find(c => c.restaurant_id === restaurantId && c.category_name === section);
      if (!category) {
        category = { category_id: Math.max(0, ...store.categories.map(c => c.category_id)) + 1, restaurant_id: restaurantId, category_name: section, display_order: 2 };
        store.categories.push(category);
      }
      store.dishes.push({
        item_id: Math.max(0, ...store.dishes.map(d => d.item_id)) + 1, restaurant_id: restaurantId,
        category_id: category.category_id, category_name: section, item_name: name,
        description: `${name}, freshly made to order.`, price: Number(price), is_veg: veg === 'V' ? 'Y' : 'N',
        is_available: 'Y', image_url: photo(name), quantity_on_hand: 30,
      });
    }
  };

  store.restaurants.forEach(r => {
    if (r.RESTAURANT_ID <= 10) {
      r.CUISINE = CUISINES[r.RESTAURANT_ID - 1];
      addDishes(r.RESTAURANT_ID, EXTRA[r.RESTAURANT_ID]);
    }
  });

  for (const [name, cuisine, description, menu] of NEW) {
    if (store.restaurants.some(r => r.RESTAURANT_NAME === name)) continue;
    const id = Math.max(0, ...store.restaurants.map(r => r.RESTAURANT_ID)) + 1;
    const restaurant = { RESTAURANT_ID: id, RESTAURANT_NAME: name, CUISINE: cuisine, DESCRIPTION: description, ADDRESS: 'Kurnool, Andhra Pradesh', IMAGE_URL: photo(parse(menu)[0][0]), IS_AVAILABLE: 'Y', rating: Math.round((4 + (id % 8) / 10) * 10) / 10, KITCHEN_STATUS: 'OPEN' };
    placeRestaurant(restaurant);
    store.restaurants.push(restaurant);
    addDishes(id, menu);
  }

  store.seed_version = VERSION;
  writeStore(store);
  console.log(`Menu updated: ${store.restaurants.length} restaurants, ${store.dishes.length} dishes.`);
}

module.exports = seed;
