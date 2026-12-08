"use client";

import Link from "@/components/AppLink";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { browserClient } from "@/lib/supabase-browser";
import { track } from "@/lib/analytics";

const field = "mt-1 h-11 w-full rounded-md border border-border-input bg-surface px-3 text-sm text-ink";

function Choice({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <fieldset className="text-sm font-medium">
      <legend>{label}</legend>
      <div className="mt-1.5 flex gap-2">
        {options.map((o) => (
          <button key={o} type="button" onClick={() => onChange(o)} aria-pressed={value === o}
            className={`h-10 flex-1 rounded-md border text-sm transition ${value === o ? "border-accent bg-accent text-on-accent" : "border-border-input bg-surface hover:border-accent"}`}>
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/** Franchise registration. Saved to Admin → Enquiries as "Franchise enquiry – <city>". */
export default function FranchiseForm() {
  const [f, setF] = useState({ name: "", phone: "", email: "", city: "", space: "", occupation: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (f.website) return setSent(true); // filled only by bots
    setError("");
    if (f.name.trim().length < 2) return setError("Please enter your name.");
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10))) return setError("Enter a valid 10-digit mobile number.");
    if (f.city.trim().length < 2) return setError("Which city would the store be in?");
    setBusy(true);
    const details = [`City: ${f.city.trim()}`, f.space && `Own retail space: ${f.space}`, f.occupation && `Current occupation: ${f.occupation}`, f.message.trim()].filter(Boolean).join("\n");
    const { error } = await browserClient().rpc("submit_enquiry", {
      p: { name: f.name, phone: f.phone, email: f.email, interest: `Franchise enquiry – ${f.city.trim()}`, message: details, page: "/franchise" },
    });
    setBusy(false);
    if (error) {
      const ours = /^(Please enter your name|Enter a valid|We already have your enquiry)/.test(error.message);
      return setError(ours ? error.message : `Couldn't send right now. Please call ${BUSINESS.phone}.`);
    }
    track("generate_lead", { form: "franchise", city: f.city.trim() });
    setSent(true);
  };

  if (sent) {
    return (
      <div role="status" className="flex min-h-[420px] flex-col items-start justify-center">
        <CheckCircle2 size={36} className="text-success" />
        <p className="mt-3 font-display text-2xl">Thank you for your interest.</p>
        <p className="mt-2 text-sm text-muted">Our team will call you to talk through the franchise. You can also reach us on {BUSINESS.phone}.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="grid gap-4">
      <div>
        <p className="font-display text-2xl">Become a franchise partner</p>
        <p className="mt-1 text-sm text-muted">Fill in your details and we&apos;ll get in touch.</p>
      </div>
      <label className="text-sm font-medium">Full name<input value={f.name} onChange={set("name")} autoComplete="name" className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Mobile number<input value={f.phone} onChange={set("phone")} inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile" className={field} /></label>
        <label className="text-sm font-medium">City<input value={f.city} onChange={set("city")} autoComplete="address-level2" placeholder="Where would the store be?" className={field} /></label>
      </div>
      <label className="text-sm font-medium">Email <span className="font-normal text-muted">(optional)</span><input type="email" value={f.email} onChange={set("email")} autoComplete="email" className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice label="Own a retail space?" options={["Yes", "No"]} value={f.space} onChange={(v) => setF({ ...f, space: v })} />
        <Choice label="Current occupation" options={["Job", "Business"]} value={f.occupation} onChange={(v) => setF({ ...f, occupation: v })} />
      </div>
      <label className="text-sm font-medium">Anything else? <span className="font-normal text-muted">(optional)</span>
        <textarea value={f.message} onChange={set("message")} rows={3} className={`${field} h-auto py-2`} />
      </label>
      <input tabIndex={-1} autoComplete="off" value={f.website} onChange={set("website")} aria-hidden="true" className="hidden" name="website" />
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button disabled={busy} className="h-12 rounded-full bg-accent font-semibold text-on-accent hover:bg-accent-hover disabled:opacity-60">{busy ? "Sending…" : "Register interest"}</button>
      <p className="text-xs text-muted">By continuing, you agree to our <Link href="/terms" className="underline">Terms of use</Link> and <Link href="/privacy" className="underline">Privacy policy</Link>.</p>
    </form>
  );
}
