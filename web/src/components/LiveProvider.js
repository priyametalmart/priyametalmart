'use client';
// Live prices and stock from Shopify, overlaid on the pre-built pages.
// - The whole catalogue is fetched when the site opens, then again every 30 s while the tab is visible
//   and whenever the customer returns to the tab.
// - Product pages fetch their own variants fresh on open (useFreshVariants), because that's where
//   customers decide. The cart and checkout re-check everything again before payment.
// If Shopify can't be reached, the built data stays on screen; the cart and Shopify's checkout still
// check everything before payment.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { liveCatalogue, liveSnapshot, withFresh } from '@/lib/live-core';
import { shop } from '@/lib/storefront';

const Ctx = createContext({ catalogue: liveCatalogue(null), refresh: async () => {} });
const EVERY = 30_000;

export function LiveProvider({ children }) {
  const [snapshot, setSnapshot] = useState(null);
  const last = useRef(0);

  useEffect(() => {
    const load = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last.current < EVERY) return;
      last.current = Date.now();
      shop.catalogue().then((m) => {
        setSnapshot(liveSnapshot(m, true));
        document.documentElement.dataset.live = 'ready'; // lets tests and monitoring see live data arrived
      }).catch(() => { last.current = 0; });
    };
    load();
    const timer = setInterval(load, EVERY);
    document.addEventListener('visibilitychange', load);
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', load); };
  }, []);

  // Fetches specific variants now and merges them in (missing ones become no longer for sale).
  const refresh = useCallback(async (ids) => {
    const fresh = await shop.variants(ids);
    setSnapshot((prev) => withFresh(prev, fresh));
    document.documentElement.dataset.fresh = 'ready';
  }, []);

  const catalogue = useMemo(() => liveCatalogue(snapshot), [snapshot]);
  return <Ctx.Provider value={{ catalogue, refresh }}>{children}</Ctx.Provider>;
}

// The product with live prices and stock, the built product until live data arrives,
// or null when the product is no longer for sale.
export const useLiveProduct = (p) => useContext(Ctx).catalogue.product(p);

// The products with live prices and stock, minus those no longer for sale, in the same order.
export function useLiveProducts(list) {
  const { catalogue } = useContext(Ctx);
  return useMemo(() => catalogue.products(list), [catalogue, list]);
}

// Fetch this product's variants fresh when the page opens.
export function useFreshVariants(p) {
  const { refresh } = useContext(Ctx);
  const ids = p.variants.map((v) => v.id).join();
  useEffect(() => { refresh(ids.split(',')).catch(() => {}); }, [ids, refresh]);
}
