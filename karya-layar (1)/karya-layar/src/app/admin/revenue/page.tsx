import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { idr } from "@/lib/format";

export const metadata: Metadata = { title: "Pendapatan" };
export const revalidate = 0;

const monthFmt = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });

export default async function Page() {
  const supabase = await createClient();
  const { data: paid } = await supabase
    .from("orders").select("total,paid_at,order_items(product_name,price)").eq("status", "paid").order("paid_at", { ascending: false }).limit(10000);

  const rows = paid ?? [];
  const total = rows.reduce((s, o) => s + o.total, 0);

  const byMonth = new Map<string, { label: string; amount: number; orders: number }>();
  const byProduct = new Map<string, { amount: number; units: number }>();
  for (const o of rows) {
    const d = new Date(o.paid_at ?? Date.now());
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const m = byMonth.get(key) ?? { label: monthFmt.format(d), amount: 0, orders: 0 };
    m.amount += o.total; m.orders += 1; byMonth.set(key, m);
    for (const i of (o.order_items ?? []) as { product_name: string; price: number }[]) {
      const p = byProduct.get(i.product_name) ?? { amount: 0, units: 0 };
      p.amount += i.price; p.units += 1; byProduct.set(i.product_name, p);
    }
  }
  const months = [...byMonth.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12);
  const max = Math.max(1, ...months.map(([, m]) => m.amount));
  const products = [...byProduct.entries()].sort((a, b) => b[1].amount - a[1].amount).slice(0, 10);

  return (
    <>
      <h1 className="h1">Pendapatan</h1>
      <p className="mt-2 text-mute">Hanya menghitung pesanan dengan status Lunas.</p>
      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="box p-5"><dt className="text-sm text-mute">Total pendapatan</dt><dd className="font-heading text-3xl">{idr(total)}</dd></div>
        <div className="box p-5"><dt className="text-sm text-mute">Pesanan lunas</dt><dd className="font-heading text-3xl">{rows.length}</dd></div>
        <div className="box p-5"><dt className="text-sm text-mute">Rata-rata per pesanan</dt><dd className="font-heading text-3xl">{idr(rows.length ? Math.round(total / rows.length) : 0)}</dd></div>
      </dl>

      <h2 className="h2 mt-12">Per bulan</h2>
      <div className="mt-4 divide-y divide-line border border-line">
        {months.length === 0 && <p className="p-4 text-mute">Belum ada pendapatan.</p>}
        {months.map(([k, m]) => (
          <div key={k} className="grid grid-cols-12 items-center gap-3 p-4 text-sm">
            <span className="col-span-4 md:col-span-3">{m.label}</span>
            <div className="col-span-8 md:col-span-6"><div className="h-2 bg-accent" style={{ width: `${Math.max(2, (m.amount / max) * 100)}%` }} /></div>
            <span className="col-span-12 md:col-span-3 md:text-right">{idr(m.amount)} <span className="text-mute">({m.orders} pesanan)</span></span>
          </div>
        ))}
      </div>

      <h2 className="h2 mt-12">Produk terlaris</h2>
      <div className="mt-4 overflow-x-auto border border-line">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface"><tr><th className="th">Produk</th><th className="th">Terjual</th><th className="th">Pendapatan</th></tr></thead>
          <tbody className="divide-y divide-line">
            {products.length === 0 && <tr><td colSpan={3} className="td text-mute">Belum ada penjualan.</td></tr>}
            {products.map(([n, p]) => <tr key={n}><td className="td">{n}</td><td className="td">{p.units}</td><td className="td">{idr(p.amount)}</td></tr>)}
          </tbody>
        </table>
      </div>
    </>
  );
}
