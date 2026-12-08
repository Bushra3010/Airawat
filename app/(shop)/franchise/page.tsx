import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { ArrowRight, Hammer, Layers, MapPin, Palette, Phone, Ruler, Store, Trees } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { img } from "@/lib/catalog";
import { allProductSlugs, getCategories } from "@/lib/db";
import { FRANCHISE_EMAIL, FRANCHISE_TERMS } from "@/lib/franchise";
import { Breadcrumb } from "@/components/ui";
import FranchiseForm from "@/components/FranchiseForm";
import WorkshopVideos from "@/components/WorkshopVideos";

export const revalidate = false; // built once per deploy, like the shop pages

export const metadata: Metadata = {
  title: "Furniture Franchise: Become a Partner", // the root layout appends " | Airawat Handicraft"
  description: `Open an Airawat Handicraft store in your city. Handcrafted solid wood furniture, antique and modern, made since ${BUSINESS.since}. Register your interest for a franchise.`,
  alternates: { canonical: "/franchise" },
};

const STEPS = [
  { title: "Register your interest", text: "Fill in the form with your city and a few details." },
  { title: "Talk to our team", text: "We call you to understand your plans and share the franchise model." },
  { title: "Visit us in Baner", text: "See the showroom and how our furniture is made, and meet the people behind it." },
  { title: "Agreement & store set-up", text: "We finalise the location together and plan the store's layout and display." },
  { title: "Open your store", text: "Launch with our designs on display and our team on hand to support you." },
];

export default async function FranchisePage() {
  const [cats, slugs] = await Promise.all([getCategories(), allProductSlugs()]);
  const email = FRANCHISE_EMAIL || BUSINESS.email;
  const years = new Date().getFullYear() - BUSINESS.since;
  const terms = FRANCHISE_TERMS;
  const hasTerms = terms.space.length + terms.investment.length + terms.support.length > 0;

  const reasons = [
    { icon: Trees, title: `${years}+ years of craft`, text: `Making wood-carved furniture in Pune since ${BUSINESS.since}.` },
    { icon: Hammer, title: "Made by our own craftsmen", text: "Solid sheesham, teak and rosewood, cut, joined and finished by hand." },
    { icon: Layers, title: `${cats.length} categories, ${slugs.length}+ designs`, text: "Beds, sofas, dining, temples, TV units, café and restaurant furniture and more." },
    { icon: Palette, title: "Antique and modern", text: "Carved Rajasthani-style pieces alongside clean, contemporary designs." },
    { icon: Ruler, title: "Made to order", text: "Any piece can be made in the size, wood and finish a customer wants." },
    { icon: Store, title: "A flagship to learn from", text: "Our Baner showroom shows how the range is displayed and sold." },
  ];

  const faqs = [
    { q: "Who can apply for an Airawat Handicraft franchise?", a: "Anyone who would like to run a furniture store in their city, whether you own a retail space or plan to rent one, and whether you're in a job or already in business." },
    { q: "How much investment is needed?", a: "Investment depends on the city, the size of the store and the display you choose. Our team shares the full franchise model and figures on the first call." },
    { q: "Which products will my store sell?", a: `Our full range: ${cats.slice(0, 8).map((c) => c.name.toLowerCase()).join(", ")} and more, in antique and modern styles, with made-to-order options.` },
    { q: "Can I see your showroom and workshop before deciding?", a: `Yes. Visit our showroom at ${BUSINESS.address.oneLine}. Let us know when you're coming and we'll show you around.` },
    { q: "How do I get started?", a: `Fill in the form on this page, call us on ${BUSINESS.phone} or email ${email}.` },
  ];

  return (
    <div className="wrap">
      <Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Franchise" }]} />

      {/* Hero with the form */}
      <section className="grid overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-[minmax(0,6fr)_minmax(0,5fr)]" aria-labelledby="fr-h">
        <div className="relative isolate flex flex-col justify-center overflow-hidden bg-accent p-7 text-on-accent md:p-12">
          <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/[0.06] blur-2xl" />
          <p className="text-xs uppercase tracking-[0.25em] text-[#e9d3a6]">Partner with us</p>
          <h1 id="fr-h" className="mt-3 font-display text-4xl leading-tight md:text-5xl">Become a franchise partner of {BUSINESS.name}</h1>
          <p className="mt-4 max-w-lg text-white/85">
            Bring handcrafted solid wood furniture to your city. Since {BUSINESS.since}, our craftsmen in Pune have been making carved and modern furniture, and now we&apos;re looking for partners to open {BUSINESS.name} stores across India.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#franchise-form" className="rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-[#e9d3a6] md:hidden">Register now</a>
            <a href={BUSINESS.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10"><Phone size={16} /> {BUSINESS.phone}</a>
          </div>
        </div>
        <div id="franchise-form" className="scroll-mt-28 p-6 md:p-10"><FranchiseForm /></div>
      </section>

      {/* Why partner */}
      <section className="mt-16" aria-labelledby="why-h">
        <h2 id="why-h" className="font-display text-3xl">Why partner with us?</h2>
        <p className="mt-2 max-w-2xl text-muted">What you&apos;d be bringing to your city when you open an {BUSINESS.name} store.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-lg border border-border bg-surface p-6 transition hover:-translate-y-0.5 hover:shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/10 text-accent"><Icon size={22} /></span>
              <p className="mt-4 font-semibold">{title}</p>
              <p className="mt-1 text-sm text-muted">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Range */}
      <section className="mt-16" aria-labelledby="range-h">
        <h2 id="range-h" className="font-display text-3xl">A complete range for every room</h2>
        <p className="mt-2 max-w-2xl text-muted">Your store sells the same handcrafted range you see on this website.</p>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {cats.map((c) => (
            <li key={c.slug}>
              <Link href={`/c/${c.slug}`} className="group block text-center">
                <span className="block aspect-square overflow-hidden rounded-lg bg-surface-alt">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img(c.image, 300)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                </span>
                <span className="mt-2 block text-sm font-medium group-hover:text-accent">{c.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Workshop */}
      <WorkshopVideos />

      {/* How it works */}
      <section className="mt-16" aria-labelledby="steps-h">
        <h2 id="steps-h" className="font-display text-3xl">How it works</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-lg border border-border bg-surface p-5">
              <span className="font-display text-4xl text-brass/70">{String(i + 1).padStart(2, "0")}</span>
              <p className="mt-2 font-semibold">{s.title}</p>
              <p className="mt-1 text-sm text-muted">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Business model */}
      <section className="mt-16 rounded-lg bg-surface-alt p-6 md:p-10" aria-labelledby="model-h">
        <h2 id="model-h" className="font-display text-3xl">Business model</h2>
        {hasTerms ? (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {([["Retail space", terms.space], ["Investment", terms.investment], ["Our support", terms.support]] as const).filter(([, l]) => l.length).map(([title, list]) => (
              <div key={title} className="rounded-lg bg-surface p-6">
                <p className="font-semibold">{title}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-muted">{list.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 max-w-2xl space-y-3 text-muted">
            <p>Every city is different, so we share the space requirements, investment and support details on a call, once we know where you&apos;d like to open your store.</p>
            <p>Register your interest above, call <a href={BUSINESS.phoneHref} className="text-accent underline">{BUSINESS.phone}</a> or email <a href={`mailto:${email}`} className="text-accent underline">{email}</a>.</p>
          </div>
        )}
      </section>

      {/* FAQ */}
      <section className="mt-16 max-w-3xl" aria-labelledby="faq-h">
        <h2 id="faq-h" className="font-display text-3xl">Frequently asked questions</h2>
        <div className="mt-6 divide-y divide-border rounded-lg border border-border bg-surface">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}<span aria-hidden="true" className="text-xl text-muted transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="mt-16 flex flex-col items-start gap-5 rounded-lg bg-accent p-8 text-on-accent md:flex-row md:items-center md:justify-between md:p-10">
        <div>
          <p className="font-display text-2xl md:text-3xl">Ready to bring {BUSINESS.name} to your city?</p>
          <p className="mt-2 flex items-center gap-2 text-sm text-white/80"><MapPin size={15} /> Flagship: {BUSINESS.address.oneLine}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a href="#franchise-form" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-ink hover:bg-[#e9d3a6]">Register now <ArrowRight size={16} /></a>
          <a href={BUSINESS.phoneHref} className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold hover:bg-white/10"><Phone size={16} /> Call us</a>
        </div>
      </section>
    </div>
  );
}
