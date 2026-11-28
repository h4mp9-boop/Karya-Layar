"use server";

import crypto from "crypto";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createSnapTransaction, paymentConfigured } from "@/lib/midtrans";

export type CheckoutState = { error?: string };

const MIN_PRICE = 1000; // Midtrans rejects very small / zero amounts

export async function createCheckout(_: CheckoutState, fd: FormData): Promise<CheckoutState> {
  const slug = String(fd.get("slug") ?? "");
  const { user, profile } = await requireUser(`/checkout/${slug}`);

  if (!paymentConfigured()) {
    return { error: "Pembayaran belum dikonfigurasi. Hubungi admin Karya Layar." };
  }

  const admin = createAdminClient();

  // Price and availability ALWAYS come from the database, never from the browser.
  const { data: product } = await admin
    .from("products").select("id,name,price,status").eq("slug", slug).maybeSingle();
  if (!product || product.status !== "published") return { error: "Produk tidak tersedia." };
  if (product.price < MIN_PRICE) return { error: "Harga produk belum valid untuk pembayaran." };

  // Already owned?
  const { data: owned } = await admin
    .from("order_items")
    .select("id, orders!inner(status,user_id)")
    .eq("product_id", product.id).eq("orders.user_id", user.id).eq("orders.status", "paid").limit(1);
  if (owned && owned.length) redirect("/akun/produk");

  // Reuse a still-valid pending payment instead of creating duplicates.
  const since = new Date(Date.now() - 23 * 3600 * 1000).toISOString();
  const { data: existing } = await admin
    .from("orders")
    .select("id, redirect_url, order_items!inner(product_id)")
    .eq("user_id", user.id).eq("status", "pending").gte("created_at", since)
    .eq("order_items.product_id", product.id).not("redirect_url", "is", null).limit(1);
  if (existing && existing.length && existing[0].redirect_url) redirect(existing[0].redirect_url);

  const orderCode = `KL-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({ order_code: orderCode, user_id: user.id, status: "pending", total: product.price, midtrans_order_id: orderCode })
    .select("id").single();
  if (orderErr || !order) return { error: "Pesanan gagal dibuat. Coba lagi." };

  await admin.from("order_items").insert({ order_id: order.id, product_id: product.id, product_name: product.name, price: product.price });

  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  try {
    const snap = await createSnapTransaction({
      orderId: orderCode,
      amount: product.price,
      customer: { name: profile.full_name || "Pelanggan", email: user.email ?? "" },
      item: { id: product.id, name: product.name, price: product.price },
      finishUrl: `${site}/akun/pesanan/${orderCode}`,
    });
    await admin.from("orders").update({ snap_token: snap.token, redirect_url: snap.redirectUrl }).eq("id", order.id);
    redirect(snap.redirectUrl);
  } catch (e) {
    if (e instanceof Error && e.message === "NEXT_REDIRECT") throw e;
    // Next's redirect() throws a special error; re-throw anything that looks like it.
    if (typeof e === "object" && e && "digest" in e && String((e as { digest: unknown }).digest).startsWith("NEXT_REDIRECT")) throw e;
    await admin.from("orders").update({ status: "failed" }).eq("id", order.id);
    console.error("Midtrans create transaction failed", e);
    return { error: "Gagal membuat transaksi pembayaran. Coba lagi beberapa saat lagi." };
  }
}
