'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useCart } from './CartProvider';
import { CartIcon, HelpIcon, HomeIcon, SearchIcon, ShopIcon } from './Icons';

// Loaded only when a visitor opens search, so its product list isn't part of every page.
// If the site was rebuilt with new code since this page opened, the old search code is gone: load the new page.
// At most once a minute, so a real outage can't cause a reload loop.
const SearchOverlay = dynamic(() => import('./SearchOverlay').catch((e) => {
  const last = Number(sessionStorage.getItem('pmm_reloaded') || 0);
  if (Date.now() - last > 60_000) {
    sessionStorage.setItem('pmm_reloaded', String(Date.now()));
    location.reload();
  }
  console.error(e);
  return { default: () => null };
}), { ssr: false });

export default function Header({ brand }) {
  const { count, toast, setToast } = useCart();
  const path = usePathname();
  const [search, setSearch] = useState(false);
  useEffect(() => setToast(null), [path, setToast]);
  const on = (t) => (t ? 'on' : '');
  return (
    <>
      <p className="announce">Cash on Delivery available across India</p>
      <header className="top">
        <div className="shell top-in">
          <Link href="/" className="logo">{brand}</Link>
          <nav className="toplinks" aria-label="Main">
            <Link href="/collections/all/">Shop</Link>
            <Link href="/collections/">Categories</Link>
            <Link href="/pages/about-us/">About</Link>
            <Link href="/pages/contact/">Contact</Link>
          </nav>
          <div className="topicons">
            <button className="ic" aria-label="Search" onClick={() => setSearch(true)}><SearchIcon /></button>
            <Link href="/cart/" className="ic topcart" aria-label={`Cart, ${count} items`}><CartIcon />{count > 0 && <b>{count}</b>}</Link>
          </div>
        </div>
      </header>
      {search && <SearchOverlay onClose={() => setSearch(false)} />}
      {toast && (
        <div className={`toast${path.startsWith('/products/') ? ' raised' : ''}`} role="status">
          <span>Added to cart</span><Link href="/cart/">View cart</Link>
        </div>
      )}
      {!path.startsWith('/products/') && (
        <nav className="tabs" aria-label="Primary">
          <Link href="/" className={on(path === '/')}><HomeIcon />Home</Link>
          <Link href="/collections/" className={on(path.startsWith('/collections'))}><ShopIcon />Shop</Link>
          <button onClick={() => setSearch(true)}><SearchIcon />Search</button>
          <Link href="/cart/" className={on(path.startsWith('/cart'))}><span className="tabcart"><CartIcon />{count > 0 && <b>{count}</b>}</span>Cart</Link>
          <Link href="/pages/contact/" className={on(path.startsWith('/pages'))}><HelpIcon />Help</Link>
        </nav>
      )}
    </>
  );
}
