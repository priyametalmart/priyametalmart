// Pure helpers shared by the build and the browser. No imports, so they run under `node --test` as-is.
//
// The site is pre-built from Shopify (fast pages), then the browser asks Shopify for live prices and
// stock so customers never act on stale data. Checkout itself always runs on Shopify, which is the
// final authority on price and stock.

// Price summary for a product from its variants: { price, compare, fromPrice, soldOut }.
export function summarize(variants) {
  const buyable = variants.filter((v) => v.available);
  const pool = buyable.length ? buyable : variants;
  if (!pool.length) return { price: 0, compare: null, fromPrice: false, soldOut: true };
  const cheapest = pool.reduce((a, b) => (b.price < a.price ? b : a));
  return {
    price: cheapest.price,
    compare: cheapest.compare && cheapest.compare > cheapest.price ? cheapest.compare : null,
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

// Overlays live variant data on a built product. In `live`, null means deleted or unpublished. An id that
// isn't in `live` at all is unknown (not fetched yet) and keeps its built data, unless `live.complete` is set,
// meaning `live` holds the whole catalogue, so anything missing is gone.
// Returns null when the product has no live variants left (it is no longer for sale).
export function mergeLive(p, live) {
  if (!live) return p;
  const variants = p.variants
    .map((v) => {
      const l = live.get(v.id);
      if (l === undefined) return live.complete ? null : v;
      return l ? { ...v, available: l.available, price: l.price, compare: l.compare, limit: l.limit } : null;
    })
    .filter(Boolean);
  if (!variants.length) return null;
  return { ...p, variants, ...summarize(variants) };
}

export const money = (n) => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const percentOff = (p) => (p.compare && p.price ? Math.round((1 - p.price / p.compare) * 100) : 0);

// Checks the saved cart against live Shopify data. Returns the corrected cart and messages for the customer.
// `live` maps variant id -> live variant, or null when the variant no longer exists. Items whose id isn't in
// `live` at all (for example added in another tab while the check ran) are kept as they are.
export function reconcileCart(items, live) {
  const notices = [];
  const next = [];
  for (const item of items) {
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
  return { items: next, notices };
}

// True when Shopify's new cart (the cartCreate result) holds exactly the lines the customer saw: nothing
// dropped, no quantity changed, no warnings. Only then may the customer be sent to pay.
export function acceptedAsShown(items, result) {
  if (!result?.cart || result.userErrors?.length || result.warnings?.length) return false;
  const got = new Map(result.cart.lines.nodes.map((l) => [l.merchandise.id, l.quantity]));
  return got.size === items.length && items.every((i) => got.get(i.variantId) === i.qty);
}
