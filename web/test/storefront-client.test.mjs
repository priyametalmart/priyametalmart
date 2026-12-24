import assert from 'node:assert/strict';
import { test } from 'node:test';
import { storefrontClient, storefrontShop } from '../src/lib/storefront-client.js';
import { vid } from './fakes.mjs';

const access = { domain: 'shop.example', token: 'public', apiVersion: '2026-10' };
const json = (body, status = 200) => ({ ok: status < 400, status, json: async () => body });
const variant = (id, price, qty = null) => ({ id, availableForSale: true, quantityAvailable: qty, price: { amount: String(price) }, compareAtPrice: null });

// A fake fetch that answers each request with the next reply and records the requests.
function replies(...answers) {
  const sent = [];
  const fetchFn = async (url, init) => {
    sent.push({ url, ...JSON.parse(init.body), token: init.headers['X-Shopify-Storefront-Access-Token'] });
    const next = answers.shift();
    if (next instanceof Error) throw next;
    return typeof next === 'function' ? next(sent.at(-1)) : next;
  };
  return { fetchFn, sent };
}

test('query: sends the public token to the store and returns data', async () => {
  const { fetchFn, sent } = replies(json({ data: { shop: { name: 'P' } } }));
  assert.deepEqual(await storefrontClient(access, fetchFn).query('{ shop { name } }'), { shop: { name: 'P' } });
  assert.equal(sent[0].url, 'https://shop.example/api/2026-10/graphql.json');
  assert.equal(sent[0].token, 'public');
});

test('query: throws on no connection, an HTTP error and a GraphQL error', async () => {
  const { fetchFn } = replies(new Error('offline'), json({}, 503), json({ errors: [{ message: 'bad' }] }));
  const { query } = storefrontClient(access, fetchFn);
  await assert.rejects(query('{}'));
  await assert.rejects(query('{}'), /503/);
  await assert.rejects(query('{}'), /bad/);
});

test('catalogue: follows every page into one map of live variants', async () => {
  const page = (ids, next) => json({ data: { products: {
    pageInfo: { hasNextPage: Boolean(next), endCursor: next }, nodes: ids.map((id) => ({ variants: { nodes: [variant(id, 10, 2)] } })) } } });
  const { fetchFn, sent } = replies(page([vid(1)], 'c1'), page([vid(2)], null));
  const m = await storefrontShop(storefrontClient(access, fetchFn)).catalogue();
  assert.deepEqual([...m.keys()], [vid(1), vid(2)]);
  assert.deepEqual(m.get(vid(1)), { id: vid(1), available: true, price: 10, compare: null, limit: 2 });
  assert.deepEqual(sent.map((s) => s.variables.after), [null, 'c1']);
});

test('variants: malformed ids are never sent and count as gone; deleted ones are gone; 250 per request', async () => {
  const ids = Array.from({ length: 251 }, (_, i) => vid(i + 1));
  const answer = ({ variables }) => json({ data: { nodes: variables.ids.map((id) => (id === vid(2) ? null : variant(id, 5))) } });
  const { fetchFn, sent } = replies(answer, answer);
  const m = await storefrontShop(storefrontClient(access, fetchFn)).variants(['damaged', ...ids]);
  assert.equal(sent.length, 2);
  assert.deepEqual(sent.map((s) => s.variables.ids.length), [250, 1]);
  assert.equal(m.get('damaged'), null);
  assert.equal(m.get(vid(2)), null);
  assert.equal(m.get(vid(251)).price, 5);
});

test('createCart: one line per cart item, Shopify answer returned as is', async () => {
  const answer = { cart: null, userErrors: [], warnings: [] };
  const { fetchFn, sent } = replies(json({ data: { cartCreate: answer } }));
  const r = await storefrontShop(storefrontClient(access, fetchFn)).createCart([{ variantId: vid(1), qty: 2 }]);
  assert.deepEqual(r, answer);
  assert.deepEqual(sent[0].variables.lines, [{ merchandiseId: vid(1), quantity: 2 }]);
});
