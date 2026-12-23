import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acceptedAsShown, isVariantId, mergeLive, money, percentOff, reconcileCart, summarize, toLiveVariant } from '../src/lib/live-core.js';

const v = (id, price, available = true, extra = {}) => ({ id, price, compare: null, available, limit: null, ...extra });
const item = (variantId, qty, price, extra = {}) => ({ variantId, qty, price, title: `Item ${variantId}`, variantTitle: null, ...extra });

test('summarize: cheapest buyable price, MRP only when higher, "From" when prices differ', () => {
  assert.deepEqual(summarize([v('a', 500, true, { compare: 800 }), v('b', 400)]), { price: 400, compare: null, fromPrice: true, soldOut: false });
  assert.deepEqual(summarize([v('a', 500, true, { compare: 800 })]), { price: 500, compare: 800, fromPrice: false, soldOut: false });
  assert.equal(summarize([v('a', 500, true, { compare: 400 })]).compare, null, 'MRP below price is ignored');
});

test('summarize: ignores sold-out sizes for the price, and marks all-sold-out products', () => {
  assert.equal(summarize([v('a', 100, false), v('b', 300)]).price, 300);
  assert.deepEqual(summarize([v('a', 100, false), v('b', 300, false)]), { price: 100, compare: null, fromPrice: true, soldOut: true });
  assert.equal(summarize([]).soldOut, true);
});

test('toLiveVariant: stock limit only for counted stock', () => {
  const base = { id: 'x', price: { amount: '199.0' }, compareAtPrice: { amount: '299.0' } };
  assert.deepEqual(toLiveVariant({ ...base, availableForSale: true, quantityAvailable: 3 }), { id: 'x', available: true, price: 199, compare: 299, limit: 3 });
  assert.equal(toLiveVariant({ ...base, availableForSale: true, quantityAvailable: 0 }).limit, null, 'untracked: Shopify reports 0 but sells');
  assert.equal(toLiveVariant({ ...base, availableForSale: false, quantityAvailable: 0 }).available, false);
  assert.equal(toLiveVariant(null), null, 'deleted or unpublished');
});

test('mergeLive: overlays live price and stock; drops deleted sizes; null when nothing is left', () => {
  const p = { handle: 'pan', variants: [v('a', 100), v('b', 200)], price: 100 };
  const live = new Map([['a', v('a', 150)], ['b', null]]);
  const m = mergeLive(p, live);
  assert.equal(m.variants.length, 1);
  assert.equal(m.price, 150);
  assert.equal(mergeLive(p, new Map([['a', null], ['b', null]])), null);
  assert.equal(mergeLive(p, null), p, 'before live data arrives the built product is shown');
});

test('mergeLive: unknown ids keep built data in a partial map, but count as gone in the full catalogue', () => {
  const p = { handle: 'pan', variants: [v('a', 100)], price: 100 };
  const partial = new Map([['other', v('other', 5)]]);
  assert.equal(mergeLive(p, partial).price, 100, 'a product-page refresh must not hide other products');
  const full = new Map([['other', v('other', 5)]]);
  full.complete = true;
  assert.equal(mergeLive(p, full), null, 'missing from the full catalogue = deleted or unpublished');
});

test('reconcileCart: unchanged cart gives no notices', () => {
  const r = reconcileCart([item('a', 2, 100)], new Map([['a', v('a', 100)]]));
  assert.deepEqual(r.notices, []);
  assert.equal(r.items[0].qty, 2);
});

test('reconcileCart: removes deleted and sold-out items, updates prices, caps quantities', () => {
  const r = reconcileCart(
    [item('gone', 1, 100), item('sold', 1, 100), item('dear', 1, 100), item('few', 5, 100)],
    new Map([['gone', null], ['sold', v('sold', 100, false)], ['dear', v('dear', 120)], ['few', v('few', 100, true, { limit: 2 })]]),
  );
  assert.deepEqual(r.items.map((i) => [i.variantId, i.qty, i.price]), [['dear', 1, 120], ['few', 2, 100]]);
  assert.equal(r.notices.length, 4);
  assert.match(r.notices[0], /no longer available/);
  assert.match(r.notices[1], /sold out/);
  assert.match(r.notices[2], /₹100 to ₹120/);
  assert.match(r.notices[3], /Only 2/);
});

test('reconcileCart: a variant Shopify reports as gone (null) is removed with a message', () => {
  const r = reconcileCart([item('a', 1, 100)], new Map([['a', null]]));
  assert.equal(r.items.length, 0);
  assert.match(r.notices[0], /no longer available/);
});

test('reconcileCart: keeps items the check did not cover (added in another tab meanwhile)', () => {
  const r = reconcileCart([item('a', 1, 100), item('new', 2, 50)], new Map([['a', v('a', 100)]]));
  assert.deepEqual(r.notices, []);
  assert.deepEqual(r.items.map((i) => [i.variantId, i.qty]), [['a', 1], ['new', 2]]);
});

const cartResult = (lines, extra = {}) => ({
  cart: { checkoutUrl: 'https://shop/checkout', lines: { nodes: lines.map(([id, quantity]) => ({ quantity, merchandise: { id } })) } },
  userErrors: [], warnings: [], ...extra,
});

test('acceptedAsShown: only an exact match may go to payment', () => {
  const items = [item('a', 2, 100), item('b', 1, 50)];
  assert.equal(acceptedAsShown(items, cartResult([['a', 2], ['b', 1]])), true);
  assert.equal(acceptedAsShown(items, cartResult([['a', 2]])), false, 'a line was dropped');
  assert.equal(acceptedAsShown(items, cartResult([['a', 1], ['b', 1]])), false, 'Shopify lowered a quantity');
  assert.equal(acceptedAsShown(items, cartResult([['a', 2], ['b', 1]], { warnings: [{ code: 'MERCHANDISE_OUT_OF_STOCK' }] })), false);
  assert.equal(acceptedAsShown(items, cartResult([['a', 2], ['b', 1]], { userErrors: [{ code: 'INVALID' }] })), false);
  assert.equal(acceptedAsShown(items, { cart: null, userErrors: [], warnings: [] }), false, 'no cart at all');
  assert.equal(acceptedAsShown(items, cartResult([['a', 2], ['b', 1], ['c', 1]])), false, 'an extra line appeared');
});

test('money and percentOff', () => {
  assert.equal(money(1234.5), '₹1,234.5');
  assert.equal(money('99'), '₹99');
  assert.equal(percentOff({ price: 75, compare: 100 }), 25);
  assert.equal(percentOff({ price: 75, compare: null }), 0);
});

test('isVariantId: only real Shopify variant ids are sent to Shopify', () => {
  assert.equal(isVariantId('gid://shopify/ProductVariant/55556972347576'), true);
  for (const bad of ['not-a-shopify-id', 'gid://shopify/Product/1', 'gid://shopify/ProductVariant/', '', null, undefined, 42]) {
    assert.equal(isVariantId(bad), false, String(bad));
  }
});
