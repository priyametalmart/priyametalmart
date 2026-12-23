// End-to-end test: a real browser on the dev preview while a temporary product is changed in Shopify.
// See docs/testing.md. Creates "ZZ Test Product (delete me)" first with `node shop.mjs create`, then a
// dev build must run so the product has a page, then `npm test`. The product is deleted at the end.
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const BASE = process.env.E2E_BASE ?? 'https://dev.priyametalmart.pages.dev';
const P = `${BASE}/products/zz-test-product-delete-me/`;
const run = (...a) => execFileSync(process.execPath, [new URL('./shop.mjs', import.meta.url).pathname, ...a.map(String)], { encoding: 'utf8' }).trim();
const sf = JSON.parse((await import('node:fs')).readFileSync(new URL('../../web/src/data/storefront.json', import.meta.url), 'utf8'));
const VID = JSON.parse((await import('node:fs')).readFileSync(new URL('./state.json', import.meta.url), 'utf8')).variantId;
const liveVariant = async () => (await (await fetch(`https://${sf.domain}/api/${sf.apiVersion}/graphql.json`, { method: 'POST',
  headers: { 'Content-Type': 'application/json', 'X-Shopify-Storefront-Access-Token': sf.token },
  // Same query text as the site's fetchVariants, so it reads the same Shopify cache entry the site does.
  body: JSON.stringify({ query: 'query($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { id availableForSale quantityAvailable price { amount } compareAtPrice { amount } } } }', variables: { ids: [VID] } }) })).json()).data.nodes[0];
// Changes the product in Shopify, then waits until Shopify's public API shows the change (about 8-13 s).
const shop = async (cmd, arg) => {
  run(cmd, arg);
  if (cmd === 'delete') { for (let i = 0; i < 60 && (await liveVariant()); i++) await sleep(1000); return; }
  // Shopify's public data is cached in several places, so one fresh read isn't enough: wait for 3 in a row.
  for (let i = 0, seen = 0; i < 90; i++) {
    const n = await liveVariant();
    const done = cmd === 'price' ? Number(n.price.amount) === arg : n.quantityAvailable === arg;
    seen = done ? seen + 1 : 0;
    if (seen === 3) return;
    await sleep(1000);
  }
  throw new Error(`Shopify did not show ${cmd} ${arg} within 90 s`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const pagesForShots = [];
const check = async (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
  if (!ok) for (const [i, pg] of pagesForShots.entries()) { try { console.log(`   page ${i}: ${pg.url()} :: ${(await pg.$eval('main', (e) => e.innerText)).slice(0, 200).replace(/\n/g, ' | ')}`); } catch {} } };

const browser = await puppeteer.launch({ executablePath: process.env.CHROME_PATH ?? '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
// Each "customer" is a separate browser profile (own cart, own cache).
const customer = async () => { const pg = await (await browser.createBrowserContext()).newPage(); pagesForShots.unshift(pg); return pg; };
const text = (page, sel) => page.$eval(sel, (e) => e.innerText).catch(() => '');
// Opens a page and waits until the site says its live data (and, on product pages and the cart, the fresh check) is in.
const open = async (page, url) => {
  await page.evaluate(() => { try { delete document.documentElement.dataset.cart; } catch {} }).catch(() => {});
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  const extra = url.includes('/products/') ? "document.documentElement.dataset.fresh === 'ready'"
    : url.endsWith('/cart/') ? "(document.documentElement.dataset.cart === 'checked' || !!document.querySelector('.empty'))" : 'true';
  await page.waitForFunction(`document.documentElement.dataset.live === 'ready' && ${extra}`, { timeout: 60000 });
  await sleep(500);
};

try {
  // 1. Live price: Shopify price changed after the build; the page must show the new one.
  await shop('price', 120); await shop('stock', 2);
  const staticHtml = await (await fetch(P)).text();
  let a = await customer();
  await open(a, P);
  const price = await text(a, '.pdp-info .price');
  check('Built page does not have the new price (it is stale)', !staticHtml.includes('₹120'));
  check('Browser shows the live Shopify price ₹120 instead', price.includes('₹120') && !price.includes('₹100'), price.replace(/\n/g, ' '));
  check('MRP and % off shown from live data', price.includes('₹150') && price.includes('20% off'), price.replace(/\n/g, ' '));

  // 2. Stock limit on the product page.
  check('"Only 2 left" shown for counted stock', (await text(a, '.pdp-info')).includes('Only 2 left'));
  await a.click('.stepper button[aria-label="Increase quantity"]');
  await a.click('.stepper button[aria-label="Increase quantity"]').catch(() => {});
  check('Quantity cannot go above stock (2)', (await text(a, '.stepper span')) === '2', await text(a, '.stepper span'));

  // 3. Add to cart, cart shows the right total and no warnings.
  await a.click('.buybar .btn:not(.alt)');
  await open(a, `${BASE}/cart/`);
  check('Cart total ₹240 for 2 × ₹120, no warnings', (await text(a, '.summary')).includes('₹240') && !(await a.$('.cart-notices')));

  // 4. Someone else buys the last units while this cart waits: opening the cart removes the item.
  await shop('stock', 0);
  await open(a, `${BASE}/cart/`);
  check('Sold out while in cart: customer told and item removed', (await text(a, 'body')).includes('just sold out') && (await text(a, 'h1')).includes('empty'));

  // 5. Price rises while in cart.
  await shop('stock', 2); await shop('price', 120);
  let b = await customer();
  await open(b, P);
  await b.click('.buybar .btn:not(.alt)');
  await shop('price', 130);
  await open(b, `${BASE}/cart/`);
  const bn = await text(b, '.cart-notices');
  check('Price change while in cart: customer told ₹120 → ₹130', bn.includes('₹120 to ₹130'), bn);
  check('Cart total updated to ₹130', (await text(b, '.summary')).includes('₹130'));

  // 6. Stock drops below the cart quantity.
  await b.click('.line .stepper button[aria-label="Increase quantity"]');
  await shop('stock', 1);
  await open(b, `${BASE}/cart/`);
  const bq = await text(b, '.line .stepper span');
  check('Stock fell to 1: quantity reduced to 1 with a message', bq === '1' && (await text(b, '.cart-notices')).includes('Only 1'), `qty ${bq}`);

  // 7. Race: cart was fine when opened, item sells out, then customer clicks Checkout.
  await open(b, `${BASE}/cart/`);
  await shop('stock', 0);
  await b.click('.summary .btn');
  await sleep(4000);
  check('Sold out between opening cart and Checkout: no redirect, customer told', b.url().startsWith(BASE) && (await text(b, 'body')).includes('just sold out'), b.url());

  // 8. Normal checkout reaches Shopify with the right total.
  await shop('stock', 2); await shop('price', 120);
  let c = await customer();
  await open(c, P);
  await c.click('.buybar .btn:not(.alt)');
  await open(c, `${BASE}/cart/`);
  await Promise.all([c.waitForNavigation({ timeout: 20000 }).catch(() => {}), c.click('.summary .btn')]);
  await sleep(2000);
  check('Checkout sends the customer to Shopify', /myshopify\.com/.test(c.url()), c.url().slice(0, 90));

  // 8b. Same shopper, two tabs: each adds something; neither tab may wipe out the other's item.
  const other = JSON.parse((await import('node:fs')).readFileSync(new URL('../../web/src/data/shopify.json', import.meta.url), 'utf8'))
    .products.find((p) => p.variants.length === 1 && p.variants[0].available && p.variants[0].price && !p.handle.startsWith('zz-'));
  const ctx = await browser.createBrowserContext();
  const t1 = await ctx.newPage(); const t2 = await ctx.newPage();
  // A person uses one tab at a time; a background tab counts as hidden, so bring each to the front first.
  await t1.bringToFront(); await open(t1, P);
  await t2.bringToFront(); await open(t2, `${BASE}/products/${other.handle}/`);
  await t1.bringToFront(); await t1.click('.buybar .btn:not(.alt)');
  await sleep(500);
  await t2.bringToFront(); await t2.click('.buybar .btn:not(.alt)');
  await open(t2, `${BASE}/cart/`);
  check('Two tabs: the cart keeps items added in both', (await t2.$$('.line')).length === 2, `${(await t2.$$('.line')).length} lines`);

  // 8c. Search suggestions show the live price (the built page says ₹100, Shopify says ₹120).
  await t1.bringToFront(); await open(t1, `${BASE}/`);
  await t1.click('.topicons button[aria-label="Search"]');
  await t1.waitForSelector('.search-form input');
  await t1.type('.search-form input', 'ZZ Test');
  await sleep(1500);
  const hit = await text(t1, '.search-results');
  check('Search suggestion shows the live price ₹120', hit.includes('₹120') && !hit.includes('₹100'), hit.replace(/\n/g, ' '));

  // 9. Product deleted in Shopify while in someone's cart, and on listing pages.
  let d = await customer();
  await open(d, P);
  await d.click('.buybar .btn:not(.alt)');
  await shop('delete');
  await open(d, `${BASE}/cart/`);
  check('Deleted product: removed from cart with a message', (await text(d, 'body')).includes('no longer available'));
  await open(d, P);
  check('Deleted product page: "No longer available", no Add to cart', (await text(d, '.pdp-info')).includes('No longer available') && !(await d.$('.buybar')));
  const all = await (await customer());
  await open(all, `${BASE}/collections/all/`);
  check('Deleted product hidden from category listings', !(await text(all, 'main')).includes('ZZ Test Product'));
} finally {
  try { run('delete'); } catch {}
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exitCode = failed ? 1 : 0;
}
