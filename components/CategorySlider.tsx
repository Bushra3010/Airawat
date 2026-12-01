"use client";

import Link from "@/components/AppLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "@/lib/catalog";

type Item = { slug: string; name: string; image: string; count: number };

/**
 * One row of category circles that slides sideways instead of wrapping onto a second line.
 * Arrows appear only when there's more to see; the edges fade where the row continues.
 */
export default function CategorySlider({ id, label, items }: { id: string; label: string; items: Item[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const slide = (dir: number) => {
    const el = track.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  const scrollable = !(edge.start && edge.end);
  const fade = `linear-gradient(to right, ${edge.start ? "#000" : "transparent"}, #000 48px, #000 calc(100% - 48px), ${edge.end ? "#000" : "transparent"})`;
  const arrow = "grid h-9 w-9 place-items-center rounded-full border border-border bg-surface text-ink shadow-card transition hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-30";

  return (
    <div role="group" aria-labelledby={id}>
      <div className="mb-4 flex items-center gap-4">
        <h3 id={id} className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">{label}</h3>
        <span className="h-px flex-1 bg-border" aria-hidden="true" />
        {scrollable && (
          <div className="flex gap-2">
            <button onClick={() => slide(-1)} disabled={edge.start} aria-label={`Previous ${label.toLowerCase()} categories`} className={arrow}><ChevronLeft size={18} /></button>
            <button onClick={() => slide(1)} disabled={edge.end} aria-label={`More ${label.toLowerCase()} categories`} className={arrow}><ChevronRight size={18} /></button>
          </div>
        )}
      </div>
      <ul
        ref={track}
        onScroll={measure}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 pt-1 md:mx-0 md:scroll-px-0 md:gap-5 md:px-0"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        {items.map((c) => (
          <li key={c.slug} className="w-24 shrink-0 snap-start sm:w-32 md:w-[calc((100%-6*1.25rem)/7)]">
            <Link href={`/c/${c.slug}`} className="group flex flex-col items-center gap-3 text-center">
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
        ))}
      </ul>
    </div>
  );
}
