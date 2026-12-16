// Shows a plate picture if an image link does not load
const PLATE = 'data:image/svg+xml;utf8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 140"><rect width="200" height="140" fill="#ffedd5"/><text x="100" y="88" font-size="52" text-anchor="middle">🍽️</text></svg>');

document.addEventListener('error', e => {
  if (e.target.tagName === 'IMG' && e.target.src !== PLATE) e.target.src = PLATE;
}, true);
