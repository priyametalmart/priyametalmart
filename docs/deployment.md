# Deployment

The site is a static build (`web/out/`) hosted on Cloudflare Pages, in the project `priyametalmart` on the
client's Cloudflare account (priyametalmart123@gmail.com).

The project is a classic Pages project. Newer Wrangler versions try to create Workers projects instead, so it
was created once with `wrangler pages project create priyametalmart --production-branch main --force`.
Deploys to an existing project don't need `--force`.

## Manual deploy

```bash
cd web
npx wrangler login          # once
npm run deploy
```

## Automatic deploys (GitHub Actions)

`.github/workflows/deploy.yml` builds from live Shopify data and deploys. It runs:

- on every push to `main` (live site) and `dev` (preview at `dev.priyametalmart.pages.dev`)
- when the rebuild relay sends a `shopify-update` event: within seconds of a product, collection or stock change,
  and every hour (see "Instant updates" below)
- every 6 hours on GitHub's own schedule, as a second safety net
- on demand from **Actions > Deploy storefront > Run workflow**

Unit tests (`web/test`, `infra/rebuild-relay/test`) run first. If one fails, nothing is deployed.

### One-time setup

In GitHub, open **Settings > Secrets and variables > Actions** and add:

| Kind | Name | Value |
| --- | --- | --- |
| Variable | `SHOPIFY_STORE_DOMAIN` | `priya-metal-mart-suzztm6z.myshopify.com` |
| Secret | `SHOPIFY_STOREFRONT_PUBLIC_TOKEN` | Storefront public access token |
| Secret | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard > Workers & Pages > Account ID |
| Secret | `CLOUDFLARE_API_TOKEN` | Cloudflare > My Profile > API Tokens > Create token, using the "Cloudflare Pages: Edit" permission |

The Shopify values are required to build. Until both Cloudflare secrets are set, pushes only build (no deploy),
hourly runs do nothing, and each run shows a warning. The live site isn't changed.

## Instant updates (rebuild relay)

Shopify Flow's "Send HTTP request" action isn't available on the Basic plan, so instant rebuilds go through
Shopify's own store webhooks and a small Cloudflare Worker, `infra/rebuild-relay` (free plan):

```
Shopify (Save) ──webhook──► priyametalmart-rebuild.priyametalmart123.workers.dev/shopify
                              checks the Shopify signature ──► GitHub repository_dispatch ──► deploy
Cloudflare cron (hourly) ──────────────────────────────────► GitHub repository_dispatch ──► deploy
```

The Worker is deployed in the client's Cloudflare account. It needs two secrets:

| Secret | Where it comes from |
| --- | --- |
| `GITHUB_TOKEN` | GitHub fine-grained token, resource owner `priyametalmart`, only the `priyametalmart` repository, permission **Contents: Read and write** |
| `SHOPIFY_WEBHOOK_SECRET` | Shopify admin > Settings > Notifications > Webhooks: the key shown as "Your webhooks will be signed with …" |

```bash
cd infra/rebuild-relay
npx wrangler secret put GITHUB_TOKEN
npx wrangler secret put SHOPIFY_WEBHOOK_SECRET
npm run deploy          # only after changing the Worker's code
```

Shopify webhooks to create (Settings > Notifications > Webhooks > Create webhook, format JSON, latest API
version, URL `https://priyametalmart-rebuild.priyametalmart123.workers.dev/shopify`):
Product creation, Product update, Product deletion, Collection creation, Collection update, Collection deletion,
Inventory level update.

Check it: `npx wrangler tail priyametalmart-rebuild` shows `rebuild requested (...): GitHub answered 204` for each
change. Shopify deletes a webhook whose URL keeps failing, so the Worker answers Shopify at once and only
logs GitHub errors.

If the GitHub token expires or is revoked, instant and hourly rebuilds stop (the 6-hourly GitHub schedule
continues for up to 60 days without commits). The live prices and stock on the site are unaffected.

## Custom domain

When the client chooses a domain (for example `priyametalmart.in`), add it under Cloudflare Pages >
priyametalmart > Custom domains. Search engines are blocked until launch. To open the site to them, add these
GitHub Actions variables and re-run the deploy:

| Variable | Value |
| --- | --- |
| `SITE_URL` | `https://priyametalmart.in` (the real domain) |
| `SITE_INDEXABLE` | `true` |

This switches `robots.txt` to allow crawling, publishes `sitemap.xml`, and uses the domain in share links.
