// Product search in the browser, over the slim list in /search.json (not the whole catalogue).
// The list is a file of its own, fetched on the first search, not part of the page's code: the site is rebuilt
// whenever a product changes, and only the newest build's code files exist, so code holding the list would be
// gone for pages opened before the rebuild.
import { useEffect, useState } from 'react';
import { summarize } from '@/lib/live-core';

let list = null;
const load = () => (list ??= fetch('/search.json')
  .then((r) => { if (!r.ok) throw new Error(`search.json: ${r.status}`); return r.json(); })
  .then((ps) => ps.map((p) => ({ ...p, ...summarize(p.variants) })))
  .catch((e) => { list = null; throw e; }));

// Products whose title contains the query, or null while the list is loading. Empty query: no products.
export function useSearch(q) {
  const [products, setProducts] = useState(null);
  useEffect(() => { load().then(setProducts, () => setProducts([])); }, []);
  const t = q.trim().toLowerCase();
  if (!products) return null;
  return t ? products.filter((p) => p.title.toLowerCase().includes(t)) : [];
}
