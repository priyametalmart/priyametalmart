// Browser-side Shopify Storefront API calls. The public token is meant to be shipped to browsers.
import { storefront } from '@/lib/data';
import { toLiveVariant } from '@/lib/live-core';

export async function storefrontQuery(query, variables) {
  const res = await fetch(`https://${storefront.domain}/api/${storefront.apiVersion}/graphql.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': storefront.token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.errors) throw new Error('Could not reach the store. Please check your connection and try again.');
  return json.data;
}

const VARIANT = 'id availableForSale quantityAvailable price { amount } compareAtPrice { amount }';

// Live data for specific variants. Map of id -> live variant, or null if it was deleted or unpublished.
export async function fetchVariants(ids) {
  const out = new Map();
  for (let i = 0; i < ids.length; i += 250) {
    const chunk = ids.slice(i, i + 250);
    const data = await storefrontQuery(`query($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { ${VARIANT} } } }`, { ids: chunk });
    chunk.forEach((id, n) => out.set(id, toLiveVariant(data.nodes[n])));
  }
  return out;
}

// Live data for every variant in the store, in two or three requests.
export async function fetchCatalog() {
  const out = new Map();
  let after = null;
  do {
    const data = await storefrontQuery(`query($after: String) { products(first: 250, after: $after) {
      pageInfo { hasNextPage endCursor } nodes { variants(first: 100) { nodes { ${VARIANT} } } } } }`, { after });
    data.products.nodes.forEach((p) => p.variants.nodes.forEach((v) => out.set(v.id, toLiveVariant(v))));
    after = data.products.pageInfo.hasNextPage ? data.products.pageInfo.endCursor : null;
  } while (after);
  out.complete = true;
  return out;
}

// Creates a Shopify cart and returns its checkout URL. Throws if Shopify changed or dropped any line,
// so the customer is never sent to pay for something different from what their cart showed.
export async function createCheckout(items) {
  const data = await storefrontQuery(`mutation($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) {
    cart { checkoutUrl lines(first: 100) { nodes { quantity merchandise { ... on ProductVariant { id } } } } }
    userErrors { code message } warnings { code message } } }`,
  { lines: items.map((i) => ({ merchandiseId: i.variantId, quantity: i.qty })) });
  const r = data.cartCreate;
  if (!r.cart || r.userErrors.length || r.warnings.length) {
    const e = new Error('Some items in your cart changed. Please check your cart and try again.');
    e.changed = true;
    throw e;
  }
  const got = new Map(r.cart.lines.nodes.map((l) => [l.merchandise.id, l.quantity]));
  if (items.some((i) => got.get(i.variantId) !== i.qty)) {
    const e = new Error('Some items in your cart changed. Please check your cart and try again.');
    e.changed = true;
    throw e;
  }
  return r.cart.checkoutUrl;
}
