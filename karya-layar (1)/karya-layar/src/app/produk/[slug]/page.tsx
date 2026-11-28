import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import Gallery from "@/components/Gallery";
import { getProductBySlug, getRelated } from "@/lib/data";
import { mediaUrl } from "@/lib/storage";
import { idr } from "@/lib/format";
import { getUserProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getProductBySlug(slug);
  if (!d) return { title: "Produk tidak ditemukan" };
  const img = mediaUrl(d.product.thumbnail_path);
  return {
    title: d.product.name,
    description: d.product.short_description,
    openGraph: { title: d.product.name, description: d.product.short_description, images: img ? [img] : undefined },
  };
}

export default async function ProductDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProductBySlug(slug);
  if (!data) notFound();
  const { product, images, previewPdf } = data;

  const [related, { user }] = await Promise.all([getRelated(product), getUserProfile()]);
  let owned = false;
  if (user) {
    const supabase = await createClient();
    const { data: ok } = await supabase.rpc("owns_product", { pid: product.id });
    owned = Boolean(ok);
  }

  const discounted = product.original_price && product.original_price > product.price;
  const gallery = [product.thumbnail_path, ...images.map((i) => i.path)].filter(Boolean) as string[];
  const video = mediaUrl(product.video_path);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description,
    image: gallery.map((g) => mediaUrl(g)),
    brand: { "@type": "Brand", name: "Karya Layar" },
    offers: { "@type": "Offer", priceCurrency: "IDR", price: product.price, availability: "https://schema.org/InStock" },
  };

  return (
    <div className="wrap py-10 md:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <nav className="mb-8 text-sm text-mute" aria-label="Breadcrumb">
        <Link href="/produk" >Produk</Link>
        {product.categories && (
          <> / <Link href={`/produk?kategori=${product.categories.slug}`} >{product.categories.name}</Link></>
        )}
      </nav>

      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Gallery name={product.name} paths={gallery} />
          {video && (
            <video src={video} controls preload="metadata" className="mt-4 w-full border border-line" />
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24">
            <p className="text-sm text-mute">{product.categories?.name ?? "Template"}</p>
            <h1 className="mt-2 font-display text-4xl font-bold leading-[1.02] tracking-tight md:text-5xl">{product.name}</h1>
            <p className="mt-5 text-mute">{product.short_description}</p>

            <div className="mt-8 flex items-baseline gap-3 border-t border-line pt-6">
              <span className="font-display text-4xl font-bold">{idr(product.price)}</span>
              {discounted && <span className="text-mute line-through">{idr(product.original_price!)}</span>}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              {owned ? (
                <Link href="/akun/produk" className="btn-accent">Sudah kamu miliki. Buka unduhan</Link>
              ) : (
                <Link href={`/checkout/${product.slug}`} className="btn-accent">Beli sekarang</Link>
              )}
              {product.live_preview_url && (
                <a href={product.live_preview_url} target="_blank" rel="noopener noreferrer" className="btn-line">Live preview</a>
              )}
              {previewPdf && (
                <a href={mediaUrl(previewPdf.path)!} target="_blank" rel="noopener noreferrer" className="btn-line">Lihat preview PDF</a>
              )}
            </div>
            <p className="mt-4 text-xs text-mute">Pembayaran lewat Midtrans. Unduhan terbuka otomatis setelah pembayaran terverifikasi.</p>
          </div>
        </div>
      </div>

      <div className="mt-20 grid gap-12 border-t border-line pt-14 lg:grid-cols-12">
        <section className="lg:col-span-7">
          <h2 className="font-heading text-2xl font-medium">Deskripsi</h2>
          <div className="mt-5 max-w-prose space-y-4 whitespace-pre-line text-mute">{product.description || product.short_description}</div>

          {product.features.length > 0 && (
            <>
              <h2 className="mt-12 font-heading text-2xl font-medium">Fitur</h2>
              <ul className="mt-5 border-t border-line">
                {product.features.map((f) => <li key={f} className="border-b border-line py-3">{f}</li>)}
              </ul>
            </>
          )}
        </section>

        <aside className="space-y-10 lg:col-span-4 lg:col-start-9">
          {product.included_files.length > 0 && (
            <section>
              <h2 className="font-heading text-xl font-medium">File yang kamu dapat</h2>
              <ul className="mt-4 space-y-2 text-mute">{product.included_files.map((f) => <li key={f}>{f}</li>)}</ul>
            </section>
          )}
          {product.compatibility && (
            <section>
              <h2 className="font-heading text-xl font-medium">Kompatibilitas</h2>
              <p className="mt-4 whitespace-pre-line text-mute">{product.compatibility}</p>
            </section>
          )}
          {product.license && (
            <section>
              <h2 className="font-heading text-xl font-medium">Lisensi</h2>
              <p className="mt-4 whitespace-pre-line text-mute">{product.license}</p>
            </section>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-24 border-t border-line pt-14">
          <h2 className="h-section">Produk terkait</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
}
