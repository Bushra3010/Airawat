import { checkPaymentSignature, markPaid, razorpayConfigured, serviceDb } from "@/lib/razorpay";

type Body = { code?: string; token?: string; razorpay_order_id?: string; razorpay_payment_id?: string; razorpay_signature?: string };

// Called by the browser after Razorpay Checkout succeeds. The signature proves Razorpay
// saw this payment against this Razorpay order; we only then mark our order paid.
export async function POST(req: Request) {
  if (!razorpayConfigured()) return Response.json({ error: "Online payment isn't set up." }, { status: 503 });
  const b = (await req.json().catch(() => ({}))) as Body;
  if (!b.code || !b.token || !b.razorpay_order_id || !b.razorpay_payment_id || !b.razorpay_signature) {
    return Response.json({ error: "Missing payment details." }, { status: 400 });
  }

  const { data: o } = await serviceDb()
    .from("orders")
    .select("status, razorpay_order_id")
    .eq("code", b.code)
    .eq("guest_token", b.token)
    .maybeSingle();
  if (!o || o.razorpay_order_id !== b.razorpay_order_id) return Response.json({ error: "Order not found." }, { status: 404 });
  if (o.status !== "pending") return Response.json({ ok: true }); // already marked (e.g. by the webhook)

  if (!(await checkPaymentSignature(b.razorpay_order_id, b.razorpay_payment_id, b.razorpay_signature))) {
    return Response.json({ error: "We couldn't verify this payment. If money was taken, contact us with your order number." }, { status: 400 });
  }
  try {
    await markPaid(b.razorpay_order_id, b.razorpay_payment_id);
  } catch {
    return Response.json({ error: "Payment received but not saved. Please contact us with your order number." }, { status: 500 });
  }
  return Response.json({ ok: true });
}
