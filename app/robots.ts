import type { MetadataRoute } from "next";
import { BUSINESS } from "@/lib/business";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/cart", "/account", "/order/", "/login", "/wishlist"] },
    sitemap: `${BUSINESS.website}/sitemap.xml`,
  };
}
