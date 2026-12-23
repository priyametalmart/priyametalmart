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
// JavaScript errors on any page fail the run (see the last check).
const pageErrors = [];
const watch = (pg) => { pg.on('pageerror', (e) => pageErrors.push(`${pg.url()}: ${e.message}`)); return pg; };
const customer = async () => { const pg = watch(await (await browser.createBrowserContext()).newPage()); pagesForShots.unshift(pg); return pg; };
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
  const t1 = watch(await ctx.newPage()); const t2 = watch(await ctx.newPage());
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


  // ---- Edge and failure cases ----
  const catalogue = JSON.parse((await import('node:fs')).readFileSync(new URL('../../web/src/data/shopify.json', import.meta.url), 'utf8')).products;
  const SIZES = `${BASE}/products/zz-sizes-test-delete-me/`;
  const setCart = (pg, items) => pg.evaluate((v) => localStorage.setItem('pmm_cart_v2', v), typeof items === 'string' ? items : JSON.stringify(items));

  // E1. Sizes: sold-out size can't be picked, each size has its own price and stock rule, cart keeps the size.
  let e = await customer();
  await open(e, SIZES);
  const sizeText = await text(e, '.sizes');
  const disabled = await e.$$eval('.sizes input', (xs) => xs.map((x) => x.disabled));
  check('Sizes: three sizes, the sold-out one (10 inch) is disabled', disabled.join() === 'false,true,false' && sizeText.includes('Sold out'), sizeText.replace(/\n/g, ' '));
  check('Sizes: first in-stock size (8 inch, ₹200) picked by default, "Only 3 left"', (await text(e, '.buybar b')).includes('₹200') && (await text(e, '.pdp-info')).includes('Only 3 left'));
  for (let i = 0; i < 5; i++) await e.click('.stepper button[aria-label="Increase quantity"]').catch(() => {});
  check('Sizes: 8 inch quantity stops at its stock (3)', (await text(e, '.stepper span')) === '3', await text(e, '.stepper span'));
  await e.click('.buybar .btn:not(.alt)');
  const radios = await e.$$('.sizes input');
  await radios[2].click();
  await sleep(300);
  // The quantity is kept when the size changes (it was 3), so 7 more makes 10, past the 8 inch stock of 3.
  for (let i = 0; i < 7; i++) await e.click('.stepper button[aria-label="Increase quantity"]');
  check('Sizes: 12 inch (not stock-tracked) has no "Only N left" and goes past 3 (to 10)', !(await text(e, '.pdp-info')).includes(' left') && (await text(e, '.stepper span')) === '10',
    `qty ${await text(e, '.stepper span')}`);
  await e.click('.stepper button[aria-label="Decrease quantity"]');
  for (let i = 0; i < 9; i++) await e.click('.stepper button[aria-label="Decrease quantity"]');
  check('Quantity can\'t go below 1', (await text(e, '.stepper span')) === '1');
  await e.click('.stepper button[aria-label="Increase quantity"]');
  await e.click('.buybar .btn:not(.alt)');
  await open(e, `${BASE}/cart/`);
  const lines = await e.$$eval('.line', (ls) => ls.map((l) => l.innerText.replace(/\n/g, ' ')));
  check('Sizes: cart has 8 inch × 3 and 12 inch × 2, total ₹1,400', lines.length === 2 && lines.some((l) => l.includes('8 inch')) && lines.some((l) => l.includes('12 inch'))
    && (await text(e, '.summary')).includes('₹1,400'), `${lines.join(' || ')} :: ${await text(e, '.summary .total')}`);
  check('Header cart count shows 5', (await text(e, '.topcart b')) === '5', await text(e, '.topcart b'));
  await e.click('.line .text-btn');
  await sleep(300);
  check('Remove takes the line out and updates the total', (await e.$$('.line')).length === 1);
  await open(e, `${BASE}/search/?q=ZZ%20Sizes`);
  const card = await text(e, '.grid');
  check('Listing card for a sized product: "From ₹200" and "Choose size"', card.includes('From ₹200') && card.includes('Choose size'), card.replace(/\n/g, ' '));

  // E2. Shopify unreachable: pages still work from built data, and nobody is sent to pay.
  let off = await customer();
  await off.setRequestInterception(true);
  off.on('request', (r) => (/myshopify\.com/.test(r.url()) ? r.abort() : r.continue()));
  await off.goto(P, { waitUntil: 'load', timeout: 60000 });
  await sleep(4000);
  check('Shopify down: product page still shows a price and Add to cart', /₹\d/.test(await text(off, '.pdp-info .price')) && !!(await off.$('.buybar')));
  // No live data arrives here, so wait for the page to be ready by retrying until "Added to cart" shows.
  for (let i = 0; i < 10 && !(await off.$('.toast')); i++) { await off.click('.buybar .btn:not(.alt)'); await sleep(1000); }
  await off.goto(`${BASE}/cart/`, { waitUntil: 'load', timeout: 60000 });
  await off.waitForSelector('.summary .btn', { timeout: 30000 });
  await sleep(2000);
  await off.click('.summary .btn');
  await sleep(4000);
  check('Shopify down: Checkout shows an error and does not redirect', off.url().startsWith(BASE) && (await text(off, '.checkout-error')).includes('Could not reach the store'), await text(off, '.checkout-error'));

  // E3. Damaged saved cart: the cart page still works and starts empty.
  let g = await customer();
  await open(g, `${BASE}/`);
  await setCart(g, '{not json');
  await open(g, `${BASE}/cart/`);
  check('Damaged saved cart: cart page shows empty, no crash', (await text(g, 'h1')).includes('empty'));

  // E4. Saved cart holds an item that no longer exists (valid id) and one with a broken id.
  const ghost = { variantId: 'gid://shopify/ProductVariant/1', handle: 'gone', title: 'Ghost item', image: null, price: 10, qty: 1, limit: null, variantTitle: null };
  await setCart(g, [ghost]);
  await open(g, `${BASE}/cart/`);
  check('Cart item that no longer exists is removed with a message', (await text(g, 'body')).includes('Ghost item is no longer available'));
  const real = catalogue.find((p) => p.variants.length === 1 && p.variants[0].available && p.variants[0].price && !p.handle.startsWith('zz-'));
  const good = { variantId: real.variants[0].id, handle: real.handle, title: real.title, image: null, price: real.variants[0].price, qty: 1, limit: null, variantTitle: null };
  await setCart(g, [good, { ...ghost, variantId: 'not-a-shopify-id', title: 'Broken item' }]);
  await open(g, `${BASE}/cart/`);
  check('Cart item with a broken id is removed and checkout still works', (await text(g, 'body')).includes('Broken item is no longer available') && (await g.$$('.line')).length === 1,
    (await text(g, 'main')).slice(0, 160).replace(/\n/g, ' '));

  // E5. Double-clicking Checkout creates only one Shopify cart.
  let dbl = await customer();
  let creates = 0;
  dbl.on('request', (r) => { if ((r.postData() || '').includes('cartCreate')) creates++; });
  await open(dbl, `${BASE}/`);
  await setCart(dbl, [good]);
  await open(dbl, `${BASE}/cart/`);
  await dbl.$eval('.summary .btn', (b) => { b.click(); b.click(); b.click(); });
  await sleep(5000);
  check('Triple-click on Checkout makes one Shopify cart', creates === 1, `${creates} cartCreate requests`);

  // E6. Last unit, two shoppers. The site can't reserve stock (no Shopify shop can at add-to-cart); it must
  // stop each shopper going over stock and send both to Shopify's checkout, which gives the unit to whoever pays first.
  await shop('stock', 1);
  const [x, y] = [await customer(), await customer()];
  for (const pg of [x, y]) { await open(pg, P); await pg.click('.buybar .btn:not(.alt)'); }
  await open(x, P); await x.click('.buybar .btn:not(.alt)').catch(() => {});
  await open(x, `${BASE}/cart/`);
  check('Last unit: adding it twice still leaves 1 in the cart', (await text(x, '.line .stepper span')) === '1');
  await open(y, `${BASE}/cart/`);
  await Promise.all([x, y].map((pg) => Promise.all([pg.waitForNavigation({ timeout: 20000 }).catch(() => {}), pg.click('.summary .btn')])));
  await sleep(2000);
  check('Last unit, both click Checkout together: both reach Shopify, which decides at payment', [x, y].every((pg) => /myshopify\.com/.test(pg.url())), `${x.url().slice(0, 50)} | ${y.url().slice(0, 50)}`);
  await shop('stock', 2);

  // E7. Real sold-out product and real untracked product from the catalogue.
  const soldOut = catalogue.find((p) => p.variants.every((v) => !v.available));
  let h = await customer();
  await open(h, `${BASE}/products/${soldOut.handle}/`);
  check('Sold-out product: disabled "Sold out" button, no Add to cart', (await text(h, '.pdp-info')).includes('Sold out') && !(await h.$('.buybar')), soldOut.handle.slice(0, 40));
  await open(h, `${BASE}/products/${real.handle}/`);
  for (let i = 0; i < 9; i++) await h.click('.stepper button[aria-label="Increase quantity"]');
  check('Untracked product: no stock limit (quantity 10), no "Only N left"', (await text(h, '.stepper span')) === '10' && !(await text(h, '.pdp-info')).includes(' left'));

  // E8. Search with odd input.
  const searchFor = async (q) => {
    await open(h, `${BASE}/`);
    await h.click('.topicons button[aria-label="Search"]');
    await h.waitForSelector('.search-form input');
    await h.type('.search-form input', q);
    await sleep(800);
    return text(h, '.search-layer');
  };
  check('Search: nonsense word says nothing matches', (await searchFor('qqqzzzxx')).includes('No products match'));
  check('Search: special characters don\'t break it', (await searchFor('(*[\\')).includes('No products match'));
  check('Search: capitals still match ("KADAI")', /₹/.test(await searchFor('KADAI')));
  check('Search: Tamil text matches (மயிர்)', (await searchFor('மயிர்')).includes('Detangle'));
  await h.keyboard.press('Escape');
  await sleep(300);
  check('Search: Escape closes it', !(await h.$('.search-layer')));

  // E9. Phone-size screenshots for a visual check (saved next to this script, git-ignored).
  const phone = await customer();
  await phone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
  for (const [name, url] of [['home', `${BASE}/`], ['product', SIZES], ['category', `${BASE}/collections/iron-tawa/`], ['cart', `${BASE}/cart/`]]) {
    await open(phone, url);
    if (name === 'product') await phone.click('.buybar .btn:not(.alt)');
    await phone.screenshot({ path: new URL(`./shot-${name}.png`, import.meta.url).pathname, fullPage: name !== 'home' });
  }
  const overflow = await phone.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check('Phone: cart page does not scroll sideways', !overflow);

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
  check('No JavaScript errors on any page', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
} finally {
  try { run('delete'); } catch {}
  await browser.close();
  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exitCode = failed ? 1 : 0;
}
