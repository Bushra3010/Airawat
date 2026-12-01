// Shared catalogue types and helpers. Prices in the app are rupees; the database stores paise.

export type Variant = { group: string; name: string; swatch: string; delta: number };
export type Size = { name: string; delta: number };
export type Review = { author: string; city: string; date: string; stars: number; text: string };

export type Product = {
  slug: string;
  name: string;
  category: string;
  sub: string;
  material: string;
  finish: string;
  colour: string;
  design: string;
  price: number;
  mrp: number;
  /** No price shown and can't be ordered online; customers enquire instead. */
  priceOnRequest: boolean;
  rating: number;
  ratingCount: number;
  shipsFast: boolean;
  deal: boolean;
  images: string[];
  variants: Variant[];
  sizes: Size[];
  dims: string;
  summary: string;
};

export type CategoryStyle = "antique" | "modern";
export const CATEGORY_STYLES: { key: CategoryStyle; label: string }[] = [
  { key: "antique", label: "Antique" },
  { key: "modern", label: "Modern" },
];

export type Category = {
  slug: string;
  name: string;
  room: string;
  blurb: string;
  image: string;
  subs: string[];
  /** Which half of "Shop by category" it sits in. */
  style: CategoryStyle;
};

export const img = (src: string, w = 800) => `${src}?w=${w}&q=75&auto=format&fit=crop`;

export const discount = (price: number, mrp: number) => (price > 0 && mrp > price ? Math.round((1 - price / mrp) * 100) : 0);

const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
export const formatINR = (n: number) => inr.format(n);
