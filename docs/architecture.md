# Architecture

```
 Shopify admin ──(owner clicks Save)──► Shopify store ─────────────────────────────┐
        │                                   │                                      │
        │ webhook (product / collection /   │ Storefront API (public token,        │
        │ stock change), signed by Shopify  │ read-only)                           │
        ▼                                   ▼                                      │
 Rebuild relay (Cloudflare Worker) ──► GitHub Actions: test ─► sync ─► next build  │
   + hourly cron (never expires)        │                                          │
                                        ▼                                          │
                       Cloudflare Pages: priyametalmart.pages.dev (static pages)   │
                                        │                                          │
 Visitor ─► static page ─► live prices + stock fetched in the browser ◄────────────┤
         ─► cart (browser storage) ─► re-checked live ─► cartCreate ─► Shopify checkout ─► order
```

Three layers, each with one job:

| Layer | Job | How fresh |
| --- | --- | --- |
| Static pages (Cloudflare Pages) | Fast pages, search engines, everything that rarely changes: titles, photos, descriptions, menu, banners | Rebuilt about 2–3 minutes after a product or collection change (webhook), and at least hourly |
| Live layer (browser → Storefront API) | Prices, MRP, stock and "sold out" on every page; quantity limits; cart re-check before checkout | Seconds (Shopify's public API lags the admin by about 8–13 seconds) |
| Shopify checkout | Final price, stock reservation, payment, order | Always exact: Shopify is the source of truth |

## Data flow

1. **Build.** `web/scripts/sync-shopify.mjs` reads everything the site shows from the Storefront API: products,
   variants, images, collections, policies, pages, the best-selling order, and two metaobject types
   (`site_settings` for contact details, `home_banner` for the hero and promo cards). It writes
   `web/src/data/shopify.json` (generated, git-ignored). `web/src/lib/data.js` shapes it for the pages, and every
   page is pre-rendered to static HTML. Browser code never imports `data.js`: it would ship the whole catalogue
   to every visitor (a test in `web/test` enforces this). The browser gets the public Storefront access from
   `web/src/data/storefront.json`, the search list from `/search.json` (fetched on the first search), and everything else as props from the
   server pages. Shopify data is never bundled into browser code: only the newest build's code files exist, so
   pages opened before a rebuild would ask for files that are gone.
2. **Live layer.** `web/src/components/LiveProvider.js` fetches live prices and stock for the whole catalogue when
   the site opens, then every 30 seconds while the tab is visible and whenever the visitor returns to the tab.
   Product pages also fetch their own variants fresh on open. Components ask the live catalogue
   (`liveCatalogue` in `web/src/lib/live-core.js`) for a product or a list as the customer should see it now;
   it hides which variants are unknown, gone or not fetched yet. Collection counts and price sorting use it too.
3. **Cart.** The cart lives in the visitor's browser (`localStorage`). When the cart opens, and again when the
   visitor clicks Checkout, every line is checked against Shopify (`recheck` in `web/src/lib/checkout.js`, which
   applies `reconcile` from the cart module `web/src/lib/cart.js`):
   - deleted or unpublished item: removed, and the visitor is told
   - sold out: removed, and the visitor is told
   - price changed: updated, and the visitor sees old and new price
   - fewer in stock than in the cart: quantity reduced to what's left, and the visitor is told

   If anything changed, the visitor stays on the cart to review it. Nothing is silently changed.
4. **Checkout.** `checkout` in `web/src/lib/checkout.js` re-checks the cart, calls `cartCreate` and only redirects when Shopify
   accepted every line exactly as shown. If Shopify drops or changes a line (its `warnings`, for example
   `MERCHANDISE_OUT_OF_STOCK`), the visitor stays on the cart and it is re-checked.

## Consistency: what happens when two people want the last one

Shopify does not hold stock when something is added to a cart, on any storefront. It reserves stock when the
buyer starts paying, as a short hold, and deducts it permanently when payment succeeds. So, with **Track quantity**
on and **Sell when out of stock** off:

| Situation | Result |
| --- | --- |
| A buys the last unit; B has it in their cart | B's cart removes it with a message as soon as B opens the cart or clicks Checkout |
| A and B click Checkout at nearly the same moment | Both reach Shopify's checkout. Whoever starts paying first gets the hold; the other is told it's out of stock at checkout and is not charged |
| Price changed in the admin after the page was built | The page shows the live price within seconds; the cart updates it and tells the buyer; Shopify charges the current price |
| Product deleted or set to Draft | It disappears from listings, its page says "No longer available", and carts drop it with a message |
| Shopify's public API not reachable | The built page stays on screen; checkout still can't proceed with wrong data, because Shopify checks everything again |

Products with **Track quantity** off are treated as always in stock (Shopify sells them without limit). For real
stock protection the shop owner must turn on Track quantity and enter counts (see the client guide).

These cases are covered by the end-to-end test run described in [testing.md](testing.md).

## Rebuild triggers

- **Shopify webhooks → rebuild relay → GitHub.** `infra/rebuild-relay` is a Cloudflare Worker. It checks each
  webhook's HMAC signature with the store's webhook key and sends a `repository_dispatch` (`shopify-update`) to
  GitHub. It also has an hourly cron, which covers changes Shopify has no webhook for (banners, contact details,
  policies). Cloudflare cron triggers don't expire.
- **GitHub schedule** every 6 hours as a second safety net. GitHub stops scheduled workflows in public
  repositories after 60 days without commits, which is why the relay's cron is the main hourly trigger.
- **Pushes:** `main` deploys the live site, `dev` deploys the preview at `dev.priyametalmart.pages.dev`.
- One deploy runs at a time per branch. A running deploy always finishes, and GitHub keeps only the newest
  waiting run, so a burst of edits ends in one deploy of the latest data.
- Unit tests run before every build. A failing test stops the deploy, and the live site keeps its last good version.

## Where things are edited

| Content | Edited in |
| --- | --- |
| Products, prices, MRP, sizes, stock, photos, descriptions | Shopify admin > Products |
| Categories and Best sellers | Shopify admin > Products > Collections |
| Popular products (home page) | Automatic: Shopify's real best-selling order |
| Hero and promo cards | Shopify admin > Content > Metaobjects > Home banner |
| Phone, WhatsApp, email, address, return period | Shopify admin > Content > Metaobjects > Site settings |
| Refund, privacy, shipping and terms policies | Shopify admin > Settings > Policies |
| About, FAQ and other pages | Shopify pages with the same handle replace the built-in text in `web/src/content/pages.json` |
| Layout, design, new kinds of sections | Code in `web/` |

## Conventions

- Product and collection URLs use the Shopify handle: `/products/<handle>/`, `/collections/<handle>/`.
- The category menu follows `MENU_ORDER` in `web/src/lib/data.js`. New collections appear after it, A to Z.
- Only the **public** Storefront token is used by the site. No admin credentials are stored in this repository.
- `data-live="ready"`, `data-fresh="ready"` and `data-cart="checked"` on `<html>` mark when live data, a product
  page's fresh check and the cart check have loaded. The end-to-end tests wait on them.

## Modules (web/src/lib)

| Module | Interface | Tested with |
| --- | --- | --- |
| `cart.js` | `createCart(storage)`: `items`, `add`, `setQty`, `remove`, `reconcile`, `subscribe` | an in-memory storage shared by two "tabs" |
| `checkout.js` | `recheck(cart, shop)`, `checkout(cart, shop)` returning `{ url }`, `{ notices }` or `{ error, notices }` | an in-memory shop (`web/test/fakes.mjs`) |
| `live-core.js` | prices (`summarize`, `defaultVariant`), live snapshots, `liveCatalogue(snapshot)` | plain data |
| `storefront-client.js` | `storefrontClient(access)` (query, paginate) and `storefrontShop(client)` (variants, catalogue, createCart), used by the build and the browser | a fake `fetch` |
| `storefront.js` | `shop`: the browser's shop with the public token | the end-to-end test |

The shop interface (`variants`, `catalogue`, `createCart`) is the seam between the site and Shopify: the
Storefront API in the browser, the in-memory shop in unit tests. React components only render; the rules live
in these modules.
