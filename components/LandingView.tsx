import Link from "@/components/AppLink";
import { Check } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { closingCopy, relatedPages, themeCopy, type LandingPage } from "@/lib/landing";
import { getCategories, productsIn } from "@/lib/db";
import LandingSlider from "@/components/LandingSlider";
import CategorySlider from "@/components/CategorySlider";
import EnquiryForm from "@/components/EnquiryForm";
import { Breadcrumb } from "@/components/ui";

const HIGHLIGHTS = [
  `Making furniture in Pune since ${BUSINESS.since}`,
  "Solid sheesham, teak and rosewood",
  "Made to your size, wood and finish",
  "Showroom in Baner, opp. Icon Tower",
];

/** A keyword landing page: slider, keyword as H1, description, categories, contact form, related searches. */
export default async function LandingView({ page }: { page: LandingPage }) {
  const [allCats, lists] = await Promise.all([getCategories(), Promise.all(page.cats.map((c) => productsIn(c)))]);
  const cats = page.cats.map((slug) => allCats.find((c) => c.slug === slug)).filter((c): c is NonNullable<typeof c> => !!c);
  const catName = Object.fromEntries(allCats.map((c) => [c.slug, c.name]));

  // Slider: up to 12 products, taking turns between the page's categories so each one is represented.
  const slides: { slug: string; name: string; image: string; category: string }[] = [];
  for (let i = 0; slides.length < 12 && lists.some((l) => l[i]); i++) {
    for (const l of lists) {
      const p = l[i];
      if (p?.images[0] && slides.length < 12) slides.push({ slug: p.slug, name: p.name, image: p.images[0], category: catName[p.category] ?? "" });
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FurnitureStore",
    name: BUSINESS.name,
    url: `${BUSINESS.website}/${page.slug}`,
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    foundingDate: String(BUSINESS.since),
    address: { "@type": "PostalAddress", streetAddress: BUSINESS.address.lines.slice(0, 2).join(", "), addressLocality: "Pune", addressRegion: "Maharashtra", postalCode: "411045", addressCountry: "IN" },
    description: page.intro,
  };

  return (
    <div className="wrap">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: page.keyword }]} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <LandingSlider slides={slides} label={`${page.keyword}: featured designs`} />

      <section className="mx-auto mt-10 max-w-3xl md:mt-14" aria-labelledby="kw-h">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brass">{BUSINESS.name} · Baner, Pune</p>
        <h1 id="kw-h" className="mt-3 font-display text-4xl leading-tight md:text-5xl">{page.keyword}</h1>
        <div className="mt-5 space-y-4 text-base leading-7 text-ink/85">
          <p>{page.intro}</p>
          <p>{themeCopy(page.theme)}</p>
          <p>{closingCopy(page)}</p>
        </div>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {HIGHLIGHTS.map((h) => (
            <li key={h} className="flex items-start gap-2 text-sm"><Check size={18} className="mt-0.5 shrink-0 text-success" /> {h}</li>
          ))}
        </ul>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="#enquire" className="rounded-full bg-accent px-6 py-3 text-sm font-semibold text-on-accent hover:bg-accent-hover">Get a quote</a>
          <a href={BUSINESS.phoneHref} className="rounded-full border-2 border-accent px-6 py-2.5 text-sm font-semibold text-accent hover:bg-accent/5">Call {BUSINESS.phone}</a>
        </div>
      </section>

      {cats.length > 0 && (
        <section className="mt-14" aria-labelledby="kw-cat-title">
          <h2 id="kw-cat-title" className="mb-2 font-display text-2xl md:text-3xl">Shop by category</h2>
          <CategorySlider id="kw-cat" label={`For ${page.keyword}`}
            items={cats.map((c) => ({ slug: c.slug, name: c.name, image: c.image, count: lists[page.cats.indexOf(c.slug)]?.length ?? 0 }))} />
          <p className="mt-2 text-sm"><Link href="/" className="text-accent underline">See all categories</Link></p>
        </section>
      )}

      <div className="mt-14"><EnquiryForm interest={page.keyword} page={`/${page.slug}`} /></div>

      <section className="mt-14" aria-labelledby="kw-rel">
        <h2 id="kw-rel" className="mb-4 font-display text-xl">Related searches</h2>
        <ul className="flex flex-wrap gap-2">
          {relatedPages(page).map((r) => (
            <li key={r.slug}><Link href={`/${r.slug}`} className="inline-block rounded-full border border-border bg-surface px-4 py-2 text-sm hover:border-accent hover:text-accent">{r.keyword}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}
