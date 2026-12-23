// Test-only helper: creates and changes a temporary product in Shopify for the end-to-end test.
// Needs `shopify store auth` (see docs/shopify-setup.md).
// Usage: node shop.mjs create | price <n> | stock <n> | delete | info
// `create` makes two products: "ZZ Test Product" (one variant, ₹100, MRP ₹150, 2 in stock) and "ZZ Sizes Test"
// (8 inch ₹200 with 3 in stock, 10 inch ₹300 sold out, 12 inch ₹400 not stock-tracked). `delete` removes both.
import { readFileSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { admin } from '../shopify/lib/admin.mjs';

const STATE = new URL('./state.json', import.meta.url).pathname;
const st = () => JSON.parse(readFileSync(STATE, 'utf8'));
const [cmd, arg] = process.argv.slice(2);

if (cmd === 'create') {
  const pubs = admin('{ publications(first: 20) { nodes { id name } } locations(first: 5) { nodes { id name } } }');
  const pub = pubs.publications.nodes.find((p) => /Headless/i.test(p.name));
  const loc = pubs.locations.nodes[0];
  const r = admin(`mutation($p: ProductSetInput!) { productSet(synchronous: true, input: $p) {
    product { id handle variants(first: 1) { nodes { id inventoryItem { id } } } } userErrors { field message } } }`, {
    p: {
      title: 'ZZ Test Product (delete me)', handle: 'zz-test-product-delete-me', status: 'ACTIVE', vendor: 'Priya Metal Mart', tags: ['e2e-test'],
      productOptions: [{ name: 'Title', values: [{ name: 'Default Title' }] }],
      variants: [{ optionValues: [{ optionName: 'Title', name: 'Default Title' }], price: '100.00', compareAtPrice: '150.00',
        inventoryItem: { tracked: true }, inventoryQuantities: [{ locationId: loc.id, name: 'available', quantity: 2 }] }],
    },
  }, { mutation: true }).productSet.product;
  admin(`mutation($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { message } } }`,
    { id: r.id, input: [{ publicationId: pub.id }] }, { mutation: true });
  const size = (name, price, tracked, quantity) => ({ optionValues: [{ optionName: 'Size', name }], price, inventoryItem: { tracked },
    ...(tracked ? { inventoryQuantities: [{ locationId: loc.id, name: 'available', quantity }] } : {}) });
  const sizes = admin(`mutation($p: ProductSetInput!) { productSet(synchronous: true, input: $p) { product { id handle } userErrors { field message } } }`, {
    p: {
      title: 'ZZ Sizes Test (delete me)', handle: 'zz-sizes-test-delete-me', status: 'ACTIVE', vendor: 'Priya Metal Mart', tags: ['e2e-test'],
      productOptions: [{ name: 'Size', values: [{ name: '8 inch' }, { name: '10 inch' }, { name: '12 inch' }] }],
      variants: [size('8 inch', '200.00', true, 3), size('10 inch', '300.00', true, 0), size('12 inch', '400.00', false)],
    },
  }, { mutation: true }).productSet.product;
  for (const id of [r.id, sizes.id]) {
    admin(`mutation($id: ID!, $input: [PublicationInput!]!) { publishablePublish(id: $id, input: $input) { userErrors { message } } }`,
      { id, input: [{ publicationId: pub.id }] }, { mutation: true });
  }
  const v = r.variants.nodes[0];
  writeFileSync(STATE, JSON.stringify({ productId: r.id, handle: r.handle, variantId: v.id, inventoryItemId: v.inventoryItem.id, locationId: loc.id, sizesProductId: sizes.id }));
  console.log('created', r.handle, v.id, 'and', sizes.handle, 'published to', pub.name);
} else if (cmd === 'price') {
  const s = st();
  admin(`mutation($p: ID!, $v: [ProductVariantsBulkInput!]!) { productVariantsBulkUpdate(productId: $p, variants: $v) { userErrors { message } } }`,
    { p: s.productId, v: [{ id: s.variantId, price: String(arg) }] }, { mutation: true });
  console.log('price ->', arg);
} else if (cmd === 'stock') {
  const s = st();
  const cur = admin(`query($i: ID!, $l: ID!) { inventoryItem(id: $i) { inventoryLevel(locationId: $l) { quantities(names: ["available"]) { quantity } } } }`,
    { i: s.inventoryItemId, l: s.locationId }).inventoryItem.inventoryLevel.quantities[0].quantity;
  admin(`mutation($i: InventorySetQuantitiesInput!, $k: String!) { inventorySetQuantities(input: $i) @idempotent(key: $k) { userErrors { message } } }`,
    { k: crypto.randomUUID(), i: { name: 'available', reason: 'correction',
      quantities: [{ inventoryItemId: s.inventoryItemId, locationId: s.locationId, quantity: Number(arg), changeFromQuantity: cur }] } }, { mutation: true });
  console.log('stock', cur, '->', arg);
} else if (cmd === 'delete') {
  if (!existsSync(STATE)) { console.log('nothing to delete'); process.exit(0); }
  for (const id of [st().productId, st().sizesProductId].filter(Boolean)) {
    admin(`mutation($id: ID!) { productDelete(input: { id: $id }) { deletedProductId userErrors { message } } }`, { id }, { mutation: true });
  }
  rmSync(STATE);
  console.log('deleted');
} else if (cmd === 'info') {
  console.log(readFileSync(STATE, 'utf8'));
}
