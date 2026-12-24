// Pure helpers shared by the build and the browser: prices, live variants and the live catalogue.
// No imports, so they run under `node --test` as-is.
//
// The site is pre-built from Shopify (fast pages), then the browser asks Shopify for live prices and
// stock so customers never act on stale data. Checkout itself always runs on Shopify, which is the
// final authority on price and stock.

const cheapest = (vs) => (vs.length ? vs.reduce((a, b) => (b.price < a.price ? b : a)) : null);

// The variant that "Add to cart" without a choice adds and that a size picker starts on: the cheapest one in stock
// (the first on a tie), else the first. It is the variant whose price the product's summary shows.
export const defaultVariant = (p) => cheapest(p.variants.filter((v) => v.available)) ?? p.variants[0];

// Price summary for a product from its variants: { price, compare, fromPrice, soldOut }.
export function summarize(variants) {
  const buyable = variants.filter((v) => v.available);
  const pool = buyable.length ? buyable : variants;
  const c = cheapest(pool);
  if (!c) return { price: 0, compare: null, fromPrice: false, soldOut: true };
  return {
    price: c.price,
    compare: c.compare && c.compare > c.price ? c.compare : null,
    fromPrice: new Set(pool.map((v) => v.price)).size > 1,
    soldOut: !buyable.length,
  };
}

// Shopify rejects a whole query if one id is malformed, so ids are checked before asking (a damaged saved
// cart must not block checkout for the other items).
export const isVariantId = (id) => typeof id === 'string' && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id);

// Converts a Storefront API ProductVariant into the site's shape.
// `limit` is the most a customer may buy, or null when Shopify isn't counting stock for it.
export function toLiveVariant(v) {
  if (!v) return null;
  const qty = typeof v.quantityAvailable === 'number' ? v.quantityAvailable : null;
  return {
    id: v.id,
    available: Boolean(v.availableForSale),
    price: Number(v.price?.amount ?? v.price ?? 0),
    compare: v.compareAtPrice ? Number(v.compareAtPrice.amount ?? v.compareAtPrice) : null,
    // Shopify reports 0 for items it doesn't track, while still selling them, so only a positive count is a limit.
    limit: v.availableForSale && qty > 0 ? qty : null,
  };
}

// Live data as the browser holds it: `variants` maps variant id -> live variant, or null when Shopify says it is gone.
// An id that isn't in the map is unknown (not fetched yet) and keeps its built data, unless `complete` is set,
// meaning the map holds the whole catalogue, so anything missing is gone.
export const liveSnapshot = (variants, complete) => ({ variants, complete });

// Adds freshly fetched variants to a snapshot. It stays complete only if it already was.
export const withFresh = (snapshot, fresh) =>
  liveSnapshot(new Map([...(snapshot?.variants ?? []), ...fresh]), Boolean(snapshot?.complete));

// Overlays live data on a built product. Returns null when the product has no live variants left.
function mergeLive(p, { variants: live, complete }) {
  const variants = p.variants
    .map((v) => {
      const l = live.get(v.id);
      if (l === undefined) return complete ? null : v;
      return l ? { ...v, available: l.available, price: l.price, compare: l.compare, limit: l.limit } : null;
    })
    .filter(Boolean);
  if (!variants.length) return null;
  return { ...p, variants, ...summarize(variants) };
}

// Built products as the customer should see them now. Before live data arrives (snapshot null), the built data.
//   product(p)     the product with live prices and stock, or null when it is no longer for sale
//   products(list) the list with live prices and stock, minus products no longer for sale, in the same order
export function liveCatalogue(snapshot) {
  return {
    product: (p) => (snapshot ? mergeLive(p, snapshot) : p),
    products: (list) => (snapshot ? list.map((p) => mergeLive(p, snapshot)).filter(Boolean) : list),
  };
}

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const percentOff = (p) => (p.compare && p.price ? Math.round((1 - p.price / p.compare) * 100) : 0);
