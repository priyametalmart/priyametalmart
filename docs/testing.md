# Testing

## Unit tests (run before every deploy)

They cover price summaries, live merges, cart corrections, the checkout acceptance rule, and a guard that browser
code never imports the full catalogue.

```bash
cd web && npm test                      # prices, stock limits, cart checks (web/test)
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

### Scenarios (last run 23 Dec 2026: 17 of 17 passed)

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

### Not covered automatically

- **Paying.** Payment happens on Shopify's checkout, which is password-protected until the client picks a plan.
  A test order with Shopify's Bogus Gateway is done by hand (see the handoff guide).
- **Two people paying for the last unit at the same instant.** This is decided inside Shopify's checkout
  (stock is reserved when payment starts). The site's part, re-checking before redirecting, is scenario 7.
