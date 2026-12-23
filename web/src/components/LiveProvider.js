'use client';
// Fetches live prices and stock for the whole catalogue once per visit (refreshed every minute) and
// overlays them on the pre-built pages. If Shopify can't be reached, the built data stays on screen;
// the cart and Shopify's checkout still check everything before payment.
import { createContext, useContext, useEffect, useState } from 'react';
import { mergeLive } from '@/lib/live-core';
import { fetchCatalog } from '@/lib/storefront';

const Ctx = createContext(null);
const KEY = 'pmm_live_v1';
const TTL = 60_000;

function cached() {
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY));
    return c && Date.now() - c.t < TTL ? new Map(c.v) : null;
  } catch { return null; }
}

export function LiveProvider({ children }) {
  const [live, setLive] = useState(null);
  useEffect(() => {
    const hit = cached();
    if (hit) { setLive(hit); return; }
    fetchCatalog().then((m) => {
      setLive(m);
      try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), v: [...m] })); } catch {}
    }).catch(() => {});
  }, []);
  return <Ctx.Provider value={live}>{children}</Ctx.Provider>;
}

// The product with live prices and stock, the built product until live data arrives,
// or null when the product is no longer for sale.
export function useLiveProduct(p) {
  return mergeLive(p, useContext(Ctx));
}
