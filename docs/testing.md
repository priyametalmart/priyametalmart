# Testing

## Unit tests (run before every deploy)

They test the modules through their interfaces, with in-memory stand-ins for Shopify and the browser's storage
(`web/test/fakes.mjs`): the checkout path (price change, last unit, deleted product, Shopify down), the cart (stock
caps, default size, two tabs), the live catalogue, and the Storefront client (paging, malformed ids, errors). A
guard also checks that browser code never imports the full catalogue.

```bash
cd web && npm test                      # 33 tests in milliseconds (web/test)
cd infra/rebuild-relay && npm test      # webhook signature checks and rebuild trigger
```

GitHub Actions runs both before building. A failing test stops the deploy, and the live site keeps its last good
version.

## End-to-end test (real store, real browser)

`scripts/e2e` drives a headless Chrome against the dev preview while it changes a temporary product in Shopify
through the Admin API. It needs `shopify store auth` with product, inventory and publication scopes
(see [shopify-setup.md](shopify-setup.md)) and a Chrome or Chromium (`CHROME_PATH`, default `/usr/bin/chromium`).

```bash
cd scripts/e2e
npm install
npm run create                          # creates "ZZ Test Product (delete me)": ₹100, MRP ₹150, 2 in stock
gh workflow run deploy.yml --ref dev    # rebuild the preview so the product has a page (about 2–3 minutes)
npm test                                # runs the scenarios, then deletes the product
                                        # E2E_BASE=https://<id>.priyametalmart.pages.dev tests one exact deployment
npm run cleanup                         # only if a run was interrupted before it could delete the product
```

The test waits until Shopify's public API shows each change three reads in a row (about 8–15 seconds; one read
can come from a cache that hasn't caught up) before checking the site, and
waits for the site's `data-live`, `data-fresh` and `data-cart` markers before reading a page.

### Scenarios (last run 24 Dec 2026: 43 of 43 checks passed on the live site, and on dev after the module refactor)

| # | Scenario | Expected |
| --- | --- | --- |
| 1 | Price changed in Shopify after the page was built | Page shows the live price, MRP and % off |
| 2 | Stock is 2 | "Only 2 left", quantity can't go above 2 |
| 3 | Add 2 to cart | Cart total correct, no warnings |
| 4 | Item sells out while it waits in a cart | Cart removes it and tells the customer |
| 5 | Price rises while in a cart | Cart shows old and new price and the new total |
| 6 | Stock drops below the cart quantity | Quantity reduced to what's left, with a message |
| 7 | Sells out between opening the cart and clicking Checkout | No redirect; the customer is told |
| 8 | Normal checkout | Customer is sent to Shopify's checkout |
| 8b | Same shopper adds items in two tabs | The cart keeps both |
| 8c | Search after a price change | Suggestions show the live price |
| 9 | Product deleted in Shopify | Removed from carts with a message, its page says "No longer available", hidden from listings |

Edge and failure cases (a second temporary product has three sizes: 8 inch with 3 in stock, 10 inch sold out,
12 inch not stock-tracked):

| # | Case | Expected |
| --- | --- | --- |
| E1 | Sizes | Sold-out size disabled, first in-stock size picked, each size's own stock limit, cart keeps sizes and total, remove works, listing shows "From" and "Choose size" |
| E2 | Shopify unreachable | Pages still show built prices; Checkout shows "Could not reach the store" and doesn't redirect |
| E3 | Damaged saved cart | Cart page shows empty, no crash |
| E4 | Saved cart has a deleted item, or a broken id | Item removed with a message; the rest can still check out |
| E5 | Triple-click on Checkout | One Shopify cart |
| E6 | Last unit, two shoppers | Neither can put more than 1 in the cart; both reach Shopify's checkout, which gives it to whoever pays first |
| E7 | Real sold-out and untracked products | "Sold out" with no Add to cart; no limit and no "Only N left" |
| E8 | Search with nonsense, symbols, capitals, Tamil; Escape | Sensible results, no errors, closes |
| E9 | Phone size (390 px) | Screenshots saved as `scripts/e2e/shot-*.png`; no sideways scrolling |
| – | Whole run | No JavaScript errors on any page |

### Not covered automatically

- **Paying.** Payment happens on Shopify's checkout, which is password-protected until the client picks a plan.
  A practice order in Razorpay's test mode is done by hand when the client sets up payments.
- **Search on a page opened before a rebuild.** Checked by hand on the live site, 24 Dec 2026: the search list is
  a separate file (`/search.json`), so code file names don't change when products do.
- **Two people paying for the last unit at the same instant.** This is decided inside Shopify's checkout
  (stock is reserved when payment starts). The site's part, re-checking before redirecting, is scenario 7.
