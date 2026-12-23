'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { money } from '@/lib/live-core';
import { useCart } from './CartProvider';
import { useFreshVariants, useLiveProduct } from './LiveProvider';

export default function AddToCart({ p: built }) {
  const { add } = useCart();
  const router = useRouter();
  useFreshVariants(built);
  const p = useLiveProduct(built);
  const [qty, setQty] = useState(1);
  const [picked, setPicked] = useState(null);
  if (!p) return <button className="btn" disabled>No longer available</button>;

  // Keep the customer's choice while it exists; otherwise default to the first variant in stock.
  const variant = p.variants.find((v) => v.id === picked) ?? p.variants.find((v) => v.available) ?? p.variants[0];
  const max = variant.limit ?? Infinity;
  const n = Math.min(qty, max);
  const chooser = p.variants.length > 1;

  return (
    <>
      {chooser && (
        <fieldset className="sizes">
          <legend>{p.options.map((o) => o.name).join(' / ') || 'Size'}</legend>
          {p.variants.map((v) => (
            <label key={v.id} className={v.available ? '' : 'out'}>
              <input type="radio" name="variant" value={v.id} checked={v.id === variant.id} disabled={!v.available} onChange={() => setPicked(v.id)} />
              <span>{v.title}<small>{v.available ? money(v.price) : 'Sold out'}</small></span>
            </label>
          ))}
        </fieldset>
      )}
      {!variant.available ? <button className="btn" disabled>Sold out</button> : (
        <>
          <div className="stepper" role="group" aria-label="Quantity">
            <button aria-label="Decrease quantity" onClick={() => setQty(Math.max(1, n - 1))}>−</button><span>{n}</span>
            <button aria-label="Increase quantity" disabled={n >= max} onClick={() => setQty(Math.min(max, n + 1))}>+</button>
          </div>
          {variant.limit !== null && variant.limit <= 5 && <p className="stock-note">Only {variant.limit} left</p>}
          <div className="buybar">
            <div className="buybar-in">
              <b>{money(variant.price * n)}</b>
              <button className="btn" onClick={() => add(p, n, true, variant)}>Add to cart</button>
              <button className="btn alt" onClick={() => { add(p, n, false, variant); router.push('/cart/'); }}>Buy now</button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
