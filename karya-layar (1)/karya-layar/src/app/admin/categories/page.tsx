import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { saveCategory, deleteCategory } from "@/app/admin/actions";
import ConfirmButton from "@/components/ConfirmButton";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Kategori" };
export const revalidate = 0;

const errors: Record<string, string> = {
  name: "Nama kategori minimal 2 karakter.",
  slug: "Slug sudah dipakai kategori lain.",
  inuse: "Kategori masih dipakai produk. Pindahkan produknya ke kategori lain dulu.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const [{ data: cats }, { data: prods }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_id"),
  ]);
  const categories = (cats ?? []) as Category[];
  const count = (id: string) => (prods ?? []).filter((p) => p.category_id === id).length;
  const ordered = categories.filter((c) => !c.parent_id).flatMap((p) => [p, ...categories.filter((c) => c.parent_id === p.id)]);

  const Parent = ({ id, value }: { id?: string; value?: string | null }) => (
    <select name="parent_id" defaultValue={value ?? ""} className="field" aria-label="Induk kategori">
      <option value="">Kategori utama</option>
      {categories.filter((c) => !c.parent_id && c.id !== id).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
  );

  return (
    <>
      <h1 className="h1">Kategori</h1>
      {sp.error && <p role="alert" className="mt-4 border border-red-500 p-3 text-sm text-red-400">{errors[sp.error] ?? "Terjadi kesalahan."}</p>}

      <form action={saveCategory} className="box mt-8 grid gap-3 p-5 md:grid-cols-12">
        <h2 className="h3 md:col-span-12">Tambah kategori</h2>
        <div className="md:col-span-4"><label className="label" htmlFor="n">Nama</label><input id="n" name="name" required className="field" /></div>
        <div className="md:col-span-3"><label className="label" htmlFor="s">Slug (opsional)</label><input id="s" name="slug" className="field" /></div>
        <div className="md:col-span-3"><label className="label">Induk</label><Parent /></div>
        <div className="md:col-span-2 md:self-end"><button className="btn-accent w-full">Tambah</button></div>
      </form>

      <div className="mt-8 divide-y divide-line border border-line">
        {ordered.map((c) => (
          <div key={c.id} className="grid gap-3 p-4 md:grid-cols-12 md:items-end">
            <form action={saveCategory} className="contents">
              <input type="hidden" name="id" value={c.id} />
              <input type="hidden" name="sort_order" value={c.sort_order} />
              <div className="md:col-span-3"><label className="label">Nama</label><input name="name" defaultValue={c.name} className="field" /></div>
              <div className="md:col-span-3"><label className="label">Slug</label><input name="slug" defaultValue={c.slug} className="field" /></div>
              <div className="md:col-span-3"><label className="label">Induk</label><Parent id={c.id} value={c.parent_id} /></div>
              <div className="flex gap-2 md:col-span-3">
                <button className="btn-line btn-sm">Simpan</button>
                <span className="self-center text-xs text-mute">{count(c.id)} produk</span>
              </div>
            </form>
            <form action={deleteCategory} className="md:col-span-12">
              <input type="hidden" name="id" value={c.id} />
              <ConfirmButton message={`Hapus kategori “${c.name}”?`} className="text-xs text-red-400 underline">Hapus kategori</ConfirmButton>
            </form>
          </div>
        ))}
      </div>
    </>
  );
}
