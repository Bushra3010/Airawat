"use client";

import Link from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import { img, type Category } from "@/lib/catalog";

// Rooms in menu order, from each category's "room" (set in Admin → Categories).
// A room not listed here is added at the end, so new rooms show up without code changes.
const ROOM_ORDER = ["Living", "Bedroom", "Dining", "Storage", "Study", "Pooja Room", "Commercial"];
const ROOM_LABEL: Record<string, string> = { Study: "Study & Office" };

export type RoomGroup = { room: string; label: string; cats: Category[] };

export function groupByRoom(categories: Category[]): RoomGroup[] {
  const rooms = [...new Set(categories.map((c) => c.room || "More"))]
    .sort((a, b) => (ROOM_ORDER.indexOf(a) + 1 || 99) - (ROOM_ORDER.indexOf(b) + 1 || 99));
  return rooms.map((room) => ({ room, label: ROOM_LABEL[room] ?? room, cats: categories.filter((c) => (c.room || "More") === room) }));
}

export const subHref = (c: Category, sub: string) => `/c/${c.slug}?sub=${encodeURIComponent(sub)}`;

/** Desktop menu: one entry per room; hovering (or focusing) opens a panel with its categories and sub-categories. */
export default function MegaMenu({ categories }: { categories: Category[] }) {
  const groups = groupByRoom(categories);
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pathname = usePathname();

  // Small delays stop the panel flickering as the pointer crosses between entries.
  const show = (room: string) => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(room), 90); };
  const hide = () => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(null), 160); };

  useEffect(() => setOpen(null), [pathname]);
  // Close on Escape or a click/tap outside the menu.
  const navRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); };
    const onDown = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpen(null); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown); };
  }, []);

  const active = groups.find((g) => g.room === open);

  return (
    <nav ref={navRef} aria-label="Categories" className="relative hidden border-t border-border md:block" onMouseLeave={hide}>
      <ul className="wrap flex h-11 items-center gap-1 text-sm">
        {groups.map((g) => (
          <li key={g.room} onMouseEnter={() => show(g.room)}>
            <button
              type="button"
              aria-expanded={open === g.room}
              aria-controls="mega-panel"
              onClick={() => setOpen(g.room)}
              className={`flex h-11 items-center gap-1 border-b-2 px-3 transition ${open === g.room ? "border-accent text-accent" : "border-transparent text-ink/85 hover:text-accent"}`}
            >
              {g.label} <ChevronDown size={14} className={`transition ${open === g.room ? "rotate-180" : ""}`} />
            </button>
          </li>
        ))}
        <li className="ml-auto" onMouseEnter={hide}><Link href="/new-arrivals" className="px-3 font-medium text-accent">New Arrivals</Link></li>
        <li onMouseEnter={hide}><Link href="/sale" className="px-3 font-medium text-sale">Festive Sale</Link></li>
      </ul>

      {active && (
        <div
          id="mega-panel"
          onMouseEnter={() => show(active.room)}
          className="absolute inset-x-0 top-full z-50 border-y border-border bg-surface shadow-[0_24px_48px_-24px_rgba(0,0,0,0.35)] animate-[heroFade_150ms_ease-out]"
        >
          <div className="wrap grid gap-8 py-7 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
              {active.cats.map((c) => (
                <div key={c.slug}>
                  <Link href={`/c/${c.slug}`} className="font-semibold text-ink hover:text-accent">{c.name}</Link>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    <li><Link href={`/c/${c.slug}`} className="text-muted hover:text-accent">All {c.name}</Link></li>
                    {c.subs.map((s) => (
                      <li key={s}><Link href={subHref(c, s)} className="text-muted hover:text-accent">{s}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <Link href={`/c/${active.cats[0].slug}`} className="group relative hidden overflow-hidden rounded-lg lg:block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img(active.cats[0].image, 520)} alt="" className="h-full max-h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute inset-x-0 bottom-0 p-4 text-white">
                <span className="block text-xs uppercase tracking-[0.2em] text-[#e9d3a6]">{active.label}</span>
                <span className="mt-1 inline-flex items-center gap-1.5 font-semibold">Shop {active.cats[0].name} <ArrowRight size={15} /></span>
              </span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}
