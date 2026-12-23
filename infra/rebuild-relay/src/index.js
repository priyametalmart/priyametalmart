// Rebuild relay: tells GitHub Actions to rebuild the storefront.
//
// - POST /shopify: Shopify webhooks (product, collection and inventory changes). The request is checked
//   against the store's webhook signature, so only Shopify can trigger a rebuild.
// - Every hour (cron in wrangler.toml): a safety-net rebuild, so changes Shopify has no webhook for
//   (banners, contact details, policies) still go live. Cloudflare cron never expires, unlike
//   GitHub's scheduled workflows, which stop after 60 days without repository activity.
//
// Secrets (wrangler secret put): SHOPIFY_WEBHOOK_SECRET, GITHUB_TOKEN. Variable: GITHUB_REPO.

const enc = new TextEncoder();

export async function verifyShopify(body, header, secret) {
  if (!header || !secret) return false;
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(body)));
  let given;
  try { given = Uint8Array.from(atob(header), (c) => c.charCodeAt(0)); } catch { return false; }
  if (given.length !== mac.length) return false;
  let diff = 0;
  for (let i = 0; i < mac.length; i++) diff |= mac[i] ^ given[i];
  return diff === 0;
}

export async function triggerRebuild(env, reason) {
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPO) {
    console.log(`rebuild skipped (${reason}): GITHUB_TOKEN or GITHUB_REPO not set`);
    return false;
  }
  const res = await fetch(`https://api.github.com/repos/${env.GITHUB_REPO}/dispatches`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'priyametalmart-rebuild-relay',
      'X-GitHub-Api-Version': '2022-11-28',
    },
    body: JSON.stringify({ event_type: 'shopify-update', client_payload: { reason } }),
  });
  console.log(`rebuild requested (${reason}): GitHub answered ${res.status}`);
  return res.status === 204;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/') return new Response('ok');
    if (request.method !== 'POST' || url.pathname !== '/shopify') return new Response('Not found', { status: 404 });

    const body = await request.text();
    if (!(await verifyShopify(body, request.headers.get('X-Shopify-Hmac-Sha256'), env.SHOPIFY_WEBHOOK_SECRET))) {
      return new Response('Invalid signature', { status: 401 });
    }
    // Answer Shopify at once: it deletes webhooks whose endpoint keeps failing or timing out.
    ctx.waitUntil(triggerRebuild(env, request.headers.get('X-Shopify-Topic') ?? 'shopify webhook'));
    return new Response('ok');
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(triggerRebuild(env, 'hourly'));
  },
};
