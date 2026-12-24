import assert from 'node:assert/strict';
import { test } from 'node:test';
import { defaultVariant, isVariantId, liveCatalogue, liveSnapshot, money, percentOff, summarize, toLiveVariant, withFresh } from '../src/lib/live-core.js';

const v = (id, price, available = true, extra = {}) => ({ id, price, compare: null, available, limit: null, ...extra });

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

test('defaultVariant: the cheapest in stock (first on a tie), else the first', () => {
  assert.equal(defaultVariant({ variants: [v('a', 300), v('b', 100, false), v('c', 200), v('d', 200)] }).id, 'c');
  assert.equal(defaultVariant({ variants: [v('a', 300, false), v('b', 100, false)] }).id, 'a');
});

const partial = (entries) => liveSnapshot(new Map(entries), false);
const full = (entries) => liveSnapshot(new Map(entries), true);

test('liveCatalogue.product: overlays live price and stock; drops deleted sizes; null when nothing is left', () => {
  const p = { handle: 'pan', variants: [v('a', 100), v('b', 200)], price: 100 };
  const m = liveCatalogue(partial([['a', v('a', 150, true, { limit: 2 })], ['b', null]])).product(p);
  assert.equal(m.variants.length, 1);
  assert.equal(m.price, 150);
  assert.equal(m.variants[0].limit, 2);
  assert.equal(liveCatalogue(partial([['a', null], ['b', null]])).product(p), null);
  assert.equal(liveCatalogue(null).product(p), p, 'before live data arrives the built product is shown');
});

test('liveCatalogue.product: unknown ids keep built data in a partial snapshot, but count as gone in the full catalogue', () => {
  const p = { handle: 'pan', variants: [v('a', 100)], price: 100 };
  assert.equal(liveCatalogue(partial([['other', v('other', 5)]])).product(p).price, 100, 'a product-page refresh must not hide other products');
  assert.equal(liveCatalogue(full([['other', v('other', 5)]])).product(p), null, 'missing from the full catalogue = deleted or unpublished');
});

test('liveCatalogue.products: live prices, gone products dropped, order kept', () => {
  const list = [{ handle: 'x', variants: [v('a', 100)] }, { handle: 'y', variants: [v('b', 200)] }, { handle: 'z', variants: [v('c', 300)] }];
  const shown = liveCatalogue(full([['a', v('a', 400)], ['c', v('c', 50)]])).products(list);
  assert.deepEqual(shown.map((p) => [p.handle, p.price]), [['x', 400], ['z', 50]]);
  assert.equal(liveCatalogue(null).products(list), list);
});

test('withFresh: a product page refresh adds to the snapshot and keeps it complete', () => {
  const merged = withFresh(full([['a', v('a', 100)]]), new Map([['b', v('b', 5)], ['a', null]]));
  assert.equal(merged.complete, true);
  assert.equal(merged.variants.get('a'), null);
  assert.equal(merged.variants.get('b').price, 5);
  assert.equal(withFresh(null, new Map([['b', v('b', 5)]])).complete, false, 'fresh data alone is not the whole catalogue');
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
