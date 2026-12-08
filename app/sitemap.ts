import type { MetadataRoute } from "next";
import { BUSINESS } from "@/lib/business";
import { LANDING_PAGES } from "@/lib/landing";
import { allProductSlugs, getCategories } from "@/lib/db";

// Built once per deploy (admin edits trigger a rebuild), like the shop pages.
export const revalidate = false;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = BUSINESS.website;
  const [cats, products] = await Promise.all([getCategories(), allProductSlugs()]);
  return [
    { url: `${site}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${site}/stores`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${site}/sale`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${site}/franchise`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${site}/new-arrivals`, changeFrequency: "weekly", priority: 0.8 },
    ...["about", "trade", "help", "track", "privacy", "terms"].map((p) => ({ url: `${site}/${p}`, changeFrequency: "yearly" as const, priority: 0.3 })),
    ...LANDING_PAGES.map((p) => ({ url: `${site}/${p.slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...cats.map((c) => ({ url: `${site}/c/${c.slug}`, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((s) => ({ url: `${site}/p/${s}`, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
