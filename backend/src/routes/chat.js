// Food assistant: returns a short line plus matching dishes with pictures
const router = require('express').Router();
const { ok, fail } = require('../lib/http');
const { readStore } = require('../lib/store');

// Simple matching, used when there is no API key or Groq fails
function matchDishes(dishes, text, limit = 4) {
  const t = text.toLowerCase();
  const budget = Number(t.match(/under\s*(?:₹|rs\.?)?\s*(\d+)/)?.[1]) || Infinity;
  const vegOnly = /\bveg(etarian)?\b/.test(t) && !/non[- ]?veg/.test(t);
  const words = t.split(/\W+/).filter(w => w.length > 2 && !['veg', 'non', 'food', 'under', 'something', 'suggest', 'want', 'the', 'and'].includes(w));
  const pool = dishes.filter(d => d.price <= budget && (!vegOnly || d.is_veg === 'Y'));
  const hits = pool.filter(d => words.some(w => `${d.item_name} ${d.description} ${d.category_name}`.toLowerCase().includes(w)));
  return (hits.length ? hits : pool).slice(0, limit);
}

async function askGroq(dishes, text) {
  const menu = dishes.map(d => ({ id: d.item_id, name: d.item_name, description: d.description, price: d.price, veg: d.is_veg === 'Y' }));
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      temperature: 0.4,
      max_tokens: 300,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: 'You are FoodFlow, a food recommendation assistant. Reply only as JSON: {"message": "one short friendly sentence", "ids": [up to 4 dish ids from the menu]}. Respect budget and veg preference.' },
        { role: 'user', content: `Customer wants: ${text}\nMenu: ${JSON.stringify(menu)}` },
      ],
    }),
  });
  const payload = await res.json();
  if (!res.ok) throw new Error(payload?.error?.message || 'Groq request failed.');
  return JSON.parse(payload.choices[0].message.content);
}

router.post('/recommendations', async (req, res) => {
  const text = String(req.body?.preference || '').trim();
  if (!text) return fail(res, 400, 'Tell us what kind of food you are looking for.');
  const store = readStore();
  const open = store.restaurants.filter(r => r.KITCHEN_STATUS === 'OPEN' && r.IS_AVAILABLE !== 'N');
  const dishes = store.dishes.filter(d => d.is_available === 'Y' && d.quantity_on_hand > 0 && open.some(r => r.RESTAURANT_ID === d.restaurant_id));

  let answer = 'Here are some picks for you:';
  let chosen = [];
  if (process.env.GROQ_API_KEY) {
    try {
      // Send only a shortlist, so the request stays within Groq's free limits
      const shortlist = [...new Set([...matchDishes(dishes, text, 30), ...dishes.filter((_, i) => i % 5 === 0)])].slice(0, 60);
      const reply = await askGroq(shortlist, text);
      chosen = (reply.ids || []).map(id => dishes.find(d => d.item_id === Number(id))).filter(Boolean).slice(0, 4);
      answer = reply.message || answer;
    } catch (e) {
      console.error('Groq:', e.message);
    }
  }
  if (!chosen.length) chosen = matchDishes(dishes, text);
  if (!chosen.length) answer = 'Sorry, nothing on the menu matches that.';

  ok(res, {
    answer,
    dishes: chosen.map(d => ({
      item_id: d.item_id, item_name: d.item_name, price: d.price, is_veg: d.is_veg, image_url: d.image_url,
      restaurant_id: d.restaurant_id, restaurant_name: open.find(r => r.RESTAURANT_ID === d.restaurant_id).RESTAURANT_NAME,
    })),
  });
});

module.exports = router;
