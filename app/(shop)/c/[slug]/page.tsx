import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatINR } from "@/lib/catalog";
import { getCategories, getCategory, productsIn } from "@/lib/db";
import { Breadcrumb } from "@/components/ui";
import CategoryHero from "@/components/CategoryHero";
import Listing from "@/components/Listing";

export const revalidate = false; // built once per deploy; admin edits trigger a rebuild (see /api/revalidate)

export async function generateStaticParams() {
  return (await getCategories()).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = await getCategory((await params).slug);
  return c ? { title: `${c.name} — Buy Online`, description: c.blurb } : {};
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = await getCategory((await params).slug);
  if (!c) notFound();
  const items = await productsIn(c.slug);
  // Up to five designs for the banner deck, starting with the one whose photo is the category cover.
  const picks = [...items]
    .sort((a, b) => Number(b.images[0] === c.image) - Number(a.images[0] === c.image))
    .slice(0, 5)
    .map((p) => ({ slug: p.slug, name: p.name, image: p.images[0] }));

  return (
    <div className="wrap">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: c.room }, { label: c.name }]} />

      <CategoryHero name={c.name} blurb={c.blurb} count={items.length} picks={picks} />

      <Suspense>
        <Listing items={items} subs={c.subs} />
      </Suspense>

      <section className="mt-16 rounded-lg border border-border bg-surface p-6" aria-labelledby="pl-h">
        <h2 id="pl-h" className="mb-4 font-display text-xl">{c.name} price list</h2>
        <table className="w-full text-left text-sm">
          <thead className="text-muted"><tr><th className="py-2 font-medium">Design</th><th className="py-2 text-right font-medium">Price</th></tr></thead>
          <tbody className="divide-y divide-border">
            {items.map((p) => (
              <tr key={p.slug}><td className="py-2.5">{p.name}</td><td className="py-2.5 text-right tabular-nums">{p.priceOnRequest ? "On request" : formatINR(p.price)}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
