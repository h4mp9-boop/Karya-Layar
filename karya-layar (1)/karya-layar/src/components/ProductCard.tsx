import Link from "next/link";
import type { Product } from "@/lib/types";
import { mediaUrl } from "@/lib/storage";
import { idr } from "@/lib/format";

export function Thumb({ product, className = "" }: { product: Pick<Product, "name" | "thumbnail_path">; className?: string }) {
  const src = mediaUrl(product.thumbnail_path);
  return (
    <div className={`relative aspect-[4/3] overflow-hidden border-b border-line bg-surface ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={product.name} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <div className="flex h-full items-end p-4">
          <span className="font-display text-5xl font-bold leading-none text-line">{product.name.slice(0, 2)}</span>
        </div>
      )}
    </div>
  );
}

export default function ProductCard({ product }: { product: Product }) {
  const discounted = product.original_price && product.original_price > product.price;
  return (
    <article className="group flex flex-col border border-line bg-ink">
      <Link href={`/produk/${product.slug}`} aria-label={product.name}>
        <Thumb product={product} />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs text-mute">{product.categories?.name ?? "Tanpa kategori"}</p>
        <h3 className="mt-1 font-heading text-lg font-medium leading-snug">
          <Link href={`/produk/${product.slug}`}>{product.name}</Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-mute">{product.short_description}</p>
        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-heading text-lg">{idr(product.price)}</span>
          {discounted && <span className="text-sm text-mute line-through">{idr(product.original_price!)}</span>}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {product.live_preview_url ? (
            <a href={product.live_preview_url} target="_blank" rel="noopener noreferrer" className="btn-line btn-sm">Live preview</a>
          ) : (
            <Link href={`/produk/${product.slug}`} className="btn-line btn-sm">Lihat preview</Link>
          )}
          <Link href={`/produk/${product.slug}`} className="btn-accent btn-sm">Detail produk</Link>
        </div>
      </div>
    </article>
  );
}
