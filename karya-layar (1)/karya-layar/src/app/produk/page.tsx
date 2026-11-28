import type { Metadata } from "next";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCategories, listProducts, type SortKey } from "@/lib/data";

export const metadata: Metadata = {
  title: "Produk",
  description: "Template UI website, CV, dan company profile orisinal dari Karya Layar.",
};
export const revalidate = 0;

const sorts: { v: SortKey; l: string }[] = [
  { v: "terbaru", l: "Terbaru" },
  { v: "termurah", l: "Harga terendah" },
  { v: "termahal", l: "Harga tertinggi" },
  { v: "nama", l: "Nama A–Z" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; urut?: string; hal?: string }>;
}) {
  const sp = await searchParams;
  const sort = (sorts.find((s) => s.v === sp.urut)?.v ?? "terbaru") as SortKey;
  const page = Math.max(1, Number(sp.hal) || 1);

  const [cats, { products, total, pageSize }] = await Promise.all([
    getCategories(),
    listProducts({ q: sp.q, categorySlug: sp.kategori, sort, page }),
  ]);

  const active = cats.find((c) => c.slug === sp.kategori);
  const parents = cats.filter((c) => !c.parent_id);
  const activeParent = active?.parent_id ? cats.find((c) => c.id === active.parent_id) : active;
  const children = activeParent ? cats.filter((c) => c.parent_id === activeParent.id) : [];

  const qs = (over: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const merged = { q: sp.q, kategori: sp.kategori, urut: sp.urut, ...over };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    const s = p.toString();
    return s ? `/produk?${s}` : "/produk";
  };

  const pages = Math.max(1, Math.ceil(total / pageSize));
  const chip = (on: boolean) =>
    `border px-3 py-1.5 text-sm ${on ? "border-accent bg-accent text-ink" : "border-line text-mute"}`;

  return (
    <div className="wrap py-14 md:py-20">
      <h1 className="h-display text-6xl md:text-8xl">Produk</h1>
      <p className="mt-5 max-w-lg text-mute">Semua template dirancang dan dijual langsung oleh Karya Layar.</p>

      <form action="/produk" className="mt-12 grid gap-3 border-y border-line py-5 md:grid-cols-12">
        {sp.kategori && <input type="hidden" name="kategori" value={sp.kategori} />}
        <div className="md:col-span-7">
          <label htmlFor="q" className="sr-only">Cari produk</label>
          <input id="q" name="q" defaultValue={sp.q} placeholder="Cari nama atau deskripsi produk" className="field" />
        </div>
        <div className="md:col-span-3">
          <label htmlFor="urut" className="sr-only">Urutkan</label>
          <select id="urut" name="urut" defaultValue={sort} className="field">
            {sorts.map((s) => <option key={s.v} value={s.v}>{s.l}</option>)}
          </select>
        </div>
        <button className="btn-accent md:col-span-2">Terapkan</button>
      </form>

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Kategori">
        <Link href={qs({ kategori: undefined, hal: undefined })} className={chip(!sp.kategori)}>Semua</Link>
        {parents.map((c) => (
          <Link key={c.id} href={qs({ kategori: c.slug, hal: undefined })} className={chip(activeParent?.id === c.id)}>{c.name}</Link>
        ))}
      </div>
      {children.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {children.map((c) => (
            <Link key={c.id} href={qs({ kategori: c.slug, hal: undefined })} className={chip(active?.id === c.id)}>{c.name}</Link>
          ))}
        </div>
      )}

      <p className="mt-8 text-sm text-mute" aria-live="polite">{total} produk{sp.q ? ` untuk “${sp.q}”` : ""}</p>

      {products.length === 0 ? (
        <div className="mt-6 border border-line p-12">
          <p className="font-heading text-xl">Tidak ada produk yang cocok.</p>
          <p className="mt-2 text-mute">Coba kata kunci lain atau tampilkan semua kategori.</p>
          <Link href="/produk" className="btn-line mt-6">Hapus filter</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-12 flex items-center justify-between border-t border-line pt-6 text-sm" aria-label="Halaman">
          {page > 1 ? <Link href={qs({ hal: String(page - 1) })} className="btn-line btn-sm">Sebelumnya</Link> : <span />}
          <span className="text-mute">Halaman {page} dari {pages}</span>
          {page < pages ? <Link href={qs({ hal: String(page + 1) })} className="btn-line btn-sm">Berikutnya</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
