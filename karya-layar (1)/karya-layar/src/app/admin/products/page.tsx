import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { setStatus, deleteProduct, duplicateProduct } from "@/app/admin/actions";
import ConfirmButton from "@/components/ConfirmButton";
import { idr, dateId } from "@/lib/format";
import { mediaUrl } from "@/lib/storage";
import type { Product } from "@/lib/types";

export const metadata: Metadata = { title: "Produk" };
export const revalidate = 0;

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string; q?: string; status?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("products").select("*, categories(id,name,slug,parent_id)").order("created_at", { ascending: false });
  if (sp.status === "draft" || sp.status === "published") q = q.eq("status", sp.status);
  if (sp.q) q = q.ilike("name", `%${sp.q.replace(/[%,()*]/g, " ")}%`);
  const { data } = await q;
  const products = (data ?? []) as Product[];

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="h1">Produk</h1>
        <Link href="/admin/products/new" className="btn-accent">Tambah produk</Link>
      </div>

      {sp.error === "sold" && <p role="alert" className="mt-4 border border-red-500 p-3 text-sm text-red-400">Produk yang sudah pernah dibeli tidak bisa dihapus. Ubah status menjadi draf untuk menyembunyikannya.</p>}

      <form className="mt-6 flex flex-wrap gap-3">
        <input name="q" defaultValue={sp.q} placeholder="Cari nama produk" className="field max-w-xs" aria-label="Cari produk" />
        <select name="status" defaultValue={sp.status ?? ""} className="field w-auto" aria-label="Status">
          <option value="">Semua status</option><option value="published">Terbit</option><option value="draft">Draf</option>
        </select>
        <button className="btn-line">Terapkan</button>
      </form>

      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface">
            <tr><th className="th">Produk</th><th className="th">Kategori</th><th className="th">Harga</th><th className="th">Status</th><th className="th">Diubah</th><th className="th">Aksi</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.length === 0 && <tr><td colSpan={6} className="td text-mute">Belum ada produk. Klik “Tambah produk”.</td></tr>}
            {products.map((p) => (
              <tr key={p.id}>
                <td className="td">
                  <div className="flex items-center gap-3">
                    {p.thumbnail_path /* eslint-disable-next-line @next/next/no-img-element */
                      ? <img src={mediaUrl(p.thumbnail_path)!} alt="" className="h-10 w-14 border border-line object-cover" />
                      : <div className="h-10 w-14 border border-line bg-surface" />}
                    <div><Link href={`/admin/products/${p.id}`} className="font-medium">{p.name}</Link><p className="text-xs text-mute">/{p.slug}</p></div>
                  </div>
                </td>
                <td className="td">{p.categories?.name ?? "-"}</td>
                <td className="td whitespace-nowrap">{idr(p.price)}</td>
                <td className="td"><span className={p.status === "published" ? "badge-ok" : "badge"}>{p.status === "published" ? "Terbit" : "Draf"}</span></td>
                <td className="td whitespace-nowrap">{dateId(p.updated_at)}</td>
                <td className="td">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/products/${p.id}`} className="btn-line btn-sm">Edit</Link>
                    <form action={setStatus}>
                      <input type="hidden" name="id" value={p.id} />
                      <input type="hidden" name="status" value={p.status === "published" ? "draft" : "published"} />
                      <button className="btn-line btn-sm">{p.status === "published" ? "Batalkan terbit" : "Terbitkan"}</button>
                    </form>
                    <form action={duplicateProduct}><input type="hidden" name="id" value={p.id} /><button className="btn-line btn-sm">Duplikat</button></form>
                    <form action={deleteProduct}>
                      <input type="hidden" name="id" value={p.id} />
                      <ConfirmButton message={`Hapus “${p.name}” beserta semua filenya? Tindakan ini tidak bisa dibatalkan.`} className="btn-danger btn-sm">Hapus</ConfirmButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
