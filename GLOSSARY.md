# Glossary

The words this project uses for its parts. Code, docs and reviews use them the same way.

| Term | Means | In code |
| --- | --- | --- |
| **Built product** | A product as the static build saw it in Shopify: title, photos, sizes, prices at build time. | `web/src/lib/data.js`, `search.json` |
| **Live variant** | One size's price, MRP, availability and stock limit as Shopify reports it now. `limit` is null when Shopify isn't counting stock. | `toLiveVariant` in `live-core.js` |
| **Live snapshot** | The live variants the browser holds. A variant can be known, gone (Shopify says it doesn't exist) or unknown (not fetched yet). A snapshot is *complete* when it holds the whole catalogue, so unknown means gone. | `liveSnapshot`, `withFresh` |
| **Live catalogue** | Answers "what should the customer see now" for one built product or a list: live prices and stock, minus products no longer for sale. Hides the snapshot's three states. | `liveCatalogue` in `live-core.js` |
| **Live layer** | The browser fetching live data and overlaying it on the built pages. | `LiveProvider.js` |
| **Default variant** | The size "Add to cart" adds without a choice and the size picker starts on: the cheapest in stock. Its price is the one the product shows. | `defaultVariant` |
| **Cart** | The customer's lines, kept in the browser and shared by all open tabs. Its rules: stock caps, one line per variant, never overwrite another tab's change. | `web/src/lib/cart.js` |
| **Cart re-check** | Correcting the cart from live data: removing gone or sold-out items, updating prices, lowering quantities, each with a message for the customer. | `recheck` in `checkout.js`, `cart.reconcile` |
| **Checkout** | The path from the cart to Shopify's payment page. The customer is only sent to pay when Shopify accepted exactly the cart they saw. | `checkout` in `web/src/lib/checkout.js` |
| **Shop** | The site's view of Shopify: `variants`, `catalogue`, `createCart`. The seam between the site and Shopify: the Storefront API in the browser, an in-memory shop in tests. | `storefrontShop`, `web/test/fakes.mjs` |
| **Storefront client** | The one way the build and the browser talk to Shopify's Storefront API. | `web/src/lib/storefront-client.js` |
| **Rebuild relay** | The Cloudflare Worker that turns Shopify webhooks (and an hourly timer) into a site rebuild. | `infra/rebuild-relay` |
