"use client";

import { useState } from "react";
import { CheckCircle2, MapPin, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { browserClient } from "@/lib/supabase-browser";
import { track } from "@/lib/analytics";

const field = "mt-1 h-11 w-full rounded-md border border-border-input bg-surface px-3 text-sm text-ink";

/** Contact form for the landing pages. Saves to Admin → Enquiries; WhatsApp and phone are offered too. */
export default function EnquiryForm({ interest, page }: { interest: string; page: string }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", interest, message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const wa = `${BUSINESS.whatsappHref}?text=${encodeURIComponent(`Hi ${BUSINESS.name}! I'm interested in ${f.interest || interest}.${f.message ? ` ${f.message}` : ""}`)}`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.website) return setSent(true); // filled only by bots
    setError("");
    if (f.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) return setError("Enter a valid 10-digit mobile number.");
    setBusy(true);
    const { error } = await browserClient().rpc("submit_enquiry", {
      p: { name: f.name, phone: f.phone, email: f.email, interest: f.interest, message: f.message, page },
    });
    setBusy(false);
    if (error) {
      // Our own checks (name, number, email, repeat enquiries) read well as they are; anything else doesn't.
      const ours = /^(Please enter your name|Enter a valid|We already have your enquiry)/.test(error.message);
      return setError(ours ? error.message : `Couldn't send right now. Please call ${BUSINESS.phone} or message us on WhatsApp.`);
    }
    track("generate_lead", { form: "enquiry", page, interest: f.interest });
    setSent(true);
  };

  return (
    <section id="enquire" className="grid overflow-hidden rounded-lg border border-border bg-surface md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" aria-labelledby="enquire-h">
      <div className="bg-accent p-6 text-on-accent md:p-10">
        <p className="text-xs uppercase tracking-[0.25em] text-[#e9d3a6]">Contact us</p>
        <h2 id="enquire-h" className="mt-3 font-display text-3xl leading-tight">Tell us what you need</h2>
        <p className="mt-3 text-sm text-white/85">Share your requirement and we&apos;ll call you back with designs, wood options and a price.</p>
        <ul className="mt-6 space-y-4 text-sm">
          <li><a href={BUSINESS.phoneHref} className="flex items-start gap-3 hover:underline"><Phone size={18} className="mt-0.5 shrink-0 text-[#e9d3a6]" /> {BUSINESS.phone}</a></li>
          <li><a href={BUSINESS.mapsHref} target="_blank" rel="noopener noreferrer" className="flex items-start gap-3 hover:underline"><MapPin size={18} className="mt-0.5 shrink-0 text-[#e9d3a6]" /> {BUSINESS.address.oneLine}</a></li>
        </ul>
        <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-[#e9d3a6]">Chat on WhatsApp</a>
      </div>

      <div className="p-6 md:p-10">
        {sent ? (
          <div className="flex h-full flex-col items-start justify-center" role="status">
            <CheckCircle2 size={36} className="text-success" />
            <p className="mt-3 font-display text-2xl">Thank you, we&apos;ve got it.</p>
            <p className="mt-2 text-sm text-muted">We&apos;ll call you on the number you gave us. In a hurry? <a href={wa} target="_blank" rel="noopener noreferrer" className="text-accent underline">Message us on WhatsApp</a>.</p>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium">Name<input value={f.name} onChange={set("name")} autoComplete="name" required className={field} /></label>
            <label className="text-sm font-medium">Mobile number<input value={f.phone} onChange={set("phone")} inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" required className={field} /></label>
            <label className="text-sm font-medium sm:col-span-2">Email <span className="font-normal text-muted">(optional)</span><input type="email" value={f.email} onChange={set("email")} autoComplete="email" className={field} /></label>
            <label className="text-sm font-medium sm:col-span-2">Looking for<input value={f.interest} onChange={set("interest")} className={field} /></label>
            <label className="text-sm font-medium sm:col-span-2">Message <span className="font-normal text-muted">(size, wood, quantity, timeline…)</span>
              <textarea value={f.message} onChange={set("message")} rows={4} className={`${field} h-auto py-2`} />
            </label>
            {/* left empty by people; bots fill it in */}
            <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} aria-hidden="true" className="hidden" name="website" />
            {error && <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p>}
            <button disabled={busy} className="h-12 rounded-full bg-accent px-8 font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60 sm:col-span-2 sm:w-fit">
              {busy ? "Sending…" : "Send enquiry"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
