// Checkout: the steps between the cart and Shopify's payment page. The customer is only sent to pay when Shopify
// accepted exactly the cart they saw; anything else keeps them on the cart with a message.
// `cart` is a cart from lib/cart.js, `shop` the shop from lib/storefront.js (or the in-memory shop in tests).

export const UNREACHABLE = 'Could not reach the store. Please check your connection and try again.';
export const CHANGED = 'Some items in your cart changed. Please check your cart and try again.';

// Checks the cart against live prices and stock and corrects it. Returns the messages for the customer (none means
// nothing changed). Throws when Shopify can't be reached.
export async function recheck(cart, shop) {
  const ids = cart.items().map((i) => i.variantId);
  return ids.length ? cart.reconcile(await shop.variants(ids)) : [];
}

// True when Shopify's new cart holds exactly the lines the customer saw: nothing dropped, no quantity changed,
// no warnings (for example MERCHANDISE_OUT_OF_STOCK).
function acceptedAsShown(items, result) {
  if (!result?.cart || result.userErrors?.length || result.warnings?.length) return false;
  const got = new Map(result.cart.lines.nodes.map((l) => [l.merchandise.id, l.quantity]));
  return got.size === items.length && items.every((i) => got.get(i.variantId) === i.qty);
}

// Re-checks the cart, then asks Shopify for a checkout. Never throws. Returns one of:
//   { url }              Shopify accepted the cart as shown: send the customer to pay
//   { notices }          the re-check changed the cart: show the messages, stay on the cart
//   { error, notices }   Shopify can't be reached, or changed the cart itself: show both, stay on the cart
export async function checkout(cart, shop) {
  try {
    const notices = await recheck(cart, shop);
    const items = cart.items();
    if (notices.length || !items.length) return { notices };
    const result = await shop.createCart(items);
    if (acceptedAsShown(items, result)) return { url: result.cart.checkoutUrl };
    return { error: CHANGED, notices: await recheck(cart, shop).catch(() => []) };
  } catch {
    return { error: UNREACHABLE, notices: [] };
  }
}
