import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { bytes, dateId } from "@/lib/format";
import type { ProductFile } from "@/lib/types";

export const metadata: Metadata = { title: "Produk saya" };

const kindLabel: Record<string, string> = { main: "File utama", additional: "File tambahan", documentation: "Dokumentasi" };

export default async function Page() {
  const { user } = await requireUser("/akun/produk");
  const supabase = await createClient();

  const { data: items } = await supabase
    .from("order_items")
    .select("product_id, product_name, orders!inner(status, paid_at, user_id)")
    .eq("orders.status", "paid")
    .eq("orders.user_id", user.id);

  const seen = new Set<string>();
  const owned = (items ?? []).filter((i) => i.product_id && !seen.has(i.product_id) && seen.add(i.product_id));
  const ids = owned.map((i) => i.product_id!);

  // RLS only returns files for products this user has paid for.
  const { data: files } = ids.length
    ? await supabase.from("product_files").select("*").in("product_id", ids).neq("kind", "preview_pdf").order("kind")
    : { data: [] as ProductFile[] };

  return (
    <>
      <h1 className="h1 mb-8">Produk saya</h1>
      {owned.length === 0 ? (
        <div className="box p-8">
          <p>Kamu belum memiliki produk.</p>
          <Link href="/produk" className="btn-accent mt-4">Lihat produk</Link>
        </div>
      ) : (
        <div className="space-y-6">
          {owned.map((o) => {
            const list = ((files ?? []) as ProductFile[]).filter((f) => f.product_id === o.product_id);
            const orders = o.orders as unknown as { paid_at: string | null };
            return (
              <section key={o.product_id} className="box p-6">
                <h2 className="h3">{o.product_name}</h2>
                {orders?.paid_at && <p className="text-sm text-mute">Dibeli {dateId(orders.paid_at)}</p>}
                {list.length === 0 ? (
                  <p className="mt-4 text-sm text-mute">File untuk produk ini sedang disiapkan. Hubungi kami bila belum muncul.</p>
                ) : (
                  <ul className="mt-4 divide-y divide-line border-y border-line">
                    {list.map((f) => (
                      <li key={f.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                        <div>
                          <p>{f.file_name}</p>
                          <p className="text-xs text-mute">{kindLabel[f.kind]}, {bytes(f.size_bytes)}</p>
                        </div>
                        <a href={`/api/download/${f.id}`} className="btn-accent btn-sm">Unduh</a>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
