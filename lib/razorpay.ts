// Razorpay (server only). Off until RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET and SUPABASE_SECRET_KEY are set.
// Uses the REST API with fetch + Web Crypto, so it runs the same on Cloudflare Workers and in `next dev`.
import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { createClient } from "@supabase/supabase-js";

// On Cloudflare, secrets arrive on the worker's env but not always on process.env, so check both.
function setting(key: string): string | undefined {
  if (process.env[key]) return process.env[key];
  try {
    const v = (getCloudflareContext().env as unknown as Record<string, unknown>)[key];
    return typeof v === "string" && v ? v : undefined;
  } catch {
    return undefined; // not running on Cloudflare (e.g. next dev)
  }
}

export const razorpayKeyId = () => setting("RAZORPAY_KEY_ID");
export const razorpayConfigured = () => !!(setting("RAZORPAY_KEY_ID") && setting("RAZORPAY_KEY_SECRET") && setting("SUPABASE_SECRET_KEY"));
export const webhookSecret = () => setting("RAZORPAY_WEBHOOK_SECRET");

/** Server-side Supabase client with the secret key: bypasses RLS, so use it only after checking the caller. */
export function serviceDb() {
  return createClient(setting("NEXT_PUBLIC_SUPABASE_URL")!, setting("SUPABASE_SECRET_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export async function createRazorpayOrder(amountPaise: number, receipt: string) {
  const auth = btoa(`${setting("RAZORPAY_KEY_ID")}:${setting("RAZORPAY_KEY_SECRET")}`);
  const res = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
    body: JSON.stringify({ amount: amountPaise, currency: "INR", receipt, notes: { order_code: receipt } }),
  });
  const data = (await res.json().catch(() => ({}))) as { id?: string; error?: { description?: string } };
  if (!res.ok || !data.id) throw new Error(data.error?.description ?? `Razorpay returned ${res.status}`);
  return data.id;
}

async function hmacHex(secret: string, message: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, "0")).join("");
}

function sameString(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Checkout success: signature = HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export async function checkPaymentSignature(orderId: string, paymentId: string, signature: string) {
  const secret = setting("RAZORPAY_KEY_SECRET");
  if (!secret) return false;
  return sameString(await hmacHex(secret, `${orderId}|${paymentId}`), signature);
}

/** Webhooks: signature = HMAC_SHA256(raw body, webhook secret). */
export async function checkWebhookSignature(rawBody: string, signature: string) {
  const secret = webhookSecret();
  if (!secret) return false;
  return sameString(await hmacHex(secret, rawBody), signature);
}

/** Mark an order paid. Only moves pending orders, so repeats (browser + webhook) are harmless. */
export async function markPaid(razorpayOrderId: string, razorpayPaymentId: string) {
  const { error } = await serviceDb()
    .from("orders")
    .update({ status: "paid", razorpay_payment_id: razorpayPaymentId, paid_at: new Date().toISOString() })
    .eq("razorpay_order_id", razorpayOrderId)
    .eq("status", "pending");
  if (error) throw new Error(error.message);
}
