import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCategories, listProducts } from "@/lib/data";
import { portfolio } from "@/content/portfolio";
import { principles } from "@/content/studio";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 0;

export default async function Home() {
  const supabase = await createClient();
  const [{ products: latest }, cats] = await Promise.all([listProducts({ limit: 6, sort: "terbaru" }), getCategories()]);
  const parents = cats.filter((c) => !c.parent_id);

  const { data: rows } = await supabase.from("products").select("category_id").eq("status", "published");
  const counts = new Map<string, number>();
  for (const r of rows ?? []) {
    const c = cats.find((x) => x.id === r.category_id);
    const top = c?.parent_id ?? c?.id;
    if (top) counts.set(top, (counts.get(top) ?? 0) + 1);
  }

  return (
    <>
      <section className="border-b border-line">
        <div className="wrap py-16 md:py-24">
          <h1 className="h1 max-w-3xl">Studio kreatif digital untuk template UI website, CV, dan company profile.</h1>
          <p className="mt-6 max-w-xl text-lg text-mute">
            Karya Layar merancang dan menjual sendiri semua produknya. Design. Create. Inspire.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/produk" className="btn-accent">Lihat produk</Link>
            <Link href="/layanan" className="btn-line">Lihat layanan</Link>
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap grid gap-8 md:grid-cols-12">
          <h2 className="h2 md:col-span-4">Tentang studio</h2>
          <div className="space-y-4 text-mute md:col-span-8">
            <p>
              Karya Layar adalah studio kreatif independen di Indonesia. Kami membuat template yang rapi, jelas terbaca, dan siap dipakai untuk bisnis, freelancer, dan pencari kerja.
            </p>
            <p>Setiap file dirancang, diuji, dan dirawat sendiri oleh tim kami. Tidak ada penjual pihak ketiga di situs ini.</p>
            <p><Link href="/tentang" className="text-fg underline underline-offset-4">Selengkapnya tentang kami</Link></p>
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Kategori produk</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {parents.slice(0, 6).map((c) => (
              <Link key={c.id} href={`/produk?kategori=${c.slug}`} className="box block p-6">
                <h3 className="h3">{c.name}</h3>
                <p className="mt-2 text-sm text-mute">{counts.get(c.id) ?? 0} produk</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h2">Produk terbaru</h2>
            <Link href="/produk" className="shrink-0 text-sm text-mute">Semua produk</Link>
          </div>
          {latest.length === 0 ? (
            <p className="box mt-8 p-8 text-mute">Belum ada produk yang dipublikasikan.</p>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {latest.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <div className="flex items-end justify-between gap-4">
            <h2 className="h2">Portofolio pilihan</h2>
            <Link href="/portofolio" className="shrink-0 text-sm text-mute">Semua proyek</Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {portfolio.slice(0, 3).map((p) => (
              <article key={p.slug} className="box p-6">
                <p className="text-sm text-mute">{p.category}, {p.year}</p>
                <h3 className="h3 mt-2"><Link href={`/portofolio#${p.slug}`}>{p.title}</Link></h3>
                <p className="mt-3 text-sm text-mute">{p.summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Mengapa Karya Layar</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {principles.slice(0, 4).map((r) => (
              <div key={r.title}>
                <h3 className="h3">{r.title}</h3>
                <p className="mt-2 text-sm text-mute">{r.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap box p-8 md:p-12">
          <h2 className="h2">Butuh desain khusus untuk bisnismu?</h2>
          <p className="mt-3 max-w-xl text-mute">Ceritakan kebutuhanmu. Kami balas dengan estimasi waktu dan biaya.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/kontak" className="btn-accent">Hubungi kami</Link>
            <Link href="/layanan" className="btn-line">Lihat layanan</Link>
          </div>
        </div>
      </section>
    </>
  );
}
