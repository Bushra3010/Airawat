import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatINR } from "@/lib/catalog";
import { getCategories, getCategory, productsIn } from "@/lib/db";
import { Breadcrumb, FitImage } from "@/components/ui";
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

  return (
    <div className="wrap">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: c.room }, { label: c.name }]} />

      {/* Photos come in every ratio (square workshop shots, wide room shots), so the photo is shown whole
          over a blurred copy of itself instead of being cropped to fill a wide banner. */}
      <section className="mb-8 grid overflow-hidden rounded-lg bg-accent md:grid-cols-[1fr_1.1fr]">
        <div className="order-2 flex flex-col justify-center px-6 py-8 text-on-accent md:order-1 md:px-12 md:py-12">
          <h1 className="font-display text-4xl md:text-5xl">{c.name}</h1>
          <p className="mt-3 max-w-md text-sm text-white/85">{c.blurb}</p>
          <p className="mt-4 text-xs uppercase tracking-wider text-[#e9d3a6]">{items.length} designs</p>
        </div>
        <div className="relative order-1 h-56 overflow-hidden bg-surface-alt sm:h-72 md:order-2 md:h-80">
          <FitImage src={c.image} alt={c.name} width={1200} priority className="h-full w-full" />
        </div>
      </section>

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
