import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { getProductBySlug } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import { Thumb } from "@/components/ProductCard";
import CheckoutButton from "@/components/CheckoutButton";
import { idr } from "@/lib/format";

export const metadata: Metadata = { title: "Konfirmasi pesanan", robots: { index: false } };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { user } = await requireUser(`/checkout/${slug}`);
  const data = await getProductBySlug(slug);
  if (!data) notFound();
  const { product } = data;

  const supabase = await createClient();
  const { data: owned } = await supabase.rpc("owns_product", { pid: product.id });
  if (owned) redirect("/akun/produk");

  return (
    <div className="wrap max-w-3xl py-12">
      <h1 className="h1">Konfirmasi pesanan</h1>
      <div className="box mt-8 grid gap-6 p-6 sm:grid-cols-3">
        <Thumb product={product} className="border" />
        <div className="sm:col-span-2">
          <p className="text-sm text-mute">{product.categories?.name}</p>
          <h2 className="h2">{product.name}</h2>
          <p className="mt-2 text-sm text-mute">{product.short_description}</p>
        </div>
      </div>

      <dl className="mt-6 space-y-2 border-y border-line py-4">
        <div className="flex justify-between"><dt className="text-mute">Pembeli</dt><dd>{user.email}</dd></div>
        <div className="flex justify-between"><dt className="text-mute">Total pembayaran</dt><dd className="font-heading text-xl">{idr(product.price)}</dd></div>
      </dl>

      <p className="mt-4 text-sm text-mute">
        Kamu akan diarahkan ke halaman pembayaran Midtrans (transfer bank, e-wallet, QRIS, kartu). File terbuka otomatis setelah pembayaran terverifikasi.
      </p>
      <div className="mt-6 space-y-3"><CheckoutButton slug={product.slug} />
        <Link href={`/produk/${product.slug}`} className="btn-line w-full">Batal</Link>
      </div>
    </div>
  );
}
