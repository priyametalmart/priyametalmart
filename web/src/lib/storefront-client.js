// The one Storefront API client, used by the build (scripts/sync-shopify.mjs, in Node) and by the browser
// (lib/storefront.js). Relative imports only, so Node and `node --test` load it as-is.
import { isVariantId, toLiveVariant } from './live-core.js';

// The variant fields the site needs everywhere. The build adds title and options on top.
export const VARIANT_FIELDS = 'id availableForSale quantityAvailable price { amount } compareAtPrice { amount }';

// access: { domain, token, apiVersion }. Throws on no connection, an HTTP error or a GraphQL error.
export function storefrontClient(access, fetchFn = (...a) => globalThis.fetch(...a)) {
  async function query(q, variables = {}) {
    const res = await fetchFn(`https://${access.domain}/api/${access.apiVersion}/graphql.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': access.token },
      body: JSON.stringify({ query: q, variables }),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok || json.errors) throw new Error(`Storefront API: ${res.status} ${JSON.stringify(json.errors ?? json)}`);
    return json.data;
  }

  // Every node of a paginated connection. The query takes `$after` and selects `pageInfo` and `nodes`.
  async function paginate(field, q, variables = {}) {
    const nodes = [];
    let after = null;
    do {
      const page = (await query(q, { ...variables, after }))[field];
      nodes.push(...page.nodes);
      after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
    } while (after);
    return nodes;
  }

  return { query, paginate };
}

// The shop as the live layer and checkout see it. Tests swap in an in-memory shop with the same interface.
//   variants(ids)     Map of id -> live variant, or null when deleted, unpublished or not a valid id
//   catalogue()       Map of every variant in the store -> live variant
//   createCart(items) Shopify's cartCreate answer for these cart items ({ cart, userErrors, warnings })
export function storefrontShop(client) {
  return {
    async variants(ids) {
      // Shopify rejects a whole query if one id is malformed, so a damaged saved cart can't block the rest.
      const out = new Map(ids.filter((id) => !isVariantId(id)).map((id) => [id, null]));
      const valid = ids.filter(isVariantId);
      for (let i = 0; i < valid.length; i += 250) {
        const chunk = valid.slice(i, i + 250);
        const data = await client.query(`query($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { ${VARIANT_FIELDS} } } }`, { ids: chunk });
        chunk.forEach((id, n) => out.set(id, toLiveVariant(data.nodes[n])));
      }
      return out;
    },

    async catalogue() {
      const products = await client.paginate('products', `query($after: String) { products(first: 250, after: $after) {
        pageInfo { hasNextPage endCursor } nodes { variants(first: 100) { nodes { ${VARIANT_FIELDS} } } } } }`);
      return new Map(products.flatMap((p) => p.variants.nodes.map((v) => [v.id, toLiveVariant(v)])));
    },

    async createCart(items) {
      const data = await client.query(`mutation($lines: [CartLineInput!]!) { cartCreate(input: { lines: $lines }) {
        cart { checkoutUrl lines(first: 100) { nodes { quantity merchandise { ... on ProductVariant { id } } } } }
        userErrors { code message } warnings { code message } } }`,
      { lines: items.map((i) => ({ merchandiseId: i.variantId, quantity: i.qty })) });
      return data.cartCreate;
    },
  };
}
