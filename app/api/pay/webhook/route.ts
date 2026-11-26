import { checkWebhookSignature, markPaid, razorpayConfigured, webhookSecret } from "@/lib/razorpay";

type Event = {
  event?: string;
  payload?: { payment?: { entity?: { id?: string; order_id?: string; status?: string } } };
};

// Razorpay → Dashboard → Webhooks: URL https://airawathandicraft.com/api/pay/webhook,
// events payment.captured and order.paid, secret = RAZORPAY_WEBHOOK_SECRET.
// Catches payments whose browser closed before /api/pay/verify ran.
export async function POST(req: Request) {
  if (!razorpayConfigured() || !webhookSecret()) return Response.json({ error: "Webhook not configured." }, { status: 503 });
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!(await checkWebhookSignature(raw, sig))) return Response.json({ error: "Bad signature." }, { status: 400 });

  let e: Event;
  try {
    e = JSON.parse(raw) as Event;
  } catch {
    return Response.json({ error: "Bad body." }, { status: 400 });
  }
  const p = e.payload?.payment?.entity;
  if ((e.event === "payment.captured" || e.event === "order.paid") && p?.id && p.order_id) {
    try {
      await markPaid(p.order_id, p.id);
    } catch {
      return Response.json({ error: "Save failed." }, { status: 500 }); // Razorpay retries
    }
  }
  return Response.json({ ok: true });
}
