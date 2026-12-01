"use client";

import Link from "@/components/AppLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "@/lib/catalog";

type Item = { slug: string; name: string; image: string; count: number };

const SPEED = 28; // px per second while gliding
const RESUME_MS = 2500; // pause after the visitor scrolls, swipes or clicks an arrow

/** Width of one copy of the row: where the second copy starts, relative to the first. */
function period(el: HTMLElement) {
  const kids = el.children;
  const half = kids.length / 2;
  return half >= 1 ? (kids[half] as HTMLElement).offsetLeft - (kids[0] as HTMLElement).offsetLeft : el.scrollWidth / 2;
}

/**
 * One row of category circles. When the row is wider than the screen it glides along on its own
 * in a seamless loop, and stops while the cursor is on it (or a finger, or keyboard focus).
 */
export default function CategorySlider({ id, label, items }: { id: string; label: string; items: Item[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [loop, setLoop] = useState(false); // the row overflows, so it's doubled and glides
  const pos = useRef(0);
  const held = useRef(false); // cursor, finger or focus is on the row
  const restUntil = useRef(0);

  // Does one copy of the row fit? If not, double it so it can loop without a visible seam.
  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const oneCopy = loop ? period(el) : el.scrollWidth;
    setLoop(oneCopy > el.clientWidth + 4);
  }, [loop]);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  useEffect(() => {
    if (!loop) return;
    const el = track.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    pos.current = el.scrollLeft;
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const half = period(el);
      if (!held.current && now > restUntil.current && !document.hidden) {
        pos.current += (SPEED * dt) / 1000;
        if (pos.current >= half) pos.current -= half;
        el.scrollLeft = pos.current;
      } else {
        pos.current = el.scrollLeft; // follow any manual scrolling
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [loop]);

  const rest = () => { restUntil.current = performance.now() + RESUME_MS; };

  const slide = (dir: number) => {
    const el = track.current;
    if (!el) return;
    rest();
    const half = period(el);
    // Keep the loop seamless when stepping back past the start.
    if (loop && dir < 0 && el.scrollLeft < el.clientWidth) el.scrollLeft += half;
    el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" });
  };

  const fade = "linear-gradient(to right, transparent, #000 48px, #000 calc(100% - 48px), transparent)";
  const arrow = "grid h-9 w-9 place-items-center rounded-full border border-border bg-surface text-ink shadow-card transition hover:border-accent hover:text-accent";
  const row = loop ? [...items, ...items] : items;

  return (
    <div role="group" aria-labelledby={id}>
      <div className="mb-4 flex items-center gap-4">
        <h3 id={id} className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">{label}</h3>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        {loop && (
          <div className="flex gap-2">
            <button onClick={() => slide(-1)} aria-label={`Previous ${label.toLowerCase()} categories`} className={arrow}><ChevronLeft size={18} /></button>
            <button onClick={() => slide(1)} aria-label={`More ${label.toLowerCase()} categories`} className={arrow}><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
      <ul
        ref={track}
        onMouseEnter={() => { held.current = true; }}
        onMouseLeave={() => { held.current = false; }}
        onPointerDown={() => { held.current = true; }}
        onPointerUp={(e) => { if (e.pointerType !== "mouse") { held.current = false; rest(); } }}
        onPointerCancel={() => { held.current = false; rest(); }}
        onWheel={rest}
        onFocus={() => { held.current = true; }}
        onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) held.current = false; }}
        className="no-scrollbar -mx-4 flex gap-4 overflow-x-auto px-4 pb-2 pt-1 md:mx-0 md:gap-5 md:px-0"
        style={loop ? { maskImage: fade, WebkitMaskImage: fade } : undefined}
      >
        {row.map((c, n) => {
          const copy = n >= items.length; // the second copy exists only to make the loop seamless
          return (
            <li key={`${c.slug}-${n}`} aria-hidden={copy || undefined} className="w-24 shrink-0 sm:w-32 md:w-[calc((100%-6*1.25rem)/7)]">
              <Link href={`/c/${c.slug}`} tabIndex={copy ? -1 : undefined} className="group flex flex-col items-center gap-3 text-center">
                <span className="block aspect-square w-full overflow-hidden rounded-full border-4 border-surface bg-surface-alt shadow-card transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(c.image, 300)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                </span>
                <span>
                  <span className="block text-sm font-medium group-hover:text-accent">{c.name}</span>
                  {c.count > 0 && <span className="block text-xs text-muted">{c.count} designs</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
