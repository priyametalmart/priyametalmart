// In-memory stand-ins for the browser's storage and for Shopify, so cart and checkout tests run without either.

export const vid = (n) => `gid://shopify/ProductVariant/${n}`;

// One saved cart shared by several "tabs", like localStorage: a write tells the other tabs, not the writer.
export function memoryDisk(lines = []) {
  let saved = structuredClone(lines);
  const tabs = new Set();
  return {
    tab() {
      const listeners = new Set();
      const tab = {
        read: () => structuredClone(saved),
        write(next) {
          saved = structuredClone(next);
          for (const t of tabs) if (t !== tab) t.notify();
        },
        subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
        notify: () => listeners.forEach((fn) => fn()),
      };
      tabs.add(tab);
      return tab;
    },
  };
}

// A shop with the same interface as storefrontShop, answering like Shopify does.
// variants: { [id]: { price, compare?, available?, limit? } }.
export function fakeShop(variants) {
  const state = new Map(Object.entries(variants).map(([id, v]) => [id, { id, compare: null, available: true, limit: null, ...v }]));
  const shop = {
    down: false,
    calls: { variants: 0, createCart: 0 },
    beforeCreateCart: null, // runs just before Shopify answers, e.g. another customer buys the last unit
    set: (id, patch) => state.set(id, { ...state.get(id), ...patch }),
    delete: (id) => state.delete(id),

    async variants(ids) {
      shop.calls.variants++;
      if (shop.down) throw new Error('offline');
      return new Map(ids.map((id) => [id, state.get(id) ? { ...state.get(id) } : null]));
    },
    async catalogue() {
      if (shop.down) throw new Error('offline');
      return new Map([...state].map(([id, v]) => [id, { ...v }]));
    },
    // Like cartCreate: drops lines it can't sell and lowers quantities to the stock, each with a warning.
    async createCart(items) {
      shop.calls.createCart++;
      if (shop.down) throw new Error('offline');
      shop.beforeCreateCart?.();
      const lines = [];
      const warnings = [];
      for (const i of items) {
        const v = state.get(i.variantId);
        if (!v || !v.available) { warnings.push({ code: 'MERCHANDISE_OUT_OF_STOCK' }); continue; }
        const quantity = v.limit !== null ? Math.min(i.qty, v.limit) : i.qty;
        if (quantity !== i.qty) warnings.push({ code: 'MERCHANDISE_NOT_ENOUGH_STOCK' });
        lines.push({ quantity, merchandise: { id: i.variantId } });
      }
      return { cart: { checkoutUrl: 'https://shop.example/checkout/1', lines: { nodes: lines } }, userErrors: [], warnings };
    },
  };
  return shop;
}

// A built product with one variant per [id, price, extra] entry.
export const product = (handle, ...variants) => ({
  handle, title: handle, image: null,
  variants: variants.map(([id, price, extra = {}]) => ({ id, title: `${price}`, price, compare: null, available: true, limit: null, ...extra })),
});
