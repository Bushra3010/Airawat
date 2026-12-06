// Keyword landing pages (e.g. /customized-furniture-in-pune). Page data lives in landing-pages.json so
// next.config's redirects can read the same slugs; the shared copy for each theme lives here.
import pages from "./landing-pages.json";
import { BUSINESS } from "./business";

export type LandingTheme =
  | "custom" | "commercial" | "bar" | "antique" | "mandir" | "interior" | "store" | "online"
  | "bedroom" | "dining" | "sofa" | "office" | "storage" | "wood" | "outdoor";

export type LandingPage = { slug: string; keyword: string; theme: LandingTheme; cats: string[]; intro: string };

export const LANDING_PAGES = pages as LandingPage[];
export const landingPage = (slug: string) => LANDING_PAGES.find((p) => p.slug === slug);

/** One paragraph per theme, shared by the pages of that theme, after each page's own intro. */
const THEME_COPY: Record<LandingTheme, string> = {
  custom: "Every order starts with a conversation: what the piece is for, how big the room is and which wood you like. We send a drawing for approval, our craftsmen cut and join the frame, and the piece is polished by hand before it leaves the workshop. Small changes, like a longer table or a lower bed, cost far less than you'd expect.",
  commercial: "Commercial furniture works harder than anything at home, so we build it heavier: thicker legs, glued and pinned joints, and finishes that wipe clean after every service. We can match an existing design, repeat a piece in any quantity, and plan delivery around your opening date.",
  bar: "Bar furniture is all about the right height. We make chairs for 30-inch bars and 24-inch counters, footrests where you need them, and back-bar units with space for bottles, glasses and lighting, in finishes from natural sheesham to dark walnut.",
  antique: "Our carved pieces follow the patterns of traditional Rajasthani and Jodhpuri furniture: jaali panels, brass fittings, tile inlays and turned legs, made in seasoned sheesham and teak and finished by hand so no two are exactly alike.",
  mandir: "Each mandir is made to the size of your pooja corner, with domes, carved pillars and pull-out drawers for diyas, agarbatti and puja books. We can make floor-standing and wall-mounted mandirs, and add steps, bells or a back panel on request.",
  interior: "Interiors come together through furniture that fits. We build TV wall units with panelling and lighting, wardrobes, beds, study units and living room furniture to your designer's drawings or our own, and fit them on site.",
  store: `Our showroom in Baner has been open since ${BUSINESS.since}. You can sit on the sofas, open the drawers, compare finishes side by side and talk directly to the people who make the furniture, then have any piece made in the size and wood you prefer.`,
  online: "Every product page shows all the photos we have, and you can enquire on WhatsApp or by phone in one tap. Prices for made-to-order pieces depend on size, wood and finish, so we confirm the price with you before anything is made.",
  bedroom: "Beds are made to standard and custom mattress sizes, with box storage, drawers or open slats underneath. Headboards can be plain, panelled, upholstered or carved, and matching bedside tables and wardrobes can be made in the same wood and polish.",
  dining: "Dining tables are made in 4, 6 and 8-seater sizes or to any length you need, with chairs, benches or a mix of both. Tops can be solid plank, inlaid or tiled, and every table is sealed to handle hot dishes and daily cleaning.",
  sofa: "Sofa frames are built in solid wood with webbing and high-density foam, and covered in the fabric you choose. Sets can be 3+1+1, 3+2 or any combination, with a matching centre table and side tables.",
  office: "Office and study furniture is planned around how you work: desk height, drawer space, cable access and shelving. We make single desks, workstation rows, bookcases and filing storage in solid wood that stays steady for years.",
  storage: "Good storage is planned to the centimetre. We make wardrobes, sideboards, shoe racks and bookcases to your wall size, with the shelves, drawers and hanging space arranged the way you actually use them.",
  wood: "We work mainly in sheesham (Indian rosewood) and teak, seasoned before use so the furniture doesn't crack or warp. Sheesham shows a bold, rich grain; teak is naturally oily and weather-resistant. Both can be finished from natural honey to deep walnut.",
  outdoor: "For verandas, balconies and farmhouses we recommend teak and well-sealed sheesham, with cushions in washable fabric. Rocking chairs, swings, benches and large dining tables are all made to order in the size your space allows.",
};

export const themeCopy = (t: LandingTheme) => THEME_COPY[t];

/** The keyword mid-sentence: lower case, except place names and styles. */
const inSentence = (kw: string) =>
  kw.toLowerCase().replace(/\b(pune|baner|rajasthani|jodhpuri)\b/g, (w) => w[0].toUpperCase() + w.slice(1));

/** Closing paragraph: repeats the keyword with the business details, for every page. */
export const closingCopy = (p: LandingPage) =>
  `Whether you found us searching for ${inSentence(p.keyword)} or walked past our showroom, ${BUSINESS.name} is at ${BUSINESS.address.oneLine}. Call ${BUSINESS.phone}, message us on WhatsApp or fill in the form below, and we'll get back to you about ${inSentence(p.keyword)} for your home or business.`;

/** Other pages to link to: same theme first, then a few popular ones. */
export function relatedPages(p: LandingPage, n = 8) {
  const same = LANDING_PAGES.filter((x) => x.slug !== p.slug && x.theme === p.theme);
  const rest = LANDING_PAGES.filter((x) => x.slug !== p.slug && x.theme !== p.theme);
  // rotate the rest by this page's position so different pages link to different ones
  const k = LANDING_PAGES.indexOf(p) % Math.max(rest.length, 1);
  return [...same, ...rest.slice(k), ...rest.slice(0, k)].slice(0, n);
}
