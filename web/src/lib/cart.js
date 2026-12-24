// The cart: its lines, their rules, and where they are kept. Relative imports only, so tests load it as-is.
//
// A line: { variantId, handle, title, variantTitle, image, price, qty, limit }. `limit` is the most the customer
// may buy, or null when Shopify isn't counting stock for it.
import { defaultVariant, money } from './live-core.js';

// Where the cart is kept: the browser's localStorage, shared by all open tabs of the site.
//   read()        the saved lines
//   write(lines)  saves them
//   subscribe(fn) calls fn when another tab saved; returns a function that stops it
export function browserStorage(key) {
  return {
    read() {
      try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
    },
    write(lines) {
      try { localStorage.setItem(key, JSON.stringify(lines)); } catch {}
    },
    subscribe(fn) {
      if (typeof window === 'undefined') return () => {};
      const onStorage = (e) => { if (e.key === key) fn(); };
      window.addEventListener('storage', onStorage);
      return () => window.removeEventListener('storage', onStorage);
    },
  };
}

// items() always returns the latest lines (the same array until something changes), so an update made after an
// await never works from an older copy, and another tab's change is never overwritten.
export function createCart(storage) {
  let lines = null;
  const listeners = new Set();
  const items = () => (lines ??= storage.read());
  const emit = () => listeners.forEach((fn) => fn());
  const save = (next) => { lines = next; storage.write(next); emit(); };
  storage.subscribe(() => { lines = storage.read(); emit(); });

  const cap = (qty, limit) => Math.max(1, limit === null || limit === undefined ? qty : Math.min(qty, limit));

  return {
    items,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    // Adds qty of a product's variant (default: the one its price shows). Never more than known stock.
    add(p, qty = 1, variant = defaultVariant(p)) {
      const limit = variant.limit ?? null;
      const found = items().find((i) => i.variantId === variant.id);
      save(found
        ? items().map((i) => (i === found ? { ...i, qty: cap(i.qty + qty, limit), price: variant.price, limit } : i))
        : [...items(), {
          variantId: variant.id, handle: p.handle, title: p.title, image: p.image, price: variant.price, qty: cap(qty, limit), limit,
          variantTitle: p.variants.length > 1 ? variant.title : null,
        }]);
    },
    setQty: (id, qty) => save(items().map((i) => (i.variantId === id ? { ...i, qty: cap(qty, i.limit) } : i))),
    remove: (id) => save(items().filter((i) => i.variantId !== id)),

    // Corrects the cart from live Shopify data (variant id -> live variant, or null when gone). Lines the data
    // doesn't cover (for example added in another tab while it was fetched) stay as they are.
    // Returns the messages for the customer; none means nothing changed.
    reconcile(live) {
      const notices = [];
      const next = [];
      for (const item of items()) {
        if (!live.has(item.variantId)) { next.push(item); continue; }
        const name = item.variantTitle ? `${item.title} (${item.variantTitle})` : item.title;
        const l = live.get(item.variantId);
        if (!l) { notices.push(`${name} is no longer available, so we removed it from your cart.`); continue; }
        if (!l.available) { notices.push(`${name} just sold out, so we removed it from your cart.`); continue; }
        let { qty, price } = item;
        if (l.price !== price) {
          notices.push(`The price of ${name} changed from ${money(price)} to ${money(l.price)}.`);
          price = l.price;
        }
        if (l.limit !== null && qty > l.limit) {
          notices.push(`Only ${l.limit} of ${name} ${l.limit === 1 ? 'is' : 'are'} left, so we changed the quantity to ${l.limit}.`);
          qty = l.limit;
        }
        next.push({ ...item, qty, price, limit: l.limit });
      }
      if (notices.length) save(next);
      return notices;
    },
  };
}

export const cartCount = (lines) => lines.reduce((a, i) => a + i.qty, 0);
export const cartTotal = (lines) => lines.reduce((a, i) => a + i.qty * i.price, 0);
