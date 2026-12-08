"use client";

import Link from "@/components/AppLink";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { img } from "@/lib/catalog";

export type HeroPick = { slug: string; name: string; image: string };

// Category banner: a deck of product photos on white cards, like prints on a table.
// Photos come in every ratio, so each sits whole inside a square card instead of being cropped.
// The deck shuffles on its own, fans out on hover, and each card opens its product.
const STACK = [
  { x: 0, y: 0, r: 0 },
  { x: 22, y: -14, r: 6 },
  { x: -20, y: -22, r: -7 },
  { x: 34, y: -30, r: 11 },
  { x: -32, y: -36, r: -12 },
];

export default function CategoryHero({ name, blurb, count, picks }: { name: string; blurb: string; count: number; picks: HeroPick[] }) {
  const n = picks.length;
  const [front, setFront] = useState(0);
  const [fanned, setFanned] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const step = useCallback((d: number) => setFront((f) => (f + d + n) % n), [n]);

  useEffect(() => {
    if (n < 2 || fanned || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => step(1), 3800);
    return () => clearInterval(t);
  }, [n, fanned, paused, step]);

  const current = picks[front];

  return (
    <section className="relative isolate mb-8 overflow-hidden rounded-lg bg-accent text-on-accent">
      {/* soft light and a brass ring behind the deck */}
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-white/[0.06] blur-2xl" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[8%] top-1/2 hidden h-80 w-80 -translate-y-1/2 rounded-full border border-[#e9d3a6]/25 md:block" />

      <div className="relative grid items-center gap-6 px-6 py-8 md:grid-cols-[1fr_1.15fr] md:px-12 md:py-10">
        <div className="order-2 md:order-1">
          <h1 className="font-display text-4xl md:text-5xl">{name}</h1>
          <p className="mt-3 max-w-md text-sm text-white/85">{blurb}</p>
          <p className="mt-4 text-xs uppercase tracking-wider text-[#e9d3a6]">{count} designs</p>

          {n > 0 && (
            <div className="mt-6 flex items-center gap-3">
              <button onClick={() => { setPaused(true); step(-1); }} aria-label="Previous design" className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:bg-white/10">
                <ArrowLeft size={18} />
              </button>
              <button onClick={() => { setPaused(true); step(1); }} aria-label="Next design" className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:bg-white/10">
                <ArrowRight size={18} />
              </button>
              <p className="min-w-0 text-sm" aria-live="polite">
                <span className="block text-[11px] uppercase tracking-wider text-white/60">{front + 1} / {n}</span>
                <Link href={`/p/${current.slug}`} className="block truncate font-medium underline-offset-4 hover:underline">{current.name}</Link>
              </p>
            </div>
          )}
        </div>

        <div
          className="relative order-1 mx-auto h-64 w-full max-w-md sm:h-72 md:order-2 md:h-80"
          onMouseEnter={() => setFanned(true)}
          onMouseLeave={() => { setFanned(false); setHovered(null); }}
          onFocus={() => setFanned(true)}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) { setFanned(false); setHovered(null); } }}
        >
          {picks.map((p, i) => {
            const rank = (i - front + n) % n; // 0 = front of the deck
            const mid = (n - 1) / 2;
            const t = fanned
              ? { x: (i - mid) * 86, y: Math.abs(i - mid) * 12 - (hovered === i ? 18 : 0), r: (i - mid) * 7, s: hovered === i ? 1 : 0.86 }
              : { ...STACK[Math.min(rank, STACK.length - 1)], s: 1 - rank * 0.05 };
            return (
              <Link
                key={p.slug}
                href={`/p/${p.slug}`}
                aria-label={p.name}
                tabIndex={rank === 0 || fanned ? 0 : -1}
                onMouseEnter={() => setHovered(i)}
                onFocus={() => setHovered(i)}
                className="absolute left-1/2 top-1/2 block aspect-square w-44 rounded-md bg-white p-2 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] transition-transform duration-500 ease-out motion-reduce:transition-none sm:w-52 md:w-56"
                style={{
                  transform: `translate(-50%, -50%) translate(${t.x}px, ${t.y}px) rotate(${t.r}deg) scale(${t.s})`,
                  zIndex: fanned ? (hovered === i ? 50 : 10 + i) : 40 - rank,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(p.image, 500)} alt="" loading={rank < 2 ? "eager" : "lazy"} className="h-full w-full rounded-sm object-contain" />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
