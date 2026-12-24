'use client';
// Shares the cart (lib/cart.js, saved in the browser) with the page, and shows the "added to cart" toast.
import { createContext, useContext, useRef, useState, useSyncExternalStore } from 'react';
import { browserStorage, cartCount, cartTotal, createCart } from '@/lib/cart';

const Ctx = createContext(null);
// v2: cart lines are stored per Shopify variant. Older saved carts are ignored.
const KEY = 'pmm_cart_v2';
const NONE = [];

export function CartProvider({ children }) {
  const [cart] = useState(() => createCart(browserStorage(KEY)));
  const items = useSyncExternalStore(cart.subscribe, cart.items, () => NONE);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  // `variant` defaults to the one the product's price shows. Quantities never exceed known stock.
  const add = (p, qty = 1, notify = true, variant) => {
    cart.add(p, qty, variant);
    if (notify) {
      setToast(p.title);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 3500);
    }
  };

  const value = { cart, items, add, setQty: cart.setQty, remove: cart.remove, count: cartCount(items), total: cartTotal(items), toast, setToast };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);
