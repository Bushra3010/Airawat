import { createRazorpayOrder, razorpayConfigured, razorpayKeyId, serviceDb } from "@/lib/razorpay";

type Body = { code?: string; token?: string };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Start an online payment for an order placed with place_order(). The amount comes from the
// database, never the browser. The order's code + guest token prove the caller placed it.
export async function POST(req: Request) {
  if (!razorpayConfigured()) return Response.json({ error: "Online payment isn't set up yet. Please choose Pay on delivery." }, { status: 503 });
  const b = (await req.json().catch(() => ({}))) as Body;
  if (!b.code || !b.token || !UUID.test(b.token)) return Response.json({ error: "Order not found." }, { status: 404 });

  const db = serviceDb();
  const { data: o } = await db
    .from("orders")
    .select("id, code, status, payment_method, total_paise, razorpay_order_id, name, email, phone")
    .eq("code", b.code)
    .eq("guest_token", b.token)
    .maybeSingle();
  if (!o) return Response.json({ error: "Order not found." }, { status: 404 });
  if (o.payment_method === "cod") return Response.json({ error: "This order is pay on delivery." }, { status: 400 });
  if (o.status !== "pending") return Response.json({ error: "This order is already paid." }, { status: 409 });

  let rzpOrder = o.razorpay_order_id as string | null;
  if (!rzpOrder) {
    try {
      rzpOrder = await createRazorpayOrder(o.total_paise, o.code);
    } catch (e) {
      return Response.json({ error: `Couldn't start the payment: ${(e as Error).message}` }, { status: 502 });
    }
    const { error } = await db.from("orders").update({ razorpay_order_id: rzpOrder }).eq("id", o.id);
    if (error) return Response.json({ error: "Couldn't start the payment. Please try again." }, { status: 500 });
  }

  return Response.json({
    keyId: razorpayKeyId(),
    orderId: rzpOrder,
    amount: o.total_paise,
    currency: "INR",
    prefill: { name: o.name, email: o.email, contact: o.phone },
  });
}
