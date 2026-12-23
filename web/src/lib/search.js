// Product search in the browser, over the slim list in search.json (not the whole catalogue).
import search from '@/data/search.json';
import { summarize } from '@/lib/live-core';

const products = search.map((p) => ({ ...p, ...summarize(p.variants) }));

export const searchProducts = (q) => {
  const t = q.trim().toLowerCase();
  return t ? products.filter((p) => p.title.toLowerCase().includes(t)) : [];
};
