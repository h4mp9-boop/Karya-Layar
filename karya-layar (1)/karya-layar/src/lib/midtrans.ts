import "server-only";
import crypto from "crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { OrderStatus } from "@/lib/types";

const isProd = process.env.MIDTRANS_IS_PRODUCTION === "true";
const SNAP = isProd ? "https://app.midtrans.com/snap/v1" : "https://app.sandbox.midtrans.com/snap/v1";
const API = isProd ? "https://api.midtrans.com/v2" : "https://api.sandbox.midtrans.com/v2";

const serverKey = () => {
  const k = process.env.MIDTRANS_SERVER_KEY;
  if (!k) throw new Error("PAYMENT_NOT_CONFIGURED");
  return k;
};
const authHeader = () => "Basic " + Buffer.from(serverKey() + ":").toString("base64");

export const paymentConfigured = () => Boolean(process.env.MIDTRANS_SERVER_KEY);

export async function createSnapTransaction(args: {
  orderId: string;
  amount: number;
  customer: { name: string; email: string };
  item: { id: string; name: string; price: number };
  finishUrl: string;
}) {
  const res = await fetch(`${SNAP}/transactions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: authHeader() },
    body: JSON.stringify({
      transaction_details: { order_id: args.orderId, gross_amount: args.amount },
      item_details: [{ id: args.item.id, name: args.item.name.slice(0, 50), price: args.item.price, quantity: 1 }],
      customer_details: { first_name: args.customer.name, email: args.customer.email },
      callbacks: { finish: args.finishUrl },
      expiry: { unit: "hours", duration: 24 },
    }),
    cache: "no-store",
  });
  const json = await res.json();
  if (!res.ok || !json.token) throw new Error(`Midtrans error: ${JSON.stringify(json)}`);
  return { token: json.token as string, redirectUrl: json.redirect_url as string };
}

/** Authoritative status lookup straight from Midtrans (never trust the webhook body alone). */
export async function fetchMidtransStatus(orderId: string) {
  const res = await fetch(`${API}/${encodeURIComponent(orderId)}/status`, {
    headers: { Accept: "application/json", Authorization: authHeader() },
    cache: "no-store",
  });
  return (await res.json()) as {
    status_code?: string;
    transaction_status?: string;
    fraud_status?: string;
    gross_amount?: string;
    order_id?: string;
    payment_type?: string;
  };
}

export function verifySignature(p: { order_id: string; status_code: string; gross_amount: string; signature_key: string }) {
  const expected = crypto
    .createHash("sha512")
    .update(p.order_id + p.status_code + p.gross_amount + serverKey())
    .digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(p.signature_key ?? "");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function mapStatus(t?: string, fraud?: string): OrderStatus {
  switch (t) {
    case "settlement":
      return "paid";
    case "capture":
      return fraud === "challenge" ? "pending" : "paid";
    case "pending":
      return "pending";
    case "cancel":
    case "expire":
      return "cancelled";
    case "deny":
    case "failure":
      return "failed";
    default:
      return "pending";
  }
}

/**
 * Re-verifies an order with Midtrans and updates the DB. Idempotent.
 * Checks that the paid amount equals what we stored before unlocking downloads.
 */
export async function syncOrder(midtransOrderId: string) {
  const admin = createAdminClient();
  const { data: order } = await admin.from("orders").select("id,status,total").eq("midtrans_order_id", midtransOrderId).single();
  if (!order) return null;
  if (order.status === "paid") return "paid" as OrderStatus;

  const s = await fetchMidtransStatus(midtransOrderId);
  let status = mapStatus(s.transaction_status, s.fraud_status);
  if (status === "paid" && Math.round(Number(s.gross_amount)) !== order.total) status = "failed";

  if (status !== order.status) {
    await admin
      .from("orders")
      .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null, payment_type: s.payment_type ?? null })
      .eq("id", order.id);
  }
  return status;
}
