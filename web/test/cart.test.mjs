import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cartCount, cartTotal, createCart } from '../src/lib/cart.js';
import { memoryDisk, product, vid } from './fakes.mjs';

const A = vid(1);
const B = vid(2);
const C = vid(3);
const cart = (lines) => createCart(memoryDisk(lines).tab());
const line = (variantId, qty, price, extra = {}) => ({ variantId, qty, price, title: `Item ${variantId.slice(-1)}`, variantTitle: null, limit: null, ...extra });
const live = (price, extra = {}) => ({ price, compare: null, available: true, limit: null, ...extra });

test('add: without a choice, adds the variant the price shows (cheapest in stock)', () => {
  const c = cart();
  c.add(product('pan', [A, 300], [B, 200, { available: false }], [C, 250]));
  assert.deepEqual(c.items().map((i) => [i.variantId, i.qty, i.price, i.variantTitle]), [[C, 1, 250, '250']]);
});

test('add: the same variant again adds to its line, never above known stock', () => {
  const c = cart();
  const p = product('knife', [A, 100, { limit: 3 }]);
  c.add(p, 2);
  c.add(p, 2);
  assert.deepEqual(c.items().map((i) => [i.qty, i.limit, i.variantTitle]), [[3, 3, null]]);
  assert.equal(cartCount(c.items()), 3);
  assert.equal(cartTotal(c.items()), 300);
});

test('setQty and remove: quantity stays between 1 and the stock', () => {
  const c = cart([line(A, 2, 100, { limit: 4 }), line(B, 1, 50)]);
  c.setQty(A, 9);
  assert.equal(c.items()[0].qty, 4);
  c.setQty(A, 0);
  assert.equal(c.items()[0].qty, 1);
  c.remove(A);
  assert.deepEqual(c.items().map((i) => i.variantId), [B]);
});

test('two tabs never overwrite each other', () => {
  const disk = memoryDisk();
  const tab1 = createCart(disk.tab());
  const tab2 = createCart(disk.tab());
  tab2.items(); // tab 2 has the (empty) cart open
  let seen = 0;
  tab2.subscribe(() => seen++);
  tab1.add(product('pan', [A, 100]));
  assert.equal(seen, 1, 'tab 2 is told');
  tab2.add(product('tawa', [B, 200]));
  assert.deepEqual(tab2.items().map((i) => i.variantId), [A, B]);
  assert.deepEqual(tab1.items().map((i) => i.variantId), [A, B]);
  assert.deepEqual(createCart(disk.tab()).items().map((i) => i.variantId), [A, B], 'saved for the next visit');
});

test('items() is the same array until something changes', () => {
  const c = cart([line(A, 1, 100)]);
  assert.equal(c.items(), c.items());
  const before = c.items();
  c.setQty(A, 2);
  assert.notEqual(c.items(), before);
});

test('reconcile: unchanged cart gives no notices and saves nothing', () => {
  const c = cart([line(A, 2, 100)]);
  const before = c.items();
  assert.deepEqual(c.reconcile(new Map([[A, live(100)]])), []);
  assert.equal(c.items(), before);
});

test('reconcile: removes deleted and sold-out items, updates prices, caps quantities', () => {
  const D = vid(4);
  const c = cart([line(A, 1, 100), line(B, 1, 100), line(C, 1, 100), line(D, 5, 100)]);
  const notices = c.reconcile(new Map([[A, null], [B, live(100, { available: false })], [C, live(120)], [D, live(100, { limit: 2 })]]));
  assert.deepEqual(c.items().map((i) => [i.variantId, i.qty, i.price]), [[C, 1, 120], [D, 2, 100]]);
  assert.equal(notices.length, 4);
  assert.match(notices[0], /no longer available/);
  assert.match(notices[1], /sold out/);
  assert.match(notices[2], /₹100 to ₹120/);
  assert.match(notices[3], /Only 2/);
});

test('reconcile: keeps lines the check did not cover (added in another tab meanwhile)', () => {
  const c = cart([line(A, 1, 100), line(B, 2, 50)]);
  assert.deepEqual(c.reconcile(new Map([[A, live(100)]])), []);
  assert.deepEqual(c.items().map((i) => [i.variantId, i.qty]), [[A, 1], [B, 2]]);
});
