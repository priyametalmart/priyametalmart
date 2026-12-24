import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCart } from '../src/lib/cart.js';
import { CHANGED, checkout, recheck, UNREACHABLE } from '../src/lib/checkout.js';
import { fakeShop, memoryDisk, vid } from './fakes.mjs';

const A = vid(1);
const B = vid(2);
const line = (variantId, qty, price) => ({ variantId, qty, price, title: `Item ${variantId.slice(-1)}`, variantTitle: null, limit: null });
const cart = (...lines) => createCart(memoryDisk(lines).tab());

test('the cart as shown goes to payment', async () => {
  const shop = fakeShop({ [A]: { price: 100 }, [B]: { price: 50 } });
  const c = cart(line(A, 2, 100), line(B, 1, 50));
  assert.deepEqual(await checkout(c, shop), { url: 'https://shop.example/checkout/1' });
  assert.equal(shop.calls.createCart, 1);
});

test('a price change since adding stops checkout and tells the customer; the next click pays the new price', async () => {
  const shop = fakeShop({ [A]: { price: 120 } });
  const c = cart(line(A, 1, 100));
  const r = await checkout(c, shop);
  assert.equal(r.url, undefined);
  assert.match(r.notices[0], /₹100 to ₹120/);
  assert.equal(shop.calls.createCart, 0, 'Shopify is not asked for a checkout');
  assert.equal(c.items()[0].price, 120);
  assert.ok((await checkout(c, shop)).url);
});

test('more in the cart than in stock: lowered with a message', async () => {
  const shop = fakeShop({ [A]: { price: 100, limit: 2 } });
  const c = cart(line(A, 5, 100));
  assert.match((await checkout(c, shop)).notices[0], /Only 2/);
  assert.equal(c.items()[0].qty, 2);
});

test('the last unit sold to someone else between the check and Shopify: no payment, the cart says why', async () => {
  const shop = fakeShop({ [A]: { price: 100, limit: 1 }, [B]: { price: 50 } });
  shop.beforeCreateCart = () => { shop.set(A, { available: false, limit: null }); shop.beforeCreateCart = null; };
  const c = cart(line(A, 1, 100), line(B, 1, 50));
  const r = await checkout(c, shop);
  assert.equal(r.url, undefined);
  assert.equal(r.error, CHANGED);
  assert.match(r.notices[0], /sold out/);
  assert.deepEqual(c.items().map((i) => i.variantId), [B]);
});

test('a product deleted from Shopify is removed from the cart with a message', async () => {
  const shop = fakeShop({ [B]: { price: 50 } });
  const c = cart(line(A, 1, 100), line(B, 1, 50));
  assert.match((await checkout(c, shop)).notices[0], /no longer available/);
  assert.deepEqual(c.items().map((i) => i.variantId), [B]);
});

test('Shopify unreachable: a friendly error, the cart untouched, never a payment page', async () => {
  const shop = fakeShop({ [A]: { price: 100 } });
  shop.down = true;
  const c = cart(line(A, 1, 100));
  assert.deepEqual(await checkout(c, shop), { error: UNREACHABLE, notices: [] });
  assert.equal(c.items().length, 1);
});

test('Shopify drops a line and then goes down: still no payment, the changed-cart error', async () => {
  const shop = fakeShop({ [A]: { price: 100 } });
  shop.beforeCreateCart = () => { shop.delete(A); shop.down = true; };
  const r = await checkout(cart(line(A, 1, 100)), shop);
  assert.deepEqual(r, { error: CHANGED, notices: [] });
});

test('an empty cart asks Shopify nothing', async () => {
  const shop = fakeShop({});
  assert.deepEqual(await checkout(cart(), shop), { notices: [] });
  assert.deepEqual(await recheck(cart(), shop), []);
  assert.deepEqual(shop.calls, { variants: 0, createCart: 0 });
});

test('recheck when the cart opens: corrects the cart and returns the messages', async () => {
  const shop = fakeShop({ [A]: { price: 90 } });
  const c = cart(line(A, 1, 100));
  assert.match((await recheck(c, shop))[0], /₹100 to ₹90/);
  assert.deepEqual(await recheck(c, shop), [], 'nothing left to correct');
});
