import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import StatusBadge from "@/components/StatusBadge";
import { idr, dateTimeId, statusLabel } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Pesanan" };
export const revalidate = 0;

export default async function Page({ searchParams }: { searchParams: Promise<{ status?: string; hal?: string }> }) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.hal) || 1);
  const size = 25;
  const supabase = await createClient();
  let q = supabase.from("orders").select("*, order_items(id,product_id,product_name,price), profiles(full_name,email)", { count: "exact" })
    .order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1);
  if (sp.status && statusLabel[sp.status]) q = q.eq("status", sp.status);
  const { data, count } = await q;
  const orders = (data ?? []) as Order[];
  const pages = Math.max(1, Math.ceil((count ?? 0) / size));
  const href = (over: Record<string, string>) => `/admin/orders?${new URLSearchParams({ ...(sp.status ? { status: sp.status } : {}), ...over }).toString()}`;

  return (
    <>
      <h1 className="h1">Pesanan</h1>
      <div className="mt-6 flex flex-wrap gap-2">
        <Link href="/admin/orders" className={`border px-3 py-1.5 text-sm ${!sp.status ? "border-accent text-accent" : "border-line text-mute"}`}>Semua</Link>
        {Object.entries(statusLabel).map(([k, v]) => (
          <Link key={k} href={`/admin/orders?status=${k}`} className={`border px-3 py-1.5 text-sm ${sp.status === k ? "border-accent text-accent" : "border-line text-mute"}`}>{v}</Link>
        ))}
      </div>
      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface"><tr><th className="th">Kode</th><th className="th">Pelanggan</th><th className="th">Produk</th><th className="th">Total</th><th className="th">Status</th><th className="th">Dibuat</th><th className="th">Dibayar</th></tr></thead>
          <tbody className="divide-y divide-line">
            {orders.length === 0 && <tr><td colSpan={7} className="td text-mute">Tidak ada pesanan.</td></tr>}
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="td whitespace-nowrap">{o.order_code}</td>
                <td className="td">{o.profiles?.full_name}<p className="text-xs text-mute">{o.profiles?.email}</p></td>
                <td className="td">{o.order_items?.map((i) => i.product_name).join(", ")}</td>
                <td className="td whitespace-nowrap">{idr(o.total)}</td>
                <td className="td"><StatusBadge status={o.status} /></td>
                <td className="td whitespace-nowrap">{dateTimeId(o.created_at)}</td>
                <td className="td whitespace-nowrap">{o.paid_at ? dateTimeId(o.paid_at) : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="mt-6 flex items-center justify-between text-sm">
          {page > 1 ? <Link href={href({ hal: String(page - 1) })} className="btn-line btn-sm">Sebelumnya</Link> : <span />}
          <span className="text-mute">Halaman {page} dari {pages}</span>
          {page < pages ? <Link href={href({ hal: String(page + 1) })} className="btn-line btn-sm">Berikutnya</Link> : <span />}
        </div>
      )}
    </>
  );
}
