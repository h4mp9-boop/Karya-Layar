"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { saveProduct } from "@/app/admin/actions";
import { slugify, idr, bytes } from "@/lib/format";
import { FILES_BUCKET, MEDIA_BUCKET, ALLOWED_FILE_EXT, ALLOWED_IMAGE_EXT, ALLOWED_VIDEO_EXT, extOf, safeName, mediaUrl } from "@/lib/storage";
import type { Category, FileKind, Product, ProductFile, ProductImage } from "@/lib/types";

type FileItem = { id?: string; kind: FileKind; path: string; file_name: string; size_bytes: number };

const kindInfo: Record<FileKind, { label: string; hint: string; multiple: boolean; bucket: string }> = {
  main: { label: "File template utama", hint: "ZIP, FIG, PPTX, DOCX, atau PDF. Satu file.", multiple: false, bucket: FILES_BUCKET },
  additional: { label: "File tambahan", hint: "Aset pendukung, font, ikon, dan sebagainya.", multiple: true, bucket: FILES_BUCKET },
  documentation: { label: "Dokumentasi", hint: "Panduan penggunaan (PDF atau DOCX).", multiple: true, bucket: FILES_BUCKET },
  preview_pdf: { label: "Preview PDF", hint: "Tampil publik di halaman produk. Satu file PDF.", multiple: false, bucket: MEDIA_BUCKET },
};

export default function ProductForm({
  categories, product, images: initialImages = [], files: initialFiles = [],
}: { categories: Category[]; product?: Product; images?: ProductImage[]; files?: ProductFile[] }) {
  const router = useRouter();
  const supabase = useRef(createClient()).current;
  const [pending, start] = useTransition();
  const productId = useRef(product?.id ?? crypto.randomUUID()).current;

  const [name, setName] = useState(product?.name ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));
  const [categoryId, setCategoryId] = useState(product?.category_id ?? "");
  const [shortDescription, setShort] = useState(product?.short_description ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [features, setFeatures] = useState((product?.features ?? []).join("\n"));
  const [included, setIncluded] = useState((product?.included_files ?? []).join("\n"));
  const [compatibility, setCompat] = useState(product?.compatibility ?? "");
  const [license, setLicense] = useState(product?.license ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [originalPrice, setOriginalPrice] = useState(product?.original_price ? String(product.original_price) : "");
  const [status, setStatus] = useState<"draft" | "published">(product?.status ?? "draft");
  const [livePreview, setLivePreview] = useState(product?.live_preview_url ?? "");

  const [thumb, setThumb] = useState<string | null>(product?.thumbnail_path ?? null);
  const [images, setImages] = useState<string[]>(initialImages.map((i) => i.path));
  const [video, setVideo] = useState<string | null>(product?.video_path ?? null);
  const [files, setFiles] = useState<FileItem[]>(initialFiles.map((f) => ({ id: f.id, kind: f.kind, path: f.path, file_name: f.file_name, size_bytes: f.size_bytes })));

  const [uploading, setUploading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);

  const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

  async function upload(bucket: string, file: File, label: string, allowed: string[]) {
    const ext = extOf(file.name);
    if (!allowed.includes(ext)) throw new Error(`Format .${ext || "?"} tidak didukung. Gunakan: ${allowed.join(", ")}.`);
    const path = `${productId}/${label}-${Date.now()}-${safeName(file.name)}`;
    setUploading(file.name);
    const { error } = await supabase.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type || undefined });
    setUploading(null);
    if (error) throw new Error(`Gagal mengunggah ${file.name}: ${error.message}`);
    return path;
  }

  const guard = async (fn: () => Promise<void>) => {
    setError(null); setOk(null);
    try { await fn(); } catch (e) { setUploading(null); setError(e instanceof Error ? e.message : "Terjadi kesalahan."); }
  };

  const onThumb = (f?: File | null) => f && guard(async () => setThumb(await upload(MEDIA_BUCKET, f, "thumb", ALLOWED_IMAGE_EXT)));
  const onImages = (list: FileList | null) => list && guard(async () => {
    const added: string[] = [];
    for (const f of Array.from(list)) added.push(await upload(MEDIA_BUCKET, f, "preview", ALLOWED_IMAGE_EXT));
    setImages((x) => [...x, ...added]);
  });
  const onVideo = (f?: File | null) => f && guard(async () => setVideo(await upload(MEDIA_BUCKET, f, "video", ALLOWED_VIDEO_EXT)));
  const onFiles = (kind: FileKind, list: FileList | null) => list && guard(async () => {
    const info = kindInfo[kind];
    const allowed = kind === "preview_pdf" ? ["pdf"] : ALLOWED_FILE_EXT;
    const added: FileItem[] = [];
    for (const f of Array.from(list)) {
      added.push({ kind, path: await upload(info.bucket, f, kind, allowed), file_name: f.name, size_bytes: f.size });
    }
    setFiles((cur) => (info.multiple ? [...cur, ...added] : [...cur.filter((x) => x.kind !== kind), ...added.slice(0, 1)]));
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setOk(null);
    if (uploading) return setError("Tunggu unggahan selesai.");
    start(async () => {
      const res = await saveProduct({
        id: productId, name, slug: slug || slugify(name), category_id: categoryId,
        short_description: shortDescription, description,
        features: lines(features), included_files: lines(included),
        compatibility, license,
        price: price === "" ? NaN : Number(price), original_price: originalPrice === "" ? null : Number(originalPrice),
        status, live_preview_url: livePreview.trim() === "" ? null : livePreview.trim(),
        thumbnail_path: thumb, video_path: video, images,
        files: files.map(({ kind, path, file_name, size_bytes }) => ({ kind, path, file_name, size_bytes })),
      });
      if (res.error) return setError(res.error);
      setOk("Produk tersimpan dan sudah tersinkron dengan katalog publik.");
      if (!product) router.replace(`/admin/products/${productId}`);
      else router.refresh();
    });
  }

  // parent categories first, children indented
  const options = categories
    .filter((c) => !c.parent_id)
    .flatMap((p) => [p, ...categories.filter((c) => c.parent_id === p.id)])
    .concat(categories.filter((c) => c.parent_id && !categories.some((p) => p.id === c.parent_id)));

  return (
    <form onSubmit={submit} className="space-y-12">
      <section className="space-y-5">
        <h2 className="h2">Informasi produk</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Nama produk</label>
            <input id="name" className="field" required value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} />
          </div>
          <div>
            <label className="label" htmlFor="slug">Slug (alamat halaman)</label>
            <input id="slug" className="field" required value={slug} onChange={(e) => { setSlugTouched(true); setSlug(slugify(e.target.value)); }} />
            <p className="mt-1 text-xs text-mute">/produk/{slug || "slug-produk"}</p>
          </div>
          <div>
            <label className="label" htmlFor="cat">Kategori</label>
            <select id="cat" className="field" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Pilih kategori</option>
              {options.map((c) => <option key={c.id} value={c.id}>{c.parent_id ? `— ${c.name}` : c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="status">Status</label>
            <select id="status" className="field" value={status} onChange={(e) => setStatus(e.target.value as "draft" | "published")}>
              <option value="draft">Draf (tidak tampil publik)</option>
              <option value="published">Terbit (tampil di katalog)</option>
            </select>
          </div>
        </div>
        <div>
          <label className="label" htmlFor="short">Deskripsi singkat</label>
          <input id="short" className="field" required maxLength={240} value={shortDescription} onChange={(e) => setShort(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Deskripsi lengkap</label>
          <textarea id="desc" className="field" rows={7} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="features">Fitur produk (satu per baris)</label>
            <textarea id="features" className="field" rows={6} value={features} onChange={(e) => setFeatures(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="included">File yang didapat pembeli (satu per baris)</label>
            <textarea id="included" className="field" rows={6} value={included} onChange={(e) => setIncluded(e.target.value)} placeholder="Template.fig&#10;Panduan.pdf" />
          </div>
          <div>
            <label className="label" htmlFor="compat">Kompatibilitas</label>
            <textarea id="compat" className="field" rows={3} value={compatibility} onChange={(e) => setCompat(e.target.value)} placeholder="Figma, Microsoft Word 2016+, dst." />
          </div>
          <div>
            <label className="label" htmlFor="license">Lisensi</label>
            <textarea id="license" className="field" rows={3} value={license} onChange={(e) => setLicense(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="live">URL live preview (opsional)</label>
          <input id="live" type="url" className="field" placeholder="https://" value={livePreview} onChange={(e) => setLivePreview(e.target.value)} />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="h2">Harga (Rupiah)</h2>
        <p className="text-sm text-mute">Harga diatur bebas untuk setiap produk, tidak terikat kategori.</p>
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="label" htmlFor="price">Harga jual</label>
            <input id="price" type="number" inputMode="numeric" min={0} step={1} required className="field" value={price} onChange={(e) => setPrice(e.target.value)} />
            <p className="mt-1 text-xs text-mute">{price !== "" && !Number.isNaN(Number(price)) ? idr(Number(price)) : "Contoh: 100000"}</p>
          </div>
          <div>
            <label className="label" htmlFor="orig">Harga asli sebelum diskon (opsional)</label>
            <input id="orig" type="number" inputMode="numeric" min={0} step={1} className="field" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} />
            <p className="mt-1 text-xs text-mute">{originalPrice !== "" && !Number.isNaN(Number(originalPrice)) ? idr(Number(originalPrice)) : "Kosongkan bila tanpa diskon"}</p>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="h2">Tampilan produk</h2>
        <div>
          <label className="label" htmlFor="thumb">Thumbnail utama</label>
          <input id="thumb" type="file" accept="image/*" onChange={(e) => onThumb(e.target.files?.[0])} className="text-sm" />
          {thumb && (
            <div className="mt-3 flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={mediaUrl(thumb)!} alt="Thumbnail" className="h-24 w-32 border border-line object-cover" />
              <button type="button" className="btn-line btn-sm" onClick={() => setThumb(null)}>Hapus</button>
            </div>
          )}
        </div>
        <div>
          <label className="label" htmlFor="imgs">Gambar preview tambahan</label>
          <input id="imgs" type="file" accept="image/*" multiple onChange={(e) => { onImages(e.target.files); e.target.value = ""; }} className="text-sm" />
          {images.length > 0 && (
            <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
              {images.map((p) => (
                <li key={p} className="border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={mediaUrl(p)!} alt="" className="aspect-[4/3] w-full object-cover" />
                  <button type="button" className="w-full border-t border-line py-1 text-xs text-mute" onClick={() => setImages((x) => x.filter((i) => i !== p))}>Hapus</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <label className="label" htmlFor="video">Video preview (opsional, MP4 atau WEBM)</label>
          <input id="video" type="file" accept="video/mp4,video/webm" onChange={(e) => onVideo(e.target.files?.[0])} className="text-sm" />
          {video && (
            <p className="mt-2 text-sm">{video.split("/").pop()} <button type="button" className="ml-2 text-mute underline" onClick={() => setVideo(null)}>Hapus</button></p>
          )}
        </div>
      </section>

      <section className="space-y-6">
        <h2 className="h2">File produk</h2>
        <p className="text-sm text-mute">File template disimpan di penyimpanan privat dan hanya terbuka untuk pembeli yang pembayarannya sudah terverifikasi. Mengunggah file baru lalu menyimpan akan menggantikan file lama.</p>
        {(Object.keys(kindInfo) as FileKind[]).map((kind) => {
          const info = kindInfo[kind];
          const list = files.filter((f) => f.kind === kind);
          return (
            <div key={kind}>
              <label className="label" htmlFor={`f-${kind}`}>{info.label}</label>
              <input
                id={`f-${kind}`} type="file" multiple={info.multiple}
                accept={kind === "preview_pdf" ? ".pdf" : ALLOWED_FILE_EXT.map((e) => `.${e}`).join(",")}
                onChange={(e) => { onFiles(kind, e.target.files); e.target.value = ""; }} className="text-sm"
              />
              <p className="mt-1 text-xs text-mute">{info.hint}</p>
              {list.length > 0 && (
                <ul className="mt-3 divide-y divide-line border border-line text-sm">
                  {list.map((f) => (
                    <li key={f.path} className="flex items-center justify-between gap-3 px-3 py-2">
                      <span className="min-w-0 truncate">{f.file_name} <span className="text-mute">({bytes(f.size_bytes)})</span></span>
                      <button type="button" className="shrink-0 text-mute underline" onClick={() => setFiles((x) => x.filter((i) => i.path !== f.path))}>Hapus</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </section>

      <div className="border-t border-line pt-6">
        {uploading && <p role="status" className="mb-4 text-sm text-mute">Mengunggah {uploading}…</p>}
        {error && <p role="alert" className="mb-4 border border-red-500 p-3 text-sm text-red-400">{error}</p>}
        {ok && <p role="status" className="mb-4 border border-accent p-3 text-sm text-accent">{ok}</p>}
        <div className="flex flex-wrap gap-3">
          <button disabled={pending || Boolean(uploading)} className="btn-accent">{pending ? "Menyimpan…" : product ? "Simpan perubahan" : "Simpan produk"}</button>
          <button type="button" className="btn-line" onClick={() => router.push("/admin/products")}>Kembali ke daftar</button>
        </div>
      </div>
    </form>
  );
}
