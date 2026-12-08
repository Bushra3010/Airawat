"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Heart, Menu, MapPin, Phone, ShoppingBag, Truck, User, X } from "lucide-react";
import SearchBox, { resetSearch } from "@/components/SearchBox";
import MegaMenu, { groupByRoom, subHref } from "@/components/MegaMenu";
import { img, type Category } from "@/lib/catalog";
import { useStore } from "@/lib/store";
import { displayName, useAuth } from "@/lib/auth";
import { BUSINESS } from "@/lib/business";

export function Logo({ className = "", onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <Link
      href="/"
      onClick={() => {
        resetSearch();
        if (window.location.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
      }}
      className={`flex items-center gap-2 ${className}`}
      aria-label="Airawat Handicraft home"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/logo-mark.png" alt="" width={159} height={193} className="h-10 w-auto md:h-11" />
      <span className={`flex flex-col font-[Arial,Helvetica,sans-serif] text-[15px] font-bold uppercase leading-[1.05] tracking-wide md:text-[17px] ${onDark ? "text-white" : "text-brand"}`}>
        <span>Airawat</span>
        <span>Handicraft</span>
      </span>
    </Link>
  );
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sale px-1 text-[10px] font-semibold text-white">
      {n}
    </span>
  );
}

export default function Header({ categories }: { categories: Category[] }) {
  const { cartCount, wishlist } = useStore();
  const { ready: authReady, user } = useAuth();
  const accountLabel = authReady && user ? displayName(user) : "Sign in";
  const [open, setOpen] = useState(false);
  const closeMenu = useCallback(() => setOpen(false), []);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <div className="hidden bg-accent text-on-accent md:block">
        <div className="wrap flex h-9 items-center justify-between text-xs">
          <p className="flex items-center gap-2"><Truck size={14} /> Since {BUSINESS.since} · Wood-carved furniture from Baner, Pune</p>
          <div className="flex items-center gap-5">
            <a href={BUSINESS.phoneHref} className="flex items-center gap-1.5 hover:underline"><Phone size={13} /> {BUSINESS.phone}</a>
            <Link href="/stores" className="flex items-center gap-1.5 hover:underline"><MapPin size={13} /> Visit our showroom</Link>
            <Link href="/franchise" className="font-semibold text-[#e9d3a6] hover:underline">Become a franchise</Link>
            <Link href="/track" className="hover:underline">Track order</Link>
          </div>
        </div>
      </div>

      <div className="wrap flex h-16 items-center gap-4 md:h-[72px] md:gap-8">
        <button className="-ml-2 p-2 md:hidden" aria-label="Open menu" onClick={() => setOpen(true)}>
          <Menu size={22} />
        </button>
        <Logo />
        <div className="hidden flex-1 md:block md:max-w-xl"><SearchBox /></div>
        <nav aria-label="Account" className="ml-auto flex items-center gap-1 md:gap-3">
          <Link href={user ? "/account" : "/login"} className="hidden max-w-24 flex-col items-center px-2 text-[11px] text-muted hover:text-ink sm:flex">
            <User size={20} className="text-ink" /> <span className="w-full truncate text-center">{accountLabel}</span>
          </Link>
          <Link href="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`} className="flex flex-col items-center px-2 text-[11px] text-muted hover:text-ink">
            <span className="relative"><Heart size={20} className="text-ink" /><Badge n={wishlist.length} /></span>
            <span className="hidden sm:block">Wishlist</span>
          </Link>
          <Link href="/cart" aria-label={`Cart, ${cartCount} items`} className="flex flex-col items-center px-2 text-[11px] text-muted hover:text-ink">
            <span className="relative"><ShoppingBag size={20} className="text-ink" /><Badge n={cartCount} /></span>
            <span className="hidden sm:block">Cart</span>
          </Link>
        </nav>
      </div>

      <div className="wrap pb-3 md:hidden"><SearchBox /></div>

      <MegaMenu categories={categories} />

      {open && <MobileMenu categories={categories} signedIn={!!user} onClose={closeMenu} />}
    </header>
  );
}

// Rendered into <body>: the header's backdrop-blur makes it the containing block for
// position:fixed children, which squeezed the drawer into the header's height.
function MobileMenu({ categories, signedIn, onClose }: { categories: Category[]; signedIn: boolean; onClose: () => void }) {
  const pathname = usePathname();
  const first = useRef(pathname);

  useEffect(() => {
    if (pathname !== first.current) onClose();
  }, [pathname, onClose]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <button className="absolute inset-0 bg-black/40" aria-label="Close menu" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[82%] max-w-sm flex-col overflow-y-auto bg-surface p-5 shadow-pop">
        <div className="mb-4 flex items-center justify-between">
          <Logo />
          <button onClick={onClose} aria-label="Close menu" autoFocus className="p-2"><X size={22} /></button>
        </div>
        <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted">Shop by room</p>
        <ul className="divide-y divide-border">
          {groupByRoom(categories).map((g) => (
            <li key={g.room}>
              <details className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-medium">
                  {g.label}<span aria-hidden="true" className="text-lg text-muted transition group-open:rotate-45">+</span>
                </summary>
                <ul className="mb-3 space-y-3 pl-1">
                  {g.cats.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/c/${c.slug}`} onClick={onClose} className="flex items-center gap-3 font-medium">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={img(c.image, 96)} alt="" className="h-9 w-9 rounded-full object-cover" />
                        {c.name}
                      </Link>
                      {c.subs.length > 0 && (
                        <ul className="mt-1.5 flex flex-wrap gap-1.5 pl-12">
                          {c.subs.map((sub) => (
                            <li key={sub}><Link href={subHref(c, sub)} onClick={onClose} className="inline-block rounded-full border border-border px-2.5 py-1 text-xs text-muted">{sub}</Link></li>
                          ))}
                        </ul>
                      )}
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
          <li><Link href="/new-arrivals" onClick={onClose} className="block py-3 font-medium text-accent">New Arrivals</Link></li>
          <li><Link href="/sale" onClick={onClose} className="block py-3 font-medium text-sale">Festive Sale</Link></li>
          <li><Link href="/franchise" onClick={onClose} className="block py-3 font-medium text-brass">Become a franchise</Link></li>
        </ul>
        <ul className="mt-4 space-y-1 border-t border-border pt-4 text-sm">
          <li><Link href={signedIn ? "/account" : "/login"} onClick={onClose} className="flex items-center gap-3 py-2"><User size={18} className="text-brass" />{signedIn ? "Your account" : "Sign in"}</Link></li>
          <li><Link href="/stores" onClick={onClose} className="flex items-center gap-3 py-2"><MapPin size={18} className="text-brass" />Visit our showroom</Link></li>
          <li><a href={BUSINESS.phoneHref} className="flex items-center gap-3 py-2"><Phone size={18} className="text-brass" />{BUSINESS.phone}</a></li>
        </ul>
      </div>
    </div>,
    document.body,
  );
}
