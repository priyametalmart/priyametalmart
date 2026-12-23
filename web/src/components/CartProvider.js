'use client';
// The cart: saved in the browser (localStorage) and shared by all open tabs.
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { reconcileCart } from '@/lib/live-core';

const Ctx = createContext(null);
// v2: cart lines are stored per Shopify variant. Older saved carts are ignored.
const KEY = 'pmm_cart_v2';

const read = () => {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  // Always the latest cart, so an update never works from an older copy (for example after an await).
  const current = useRef([]);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  const show = (next) => { current.current = next; setItems(next); };
  const save = (next) => {
    show(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  useEffect(() => {
    show(read());
    // Another tab changed the cart: take its version, so tabs never overwrite each other.
    const sync = (e) => { if (e.key === KEY) show(read()); };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  // `variant` defaults to the product's cheapest buyable variant. Quantities never exceed known stock.
  const add = (p, qty = 1, notify = true, variant = p.variants.find((v) => v.available && v.price === p.price) ?? p.variants[0]) => {
    const items = current.current;
    const found = items.find((i) => i.variantId === variant.id);
    const limit = variant.limit ?? null;
    const cap = (n) => (limit === null ? n : Math.min(n, limit));
    save(found
      ? items.map((i) => (i === found ? { ...i, qty: cap(i.qty + qty), price: variant.price, limit } : i))
      : [...items, {
        variantId: variant.id, handle: p.handle, title: p.title, image: p.image, price: variant.price, qty: cap(qty), limit,
        variantTitle: p.variants.length > 1 ? variant.title : null,
      }]);
    if (notify) {
      setToast(p.title);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setToast(null), 3500);
    }
  };
  const setQty = (id, qty) => save(current.current.map((i) => (i.variantId === id
    ? { ...i, qty: Math.max(1, i.limit ? Math.min(qty, i.limit) : qty) } : i)));
  const remove = (id) => save(current.current.filter((i) => i.variantId !== id));

  // Applies live Shopify data (variant id -> live variant or null) to the cart as it is now.
  // Returns the messages for the customer; none means nothing changed.
  const reconcile = (live) => {
    const result = reconcileCart(current.current, live);
    if (result.notices.length) save(result.items);
    return result.notices;
  };

  const count = items.reduce((a, i) => a + i.qty, 0);
  const total = items.reduce((a, i) => a + i.qty * i.price, 0);
  return <Ctx.Provider value={{ items, add, setQty, remove, reconcile, count, total, toast, setToast }}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);
