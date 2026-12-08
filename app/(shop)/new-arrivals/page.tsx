import type { Metadata } from "next";
import { Suspense } from "react";
import { getCategories, newArrivals } from "@/lib/db";
import { Breadcrumb } from "@/components/ui";
import Listing from "@/components/Listing";

export const revalidate = false; // built once per deploy; admin edits trigger a rebuild

export const metadata: Metadata = {
  title: "New Arrivals: Latest Handcrafted Furniture",
  description: "The newest designs from Airawat Handicraft: solid wood beds, dining sets, chairs, sideboards, temples and more, just added to our collection.",
  alternates: { canonical: "/new-arrivals" },
};

/** Newest products first. The picture tiles filter by category. */
export default async function NewArrivalsPage() {
  const [items, cats] = await Promise.all([newArrivals(60), getCategories()]);
  const catName = Object.fromEntries(cats.map((c) => [c.slug, c.name]));

  // The listing filters on a product's "sub"; here that becomes its category, so the tiles are categories.
  const listed = items.map((p) => ({ ...p, sub: catName[p.category] ?? p.sub }));
  const counts = new Map<string, number>();
  for (const p of listed) counts.set(p.sub, (counts.get(p.sub) ?? 0) + 1);
  const subs = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!);
  const chipImages = Object.fromEntries(cats.filter((c) => counts.has(c.name)).map((c) => [c.name, c.image]));

  return (
    <div className="wrap">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "New arrivals" }]} />
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">Just added</p>
          <h1 className="mt-2 font-display text-4xl md:text-5xl">New Arrivals</h1>
          <p className="mt-2 text-muted">The latest designs from our workshop · {items.length} products</p>
        </div>
      </header>
      <Suspense>
        <Listing items={listed} subs={subs} chipImages={chipImages} />
      </Suspense>
    </div>
  );
}
