import { NextResponse } from "next/server";
import { paymentConfigured, verifySignature, syncOrder } from "@/lib/midtrans";

export const dynamic = "force-dynamic";

/**
 * Midtrans HTTP notification (set this URL in Midtrans dashboard > Settings > Payment > Notification URL).
 * 1) verify signature_key  2) re-query Midtrans for the authoritative status  3) check amount  4) update order.
 */
export async function POST(req: Request) {
  if (!paymentConfigured()) return NextResponse.json({ error: "not configured" }, { status: 503 });

  let body: Record<string, string>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const { order_id, status_code, gross_amount, signature_key } = body;
  if (!order_id || !status_code || !gross_amount || !signature_key) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  if (!verifySignature({ order_id, status_code, gross_amount, signature_key })) {
    return NextResponse.json({ error: "invalid signature" }, { status: 403 });
  }

  try {
    await syncOrder(order_id);
  } catch (e) {
    console.error("notification sync failed", e);
    return NextResponse.json({ error: "sync failed" }, { status: 500 }); // Midtrans will retry
  }
  return NextResponse.json({ ok: true });
}
