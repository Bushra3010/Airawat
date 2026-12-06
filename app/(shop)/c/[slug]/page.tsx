import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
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
    </div>
  );
}
