"use client";

import Link from "@/components/AppLink";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, MapPin, Plus } from "lucide-react";
import { img, type CategoryStyle } from "@/lib/catalog";
import { IMG } from "@/lib/content";

// "Shop the room": real room photos with a dot on each piece. Dots open a small card that links to
// the matching category. Antique / Modern switches the scenes; the scenes also advance on their own
// until the visitor starts interacting.

type Spot = { x: number; y: number; label: string; cat: string; href: string };
type Scene = {
  style: CategoryStyle; room: string; title: string; text: string; image: string;
  /** width / height of the original photo, so dots stay on the furniture when the photo is cropped */
  ratio: number;
  /** where the slow zoom heads, as a CSS transform-origin */
  focus: string;
  cta: { label: string; href: string };
  spots: Spot[];
};

const SCENES: Scene[] = [
  {
    style: "modern", room: "Dining room", title: "Gather round,\nfor longer.", focus: "57% 62%", image: IMG.diningGreen, ratio: 1.778,
    text: "Solid sheesham tables and chairs, built for long dinners and loud conversations.",
    cta: { label: "Shop dining", href: "/c/dining" },
    spots: [
      { x: 57, y: 61, label: "Dining table", cat: "dining", href: "/c/dining" },
      { x: 46, y: 74, label: "Dining chair", cat: "wooden-chairs", href: "/c/wooden-chairs" },
    ],
  },
  {
    style: "modern", room: "Living room", title: "Light, low\nand lived-in.", focus: "62% 60%", image: IMG.sunnyLiving, ratio: 1.333,
    text: "Sofas, centre tables and sideboards that sit well together.",
    cta: { label: "Shop sofas", href: "/c/sofas" },
    spots: [
      { x: 80, y: 60, label: "Sofa", cat: "sofas", href: "/c/sofas" },
      { x: 49, y: 67, label: "Centre table", cat: "tables", href: "/c/tables" },
      { x: 17, y: 70, label: "Accent chair", cat: "chairs", href: "/c/chairs" },
      { x: 40, y: 50, label: "Sideboard", cat: "storage", href: "/c/storage" },
    ],
  },
  {
    style: "antique", room: "Hand-carved", title: "Slow down,\nrock a little.", focus: "38% 45%", image: "/catalog/rocking-chairs/1000005452.jpg", ratio: 0.909,
    text: "Rocking chairs shaped by hand in our Baner workshop, in seasoned solid wood.",
    cta: { label: "Shop rocking chairs", href: "/c/rocking-chairs" },
    spots: [
      { x: 36, y: 38, label: "Rocking chair", cat: "rocking-chairs", href: "/c/rocking-chairs" },
      { x: 91, y: 62, label: "Chest of drawers", cat: "storage", href: "/c/storage" },
    ],
  },
  {
    style: "antique", room: "Solid wood", title: "Shelves with\na story.", focus: "50% 45%", image: "/catalog/book-shelves/1000007520.jpg", ratio: 0.713,
    text: "Book shelves and wall shelves in rich, hand-finished wood.",
    cta: { label: "Shop book shelves", href: "/c/book-shelves" },
    spots: [
      { x: 52, y: 43, label: "Book shelf", cat: "book-shelves", href: "/c/book-shelves" },
      { x: 37, y: 69, label: "Wall shelves", cat: "wall-shelves", href: "/c/wall-shelves" },
    ],
  },
];

const AUTO_MS = 7000;

/** Where a point on the original photo lands inside a box showing it with object-fit: cover. */
function place(s: Spot, imgRatio: number, boxRatio: number) {
  if (!boxRatio) return { left: s.x, top: s.y };
  if (imgRatio > boxRatio) {
    const shown = boxRatio / imgRatio; // fraction of the width that's visible
    return { left: (s.x / 100 - (1 - shown) / 2) / shown * 100, top: s.y };
  }
  const shown = imgRatio / boxRatio; // fraction of the height that's visible
  return { left: s.x, top: (s.y / 100 - (1 - shown) / 2) / shown * 100 };
}

export default function HomeHero({ counts }: { counts: Record<string, number> }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [prev, setPrev] = useState<number | null>(null); // the scene being wiped away
  const [nudge, setNudge] = useState(0); // bumps on every interaction, restarting the countdown
  const [focused, setFocused] = useState(false);
  const [boxRatio, setBoxRatio] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const scene = SCENES[i];

  const go = useCallback((n: number) => {
    setI((cur) => { if (cur !== n) setPrev(cur); return n; });
    setOpen(null);
  }, []);
  const take = (n: number) => { setNudge((k) => k + 1); go(n); };

  // Scenes change on their own. They wait while a dot card is open or the keyboard is inside the hero,
  // and every click restarts the countdown, so the visitor is never cut off mid-look.
  const waiting = open !== null || focused;
  useEffect(() => {
    if (waiting) return;
    const t = setTimeout(() => go((i + 1) % SCENES.length), AUTO_MS);
    return () => clearTimeout(t);
  }, [waiting, i, nudge, go]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBoxRatio(e.contentRect.width / e.contentRect.height));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Close an open dot card on Escape or a tap elsewhere.
  useEffect(() => {
    if (open === null) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !(e.target as Element).closest("[data-spot]")) setOpen(null);
    };
    document.addEventListener("keydown", close);
    document.addEventListener("pointerdown", close);
    return () => { document.removeEventListener("keydown", close); document.removeEventListener("pointerdown", close); };
  }, [open]);

  return (
    <section
      className="wrap isolate mt-4"
      aria-roledescription="carousel"
      aria-label="Shop the room"
      onKeyUp={(e) => { if (e.key === "Tab") setFocused(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setFocused(false); }}
    >
      <div className="grid overflow-hidden rounded-lg bg-accent text-on-accent md:h-[540px] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* Words and controls */}
        <div className="relative order-2 flex flex-col p-6 md:order-1 md:p-10 lg:p-12">
          <div role="tablist" aria-label="Collection" className="flex w-fit rounded-full bg-white/10 p-1 text-sm">
            {(["modern", "antique"] as const).map((st) => {
              const first = SCENES.findIndex((s) => s.style === st);
              const on = scene.style === st;
              return (
                <button key={st} role="tab" aria-selected={on} onClick={() => take(first)}
                  className={`rounded-full px-4 py-1.5 font-medium capitalize transition ${on ? "bg-white text-accent" : "text-white/80 hover:text-white"}`}>
                  {st}
                </button>
              );
            })}
          </div>

          <div key={i} className="mt-6 md:my-auto md:py-6">
            <p className="hero-anim animate-[heroIn_600ms_ease-out_both] text-xs uppercase tracking-[0.25em] text-[#e9d3a6]">{scene.room}</p>
            <h1 className="mt-3 font-display text-4xl leading-[1.05] md:text-5xl lg:text-6xl">
              {scene.title.split("\n").map((line, k) => (
                <span key={k} className="block overflow-hidden pb-1">
                  <span className="hero-anim block animate-[heroLine_900ms_cubic-bezier(.2,.7,.2,1)_both]" style={{ animationDelay: `${120 + k * 130}ms` }}>{line}</span>
                </span>
              ))}
            </h1>
            <p className="hero-anim mt-4 max-w-sm animate-[heroIn_700ms_ease-out_both] text-sm text-white/85 [animation-delay:380ms] md:text-base">{scene.text}</p>
            <div className="hero-anim mt-6 flex animate-[heroIn_700ms_ease-out_both] flex-wrap items-center gap-3 [animation-delay:500ms]">
              <Link href={scene.cta.href} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-[#e9d3a6]">
                {scene.cta.label} <ArrowRight size={16} />
              </Link>
              <Link href="/stores" className="inline-flex items-center gap-1.5 text-sm text-white/85 underline-offset-4 hover:text-white hover:underline">
                <MapPin size={15} /> Visit the Baner showroom
              </Link>
            </div>
          </div>

          {/* Scene picker: thumbnails with a bar that fills while a scene is on show */}
          <div className="mt-8 md:mt-0">
            <p className="mb-2 text-[11px] uppercase tracking-wider text-white/60">Tap the dots to shop the room</p>
            <div className="flex gap-2">
              {SCENES.map((s, n) => (
                <button key={s.title} onClick={() => take(n)} aria-label={`${s.style} · ${s.room}`} aria-current={n === i}
                  className={`group relative h-14 w-16 overflow-hidden rounded-md ring-2 transition md:h-16 md:w-20 ${n === i ? "ring-white" : "ring-transparent opacity-60 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(s.image, 160)} alt="" className="h-full w-full object-cover" />
                  {n === i && (
                    <span key={`bar-${i}-${nudge}`} className="absolute inset-x-0 bottom-0 h-1 origin-left bg-white"
                      style={{ animation: `heroBar ${AUTO_MS}ms linear forwards`, animationPlayState: waiting ? "paused" : "running" }} />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* The room */}
        <div ref={box} className="relative order-1 h-[340px] overflow-hidden bg-black/20 sm:h-[420px] md:order-2 md:h-auto">
          {/* The new scene sweeps in over the old one, then drifts slowly toward its furniture. */}
          {SCENES.map((s, n) => {
            const active = n === i;
            const leaving = n === prev && !active;
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={s.title} src={img(s.image, 1400)} alt={active ? `${s.room}: ${s.spots.map((p) => p.label).join(", ")}` : ""}
                aria-hidden={!active} fetchPriority={n === 0 ? "high" : "auto"} loading={n === 0 ? "eager" : "lazy"}
                className={`hero-anim absolute inset-0 h-full w-full object-cover ${active ? "z-20" : leaving ? "z-10" : "opacity-0"}`}
                style={{
                  transformOrigin: s.focus,
                  transform: leaving ? "scale(1.1)" : undefined,
                  animation: active
                    ? `${prev === null ? "heroFade 900ms ease-out" : "heroWipe 1100ms cubic-bezier(.7,0,.2,1)"}, heroKen ${AUTO_MS + 1100}ms linear forwards`
                    : undefined,
                }} />
            );
          })}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          <p key={`tag-${i}`} className="hero-anim absolute bottom-4 left-4 z-30 animate-[heroIn_600ms_ease-out_both] rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-white backdrop-blur-md [animation-delay:700ms]">
            {scene.style} · {scene.room} <span className="ml-1 text-white/60">{String(i + 1).padStart(2, "0")} / {String(SCENES.length).padStart(2, "0")}</span>
          </p>

          {scene.spots.map((s, n) => {
            const pos = place(s, scene.ratio, boxRatio);
            if (pos.left < 4 || pos.left > 96 || pos.top < 4 || pos.top > 96) return null; // cropped out on this screen
            const isOpen = open === n;
            const count = counts[s.cat] ?? 0;
            const flip = pos.left > 60;
            return (
              <div key={`${i}-${s.label}`} data-spot className={`absolute ${isOpen ? "z-40" : "z-30"}`} style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                onMouseLeave={(e) => { if (e.nativeEvent instanceof PointerEvent ? e.nativeEvent.pointerType === "mouse" : true) setOpen((o) => (o === n ? null : o)); }}>
                <button
                  onClick={() => { setNudge((k) => k + 1); setOpen(n); }}
                  onMouseEnter={() => setOpen(n)}
                  aria-expanded={isOpen}
                  aria-label={`${s.label}: show details`}
                  className="group relative -ml-4 -mt-4 grid h-8 w-8 place-items-center"
                >
                  <span className="absolute inset-0 animate-ping rounded-full bg-white/60 motion-reduce:animate-none" style={{ animationDuration: "2.2s" }} />
                  <span style={{ animation: `heroPop 500ms cubic-bezier(.3,1.6,.5,1) ${900 + n * 160}ms both` }} className={`hero-anim relative grid h-8 w-8 place-items-center rounded-full border-2 border-white shadow-lg transition ${isOpen ? "rotate-45 bg-white text-accent" : "bg-accent/80 text-white backdrop-blur-sm group-hover:bg-white group-hover:text-accent"}`}>
                    <Plus size={16} strokeWidth={2.5} />
                  </span>
                </button>
                {isOpen && (
                  <Link href={s.href}
                    className={`absolute top-1/2 w-48 -translate-y-1/2 animate-[heroFade_200ms_ease-out] rounded-lg bg-white p-3 text-ink shadow-xl ${flip ? "right-3" : "left-3"}`}>
                    <span className="block text-[11px] uppercase tracking-wider text-muted">{count ? `${count} designs` : "Made to order"}</span>
                    <span className="mt-0.5 block font-display text-lg leading-tight">{s.label}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent">Shop now <ArrowRight size={14} /></span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
