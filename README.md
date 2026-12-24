# Priya Metal Mart

Online store for Priya Metal Mart, a seller of traditional iron and brass kitchenware across India.

- **Storefront:** a custom Next.js site, built as static pages and hosted on Cloudflare Pages
- **Commerce:** Shopify handles products, prices, stock, checkout, payments and orders (headless setup)
- **Live site:** https://priyametalmart.pages.dev (preview of `dev`: https://dev.priyametalmart.pages.dev)

The store owner manages everything in the Shopify admin. Prices and stock on the site are checked live
against Shopify in the browser, and the pages rebuild within minutes of a change (and at least hourly), so
their edits go live without a developer. See [docs/client-guide.md](docs/client-guide.md).

## Repository layout

```
.
├── web/                    Next.js storefront (the website)
│   ├── src/app/            Pages and routes
│   ├── src/components/     UI components
│   ├── src/lib/            Data, live price/stock logic, Storefront API and checkout
│   ├── src/content/        Fallback page text (About, FAQ, ...)
│   ├── scripts/            Build-time sync from Shopify
│   └── test/               Unit tests (node --test)
├── infra/rebuild-relay/    Cloudflare Worker: Shopify webhooks + hourly cron -> rebuild
├── scripts/e2e/            End-to-end test against the real store (creates a temporary product)
├── scripts/shopify/        Admin scripts: content setup and the Admin API helper
├── docs/                   Architecture, setup and client guides
│   └── client/             Documents sent to the client
└── .github/workflows/      Build and deploy automation
```

## Quick start

Requirements: Node.js 20 or newer.

```bash
cd web
cp .env.example .env.local      # then fill in the Storefront token
npm install
npm run dev                     # pulls data from Shopify, then serves http://localhost:3000
```

| Command (in `web/`) | What it does |
| --- | --- |
| `npm run dev` | Sync from Shopify and start the dev server |
| `npm run build` | Sync from Shopify and build the static site into `out/` |
| `npm run serve` | Serve the built `out/` folder locally |
| `npm run deploy` | Build and deploy to Cloudflare Pages (needs `wrangler login`) |
| `npm run sync` | Only refresh the data files in `src/data/` from Shopify |
| `npm test` | Unit tests: cart, checkout, live data and the Storefront client |

## Documentation

- [Glossary](GLOSSARY.md): the words used for the site's parts (built product, live catalogue, cart re-check, checkout, shop)
- [Architecture](docs/architecture.md): how the site, Shopify and hosting fit together
- [Shopify setup](docs/shopify-setup.md): store, API access, admin scripts and handover to the client
- [Deployment](docs/deployment.md): Cloudflare Pages, GitHub Actions and automatic rebuilds
- [Testing](docs/testing.md): unit tests and the end-to-end test against the real store
- [Client guide](docs/client-guide.md): how the owner runs the shop day to day
