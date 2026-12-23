import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { test } from 'node:test';
import worker, { verifyShopify } from '../src/index.js';

const SECRET = 'test-secret';
const sign = (body, secret = SECRET) => createHmac('sha256', secret).update(body).digest('base64');

test('verifyShopify accepts a correct signature and rejects everything else', async () => {
  const body = '{"id":1}';
  assert.equal(await verifyShopify(body, sign(body), SECRET), true);
  assert.equal(await verifyShopify(body, sign(body, 'other'), SECRET), false);
  assert.equal(await verifyShopify(body + ' ', sign(body), SECRET), false);
  assert.equal(await verifyShopify(body, null, SECRET), false);
  assert.equal(await verifyShopify(body, 'not base64!!', SECRET), false);
  assert.equal(await verifyShopify(body, sign(body), ''), false);
});

function call(path, { method = 'POST', body = '{}', hmac, env = {} } = {}) {
  const calls = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push({ url, init }); return new Response(null, { status: 204 }); };
  const waits = [];
  const headers = { 'X-Shopify-Topic': 'products/update' };
  if (hmac) headers['X-Shopify-Hmac-Sha256'] = hmac;
  const req = new Request(`https://relay.example${path}`, { method, body: method === 'POST' ? body : undefined, headers });
  return worker.fetch(req, { SHOPIFY_WEBHOOK_SECRET: SECRET, GITHUB_TOKEN: 't', GITHUB_REPO: 'o/r', ...env }, { waitUntil: (p) => waits.push(p) })
    .then(async (res) => { await Promise.all(waits); globalThis.fetch = realFetch; return { res, calls }; });
}

test('a signed Shopify webhook triggers a GitHub rebuild', async () => {
  const { res, calls } = await call('/shopify', { body: '{"id":1}', hmac: sign('{"id":1}') });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, 'https://api.github.com/repos/o/r/dispatches');
  assert.equal(JSON.parse(calls[0].init.body).event_type, 'shopify-update');
});

test('unsigned or forged requests are rejected and trigger nothing', async () => {
  for (const hmac of [undefined, sign('{"id":1}', 'wrong')]) {
    const { res, calls } = await call('/shopify', { body: '{"id":1}', hmac });
    assert.equal(res.status, 401);
    assert.equal(calls.length, 0);
  }
});

test('other paths 404, health check answers ok', async () => {
  assert.equal((await call('/other')).res.status, 404);
  assert.equal(await (await call('/', { method: 'GET' })).res.text(), 'ok');
});

test('without a GitHub token the relay still answers Shopify but does not call GitHub', async () => {
  const { res, calls } = await call('/shopify', { body: '{}', hmac: sign('{}'), env: { GITHUB_TOKEN: '' } });
  assert.equal(res.status, 200);
  assert.equal(calls.length, 0);
});
