"use client";

import Link from "@/components/AppLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { img } from "@/lib/catalog";

type Slide = { slug: string; name: string; image: string; category: string };

/**
 * Top-of-page slider for keyword landing pages: product photos on white cards (shown whole,
 * whatever their shape), sliding one card along every few seconds. Stops while the cursor or a
 * finger is on it, and has arrows and dots.
 */
export default function LandingSlider({ slides, label }: { slides: Slide[]; label: string }) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const held = useRef(false);

  const cardStep = () => {
    const el = track.current;
    const first = el?.children[0] as HTMLElement | undefined;
    const second = el?.children[1] as HTMLElement | undefined;
    return first && second ? second.offsetLeft - first.offsetLeft : el?.clientWidth ?? 0;
  };

  const go = useCallback((n: number) => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const target = Math.min(n * cardStep(), max);
    el.scrollTo({ left: target, behavior: "smooth" });
  }, []);

  const next = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    go(atEnd ? 0 : active + 1);
  }, [active, go]);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (!held.current && !document.hidden) next(); }, 3500);
    return () => clearInterval(t);
  }, [next, slides.length]);

  const onScroll = () => {
    const step = cardStep();
    if (step) setActive(Math.round((track.current?.scrollLeft ?? 0) / step));
  };

  if (!slides.length) return null;
  const arrow = "absolute top-1/2 z-10 hidden h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/95 text-ink shadow-card transition hover:text-accent md:grid";

  return (
    <section aria-roledescription="carousel" aria-label={label} className="relative isolate overflow-hidden rounded-lg bg-accent py-6 md:py-8">
      <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-white/[0.06] blur-2xl" />
      <ul
        ref={track}
        onScroll={onScroll}
        onMouseEnter={() => { held.current = true; }}
        onMouseLeave={() => { held.current = false; }}
        onTouchStart={() => { held.current = true; }}
        onTouchEnd={() => { setTimeout(() => { held.current = false; }, 2500); }}
        className="no-scrollbar relative flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-6 px-6 md:gap-5 md:scroll-px-8 md:px-8"
      >
        {slides.map((s, i) => (
          <li key={s.slug} className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[calc((100%-3*1.25rem)/4)]" aria-roledescription="slide" aria-label={`${i + 1} of ${slides.length}`}>
            <Link href={`/p/${s.slug}`} className="group block">
              <span className="block aspect-square overflow-hidden rounded-md bg-white p-2 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] transition duration-300 group-hover:-translate-y-1">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img(s.image, 600)} alt={s.name} loading={i < 4 ? "eager" : "lazy"} className="h-full w-full rounded-sm object-contain transition-transform duration-500 group-hover:scale-105" />
              </span>
              <span className="mt-3 block truncate text-sm font-medium text-white">{s.name}</span>
              <span className="block text-xs text-white/65">{s.category}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button onClick={() => go(Math.max(active - 1, 0))} aria-label="Previous" className={`${arrow} left-3`}><ChevronLeft size={20} /></button>
      <button onClick={next} aria-label="Next" className={`${arrow} right-3`}><ChevronRight size={20} /></button>
      <div className="mt-5 flex justify-center gap-1.5">
        {slides.map((s, i) => (
          <button key={s.slug} onClick={() => go(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === active}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-6 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"}`} />
        ))}
      </div>
    </section>
  );
}
