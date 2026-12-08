// Google Analytics 4. The same property as the old WordPress site, so reports continue in one place.
export const GA_ID = "G-9PVQCLJQEN";

type Gtag = (...args: unknown[]) => void;

/** Send a GA4 event, e.g. track("generate_lead", { form: "enquiry" }). Does nothing until GA has loaded. */
export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  (window as unknown as { gtag?: Gtag }).gtag?.("event", event, params);
}
