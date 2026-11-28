import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { syncOrder, paymentConfigured } from "@/lib/midtrans";
import StatusBadge from "@/components/StatusBadge";
import { idr, dateTimeId } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Riwayat pembelian" };

export default async function Page() {
  const { user } = await requireUser("/akun/pesanan");
  const supabase = await createClient();

  const load = async () => {
    const { data } = await supabase
      .from("orders").select("*, order_items(id,product_id,product_name,price)")
      .eq("user_id", user.id).order("created_at", { ascending: false });
    return (data ?? []) as Order[];
  };

  let orders = await load();
  // Refresh pending orders straight from Midtrans in case the webhook is late.
  const pending = orders.filter((o) => o.status === "pending" && o.midtrans_order_id).slice(0, 5);
  if (pending.length && paymentConfigured()) {
    await Promise.allSettled(pending.map((o) => syncOrder(o.midtrans_order_id!)));
    orders = await load();
  }

  return (
    <>
      <h1 className="h1 mb-8">Riwayat pembelian</h1>
      {orders.length === 0 ? (
        <div className="box p-8">
          <p>Belum ada pesanan.</p>
          <Link href="/produk" className="btn-accent mt-4">Lihat produk</Link>
        </div>
      ) : (
        <div className="overflow-x-auto border border-line">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-surface">
              <tr><th className="th">Kode</th><th className="th">Produk</th><th className="th">Tanggal</th><th className="th">Total</th><th className="th">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="td"><Link href={`/akun/pesanan/${o.order_code}`} className="underline">{o.order_code}</Link></td>
                  <td className="td">{o.order_items?.map((i) => i.product_name).join(", ")}</td>
                  <td className="td whitespace-nowrap">{dateTimeId(o.created_at)}</td>
                  <td className="td whitespace-nowrap">{idr(o.total)}</td>
                  <td className="td"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
