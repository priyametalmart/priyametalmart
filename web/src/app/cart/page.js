'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { money } from '@/lib/live-core';
import { createCheckout, fetchVariants } from '@/lib/storefront';

export default function Cart() {
  const { items, setQty, remove, reconcile, total } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [notices, setNotices] = useState([]);

  // Checks the cart against live Shopify prices and stock. Returns true if nothing had to change.
  const verify = async (list) => {
    const found = reconcile(await fetchVariants(list.map((i) => i.variantId)));
    if (found.length) setNotices(found);
    document.documentElement.dataset.cart = 'checked'; // lets tests and monitoring see the check ran
    return !found.length;
  };

  // Check once when the cart opens, as soon as the saved cart has loaded. Runs only when the set of items
  // changes; `verify` applies its result to the latest cart, so it needs no other dependency.
  const ids = items.map((i) => i.variantId).join();
  const checked = useRef(false);
  useEffect(() => {
    if (checked.current || !ids) return;
    checked.current = true;
    verify(items).catch(() => {});
  }, [ids]); // eslint-disable-line react-hooks/exhaustive-deps

  // A ref, not state: repeat clicks arrive before React re-renders the button as disabled.
  const going = useRef(false);
  const checkout = async () => {
    if (going.current) return;
    going.current = true;
    setBusy(true);
    setError(null);
    setNotices([]);
    try {
      // Re-check right before paying, so the customer sees any change before Shopify's checkout.
      if (!(await verify(items))) { going.current = false; setBusy(false); return; }
      window.location.href = await createCheckout(items);
    } catch (e) {
      if (e.changed) await verify(items).catch(() => {});
      setError(e.message);
      going.current = false;
      setBusy(false);
    }
  };

  if (!items.length) {
    return (
      <div className="shell page empty">
        {notices.length > 0 && <ul className="cart-notices" role="status">{notices.map((n) => <li key={n}>{n}</li>)}</ul>}
        <h1>Your cart is empty</h1><p>Add products from the shop to see them here.</p>
        <Link className="btn" href="/collections/all/">Shop all products</Link>
      </div>
    );
  }
  return (
    <div className="shell page cartpage">
      <div>
        <h1>Your cart</h1>
        {notices.length > 0 && <ul className="cart-notices" role="status">{notices.map((n) => <li key={n}>{n}</li>)}</ul>}
        {items.map((i) => (
          <div className="line" key={i.variantId}>
            <Link href={`/products/${i.handle}/`} className="tile thumb"><img src={i.image} alt="" /></Link>
            <div>
              <Link href={`/products/${i.handle}/`}>{i.title}</Link>
              {i.variantTitle && <p>{i.variantTitle}</p>}
              <p><b>{money(i.price)}</b></p>
              <div className="line-actions">
                <div className="stepper small" role="group" aria-label="Quantity">
                  <button aria-label="Decrease quantity" onClick={() => setQty(i.variantId, i.qty - 1)}>−</button><span>{i.qty}</span>
                  <button aria-label="Increase quantity" disabled={i.limit && i.qty >= i.limit} onClick={() => setQty(i.variantId, i.qty + 1)}>+</button>
                </div>
                <button className="text-btn" onClick={() => remove(i.variantId)}>Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <aside className="summary">
        <p className="total"><span>Total</span><b>{money(total)}</b></p>
        <p className="note">Tax included. Shipping calculated at checkout.</p>
        <button className="btn" onClick={checkout} disabled={busy}>{busy ? 'Checking your cart…' : 'Checkout'}</button>
        {error && <p className="checkout-error" role="alert">{error}</p>}
      </aside>
    </div>
  );
}
