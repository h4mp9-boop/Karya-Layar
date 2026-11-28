import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { syncOrder, paymentConfigured } from "@/lib/midtrans";
import StatusBadge from "@/components/StatusBadge";
import { idr, dateTimeId } from "@/lib/format";
import type { Order } from "@/lib/types";

export const metadata: Metadata = { title: "Detail pesanan" };

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { user } = await requireUser(`/akun/pesanan/${code}`);
  const supabase = await createClient();

  const load = async () => {
    const { data } = await supabase
      .from("orders").select("*, order_items(id,product_id,product_name,price)")
      .eq("order_code", code).eq("user_id", user.id).maybeSingle();
    return data as Order | null;
  };

  let order = await load();
  if (!order) notFound();

  if (order.status === "pending" && order.midtrans_order_id && paymentConfigured()) {
    await syncOrder(order.midtrans_order_id).catch(() => null);
    order = (await load())!;
  }

  return (
    <>
      <h1 className="h1">Pesanan {order.order_code}</h1>
      <div className="mt-4"><StatusBadge status={order.status} /></div>

      <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-3">
        <div><dt className="text-mute">Tanggal</dt><dd>{dateTimeId(order.created_at)}</dd></div>
        <div><dt className="text-mute">Total</dt><dd>{idr(order.total)}</dd></div>
        <div><dt className="text-mute">Dibayar pada</dt><dd>{order.paid_at ? dateTimeId(order.paid_at) : "-"}</dd></div>
      </dl>

      <ul className="mt-8 divide-y divide-line border-y border-line">
        {order.order_items?.map((i) => (
          <li key={i.id} className="flex justify-between py-3"><span>{i.product_name}</span><span>{idr(i.price)}</span></li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap gap-3">
        {order.status === "paid" && <Link href="/akun/produk" className="btn-accent">Unduh produk</Link>}
        {order.status === "pending" && order.redirect_url && <a href={order.redirect_url} className="btn-accent">Lanjutkan pembayaran</a>}
        {(order.status === "failed" || order.status === "cancelled") && <Link href="/produk" className="btn-accent">Pesan ulang dari katalog</Link>}
        <Link href="/akun/pesanan" className="btn-line">Semua pesanan</Link>
      </div>
      {order.status === "pending" && (
        <p className="mt-4 text-sm text-mute">Unduhan terbuka otomatis setelah pembayaran terverifikasi. Muat ulang halaman ini setelah membayar.</p>
      )}
    </>
  );
}
