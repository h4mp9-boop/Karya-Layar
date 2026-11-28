import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StatusBadge from "@/components/StatusBadge";
import { idr, dateTimeId } from "@/lib/format";
import type { Order } from "@/lib/types";

export const revalidate = 0;

export default async function Page() {
  const supabase = await createClient();
  const [pub, draft, customers, orders, paid, recent] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("total").eq("status", "paid"),
    supabase.from("orders").select("*, order_items(id,product_name,price,product_id), profiles(full_name,email)").order("created_at", { ascending: false }).limit(10),
  ]);
  const revenue = (paid.data ?? []).reduce((s, o) => s + o.total, 0);
  const stats = [
    { l: "Produk terbit", v: pub.count ?? 0 },
    { l: "Produk draf", v: draft.count ?? 0 },
    { l: "Pelanggan", v: customers.count ?? 0 },
    { l: "Pesanan", v: orders.count ?? 0 },
    { l: "Pendapatan", v: idr(revenue) },
  ];
  const rows = (recent.data ?? []) as Order[];

  return (
    <>
      <h1 className="h1">Ringkasan</h1>
      <dl className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((s) => (
          <div key={s.l} className="box p-4"><dt className="text-sm text-mute">{s.l}</dt><dd className="mt-1 font-heading text-2xl">{s.v}</dd></div>
        ))}
      </dl>

      <div className="mt-10 flex items-center justify-between">
        <h2 className="h2">Transaksi terbaru</h2>
        <Link href="/admin/orders" className="text-sm text-mute">Semua pesanan</Link>
      </div>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface"><tr><th className="th">Kode</th><th className="th">Pelanggan</th><th className="th">Produk</th><th className="th">Total</th><th className="th">Status</th><th className="th">Tanggal</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={6} className="td text-mute">Belum ada transaksi.</td></tr>}
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="td">{o.order_code}</td>
                <td className="td">{o.profiles?.full_name || o.profiles?.email}</td>
                <td className="td">{o.order_items?.map((i) => i.product_name).join(", ")}</td>
                <td className="td whitespace-nowrap">{idr(o.total)}</td>
                <td className="td"><StatusBadge status={o.status} /></td>
                <td className="td whitespace-nowrap">{dateTimeId(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
