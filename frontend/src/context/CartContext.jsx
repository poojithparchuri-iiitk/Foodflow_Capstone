import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);
const EMPTY = { restaurant: null, items: [] };

// The cart holds dishes from one restaurant at a time, like Swiggy
export function CartProvider({ children }) {
  const [cart, setCart] = useState(() => JSON.parse(sessionStorage.getItem('cart') || 'null') || EMPTY);
  useEffect(() => sessionStorage.setItem('cart', JSON.stringify(cart)), [cart]);

  function change(restaurant, dish, step) {
    let current = cart;
    if (current.restaurant && current.restaurant.RESTAURANT_ID !== restaurant.RESTAURANT_ID) {
      if (!window.confirm(`Your cart has items from ${current.restaurant.RESTAURANT_NAME}. Start a new cart?`)) return;
      current = EMPTY;
    }
    const old = current.items.find(i => i.item_id === dish.item_id);
    const quantity = (old?.quantity || 0) + step;
    let items;
    if (quantity <= 0) items = current.items.filter(i => i.item_id !== dish.item_id);
    else if (old) items = current.items.map(i => (i.item_id === dish.item_id ? { ...i, quantity } : i));
    else items = [...current.items, { item_id: dish.item_id, item_name: dish.item_name, price: dish.price, is_veg: dish.is_veg, quantity }];
    setCart(items.length ? { restaurant, items } : EMPTY);
  }

  const count = cart.items.reduce((s, i) => s + i.quantity, 0);
  const total = cart.items.reduce((s, i) => s + i.price * i.quantity, 0);

  return (
    <CartContext.Provider value={{ ...cart, count, total, change, clear: () => setCart(EMPTY) }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
