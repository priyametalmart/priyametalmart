'use client';
// Live prices and stock from Shopify, overlaid on the pre-built pages.
// - The whole catalogue is fetched when the site opens, then again every 30 s while the tab is visible
//   and whenever the customer returns to the tab.
// - Product pages fetch their own variants fresh on open (useFreshVariants), because that's where
//   customers decide. The cart and checkout re-check everything again before payment.
// If Shopify can't be reached, the built data stays on screen; the cart and Shopify's checkout still
// check everything before payment.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { mergeLive } from '@/lib/live-core';
import { fetchCatalog, fetchVariants } from '@/lib/storefront';

const Ctx = createContext({ live: null, refresh: async () => {} });
const EVERY = 30_000;

export function LiveProvider({ children }) {
  const [live, setLive] = useState(null);
  const last = useRef(0);

  useEffect(() => {
    const load = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last.current < EVERY) return;
      last.current = Date.now();
      fetchCatalog().then((m) => {
        setLive(m);
        document.documentElement.dataset.live = 'ready'; // lets tests and monitoring see live data arrived
      }).catch(() => { last.current = 0; });
    };
    load();
    const timer = setInterval(load, EVERY);
    document.addEventListener('visibilitychange', load);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', load); };
  }, []);

  // Fetches specific variants now and merges them in (missing ones become null = no longer for sale).
  const refresh = useCallback(async (ids) => {
    const fresh = await fetchVariants(ids);
    setLive((prev) => {
      const next = new Map([...(prev ?? []), ...fresh]);
      next.complete = Boolean(prev?.complete);
      return next;
    });
    document.documentElement.dataset.fresh = 'ready';
  }, []);

  return <Ctx.Provider value={{ live, refresh }}>{children}</Ctx.Provider>;
}

// The live map (variant id -> live variant, null = gone), or null until it has loaded.
export const useLive = () => useContext(Ctx).live;

// The product with live prices and stock, the built product until live data arrives,
// or null when the product is no longer for sale.
export function useLiveProduct(p) {
  return mergeLive(p, useLive());
}

// Fetch this product's variants fresh when the page opens.
export function useFreshVariants(p) {
  const { refresh } = useContext(Ctx);
  const ids = p.variants.map((v) => v.id).join();
  useEffect(() => { refresh(ids.split(',')).catch(() => {}); }, [ids, refresh]);
}
