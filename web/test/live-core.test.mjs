import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mergeLive, reconcileCart, summarize, toLiveVariant } from '../src/lib/live-core.js';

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

test('reconcileCart: an item missing from the live map is treated as no longer available', () => {
  const r = reconcileCart([item('a', 1, 100)], new Map());
  assert.equal(r.items.length, 0);
});
