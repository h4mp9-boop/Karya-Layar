"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { productSchema, type ProductInput } from "@/lib/validation";
import { FILES_BUCKET, MEDIA_BUCKET, ALLOWED_FILE_EXT, ALLOWED_IMAGE_EXT, ALLOWED_VIDEO_EXT, extOf } from "@/lib/storage";
import { slugify } from "@/lib/format";

export type ActionResult = { error?: string; ok?: string; id?: string };

const bad = (p: string) => p.includes("..") || p.startsWith("/");

function revalidatePublic(slug?: string) {
  revalidatePath("/");
  revalidatePath("/produk");
  if (slug) revalidatePath(`/produk/${slug}`);
  revalidatePath("/admin", "layout");
}

async function removeObjects(admin: ReturnType<typeof createAdminClient>, media: string[], priv: string[]) {
  if (media.length) await admin.storage.from(MEDIA_BUCKET).remove(media);
  if (priv.length) await admin.storage.from(FILES_BUCKET).remove(priv);
}

/** Create or update a product. Files are uploaded straight from the browser to Storage (admin RLS); this saves metadata. */
export async function saveProduct(input: unknown): Promise<ActionResult> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p: ProductInput = parsed.data;

  // Server-side validation of file types and paths (never trust the browser).
  const allPaths = [p.thumbnail_path, p.video_path, ...p.images, ...p.files.map((f) => f.path)].filter(Boolean) as string[];
  if (allPaths.some(bad)) return { error: "Path file tidak valid." };
  if (p.thumbnail_path && !ALLOWED_IMAGE_EXT.includes(extOf(p.thumbnail_path))) return { error: "Thumbnail harus berupa gambar (JPG, PNG, WEBP, AVIF)." };
  if (p.images.some((i) => !ALLOWED_IMAGE_EXT.includes(extOf(i)))) return { error: "Gambar preview harus berupa JPG, PNG, WEBP, atau AVIF." };
  if (p.video_path && !ALLOWED_VIDEO_EXT.includes(extOf(p.video_path))) return { error: "Video preview harus MP4 atau WEBM." };
  if (p.files.some((f) => !ALLOWED_FILE_EXT.includes(extOf(f.file_name)))) return { error: "Format file tidak didukung. Gunakan ZIP, PDF, FIG, DOCX, atau PPTX." };
  if (p.files.filter((f) => f.kind === "main").length > 1) return { error: "Hanya boleh satu file template utama." };
  if (p.files.filter((f) => f.kind === "preview_pdf").length > 1) return { error: "Hanya boleh satu preview PDF." };
  if (p.original_price !== null && p.original_price < p.price) return { error: "Harga asli harus lebih besar atau sama dengan harga jual." };
  if (p.status === "published" && !p.files.some((f) => f.kind === "main")) return { error: "Unggah file template utama sebelum mempublikasikan produk." };

  const admin = createAdminClient();
  const isNew = !p.id || !(await admin.from("products").select("id").eq("id", p.id).maybeSingle()).data;
  const id = p.id ?? crypto.randomUUID();

  const row = {
    slug: p.slug, name: p.name, category_id: p.category_id,
    short_description: p.short_description, description: p.description,
    features: p.features, included_files: p.included_files,
    compatibility: p.compatibility, license: p.license,
    price: p.price, original_price: p.original_price, status: p.status,
    thumbnail_path: p.thumbnail_path, video_path: p.video_path, live_preview_url: p.live_preview_url,
  };

  // Snapshot of what was stored before, to clean up replaced/removed files afterwards.
  const [{ data: oldProduct }, { data: oldImages }, { data: oldFiles }] = await Promise.all([
    admin.from("products").select("slug,thumbnail_path,video_path").eq("id", id).maybeSingle(),
    admin.from("product_images").select("path").eq("product_id", id),
    admin.from("product_files").select("path,kind").eq("product_id", id),
  ]);

  const { error } = isNew
    ? await admin.from("products").insert({ id, ...row })
    : await admin.from("products").update(row).eq("id", id);
  if (error) return { error: error.code === "23505" ? "Slug sudah dipakai produk lain." : "Produk gagal disimpan." };

  // Replace image + file rows with the submitted set.
  await admin.from("product_images").delete().eq("product_id", id);
  if (p.images.length) await admin.from("product_images").insert(p.images.map((path, i) => ({ product_id: id, path, sort_order: i })));

  await admin.from("product_files").delete().eq("product_id", id);
  if (p.files.length) {
    await admin.from("product_files").insert(
      p.files.map((f) => ({ product_id: id, kind: f.kind, path: f.path, file_name: f.file_name, size_bytes: f.size_bytes }))
    );
  }

  // Delete storage objects that are no longer referenced by this product.
  const keepMedia = new Set([p.thumbnail_path, p.video_path, ...p.images, ...p.files.filter((f) => f.kind === "preview_pdf").map((f) => f.path)].filter(Boolean) as string[]);
  const keepPriv = new Set(p.files.filter((f) => f.kind !== "preview_pdf").map((f) => f.path));
  const dropMedia = [oldProduct?.thumbnail_path, oldProduct?.video_path, ...(oldImages ?? []).map((i) => i.path), ...(oldFiles ?? []).filter((f) => f.kind === "preview_pdf").map((f) => f.path)]
    .filter((x): x is string => Boolean(x) && !keepMedia.has(x as string));
  const dropPriv = (oldFiles ?? []).filter((f) => f.kind !== "preview_pdf").map((f) => f.path).filter((x) => !keepPriv.has(x));
  await removeObjects(admin, dropMedia, dropPriv);

  revalidatePublic(p.slug);
  if (oldProduct?.slug && oldProduct.slug !== p.slug) revalidatePath(`/produk/${oldProduct.slug}`);
  return { ok: "Produk tersimpan.", id };
}

export async function setStatus(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const status = formData.get("status") === "published" ? "published" : "draft";
  const admin = createAdminClient();

  if (status === "published") {
    const { data: main } = await admin.from("product_files").select("id").eq("product_id", id).eq("kind", "main").limit(1);
    if (!main?.length) redirect(`/admin/products/${id}?error=nofile`);
  }
  const { data } = await admin.from("products").update({ status }).eq("id", id).select("slug").single();
  revalidatePublic(data?.slug);
  revalidatePath("/admin/products");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const admin = createAdminClient();

  const [{ data: prod }, { data: imgs }, { data: files }, { count: sold }] = await Promise.all([
    admin.from("products").select("slug,thumbnail_path,video_path").eq("id", id).maybeSingle(),
    admin.from("product_images").select("path").eq("product_id", id),
    admin.from("product_files").select("path,kind").eq("product_id", id),
    admin.from("order_items").select("id", { count: "exact", head: true }).eq("product_id", id),
  ]);
  if (!prod) return;

  // Buyers keep their paid entitlement only while files exist, so protect sold products.
  if ((sold ?? 0) > 0) redirect(`/admin/products?error=sold`);

  await admin.from("products").delete().eq("id", id);
  await removeObjects(
    admin,
    [prod.thumbnail_path, prod.video_path, ...(imgs ?? []).map((i) => i.path), ...(files ?? []).filter((f) => f.kind === "preview_pdf").map((f) => f.path)].filter(Boolean) as string[],
    (files ?? []).filter((f) => f.kind !== "preview_pdf").map((f) => f.path)
  );
  revalidatePublic(prod.slug);
  revalidatePath("/admin/products");
}

export async function duplicateProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const admin = createAdminClient();

  const { data: src } = await admin.from("products").select("*").eq("id", id).single();
  if (!src) return;
  const [{ data: imgs }, { data: files }] = await Promise.all([
    admin.from("product_images").select("*").eq("product_id", id).order("sort_order"),
    admin.from("product_files").select("*").eq("product_id", id),
  ]);

  const newId = crypto.randomUUID();
  // copy the object so deleting one product never removes the other's files
  const copy = async (bucket: string, path: string | null) => {
    if (!path) return null;
    const target = `${newId}/${path.split("/").slice(1).join("/") || path}`;
    const { error } = await admin.storage.from(bucket).copy(path, target);
    return error ? null : target;
  };

  let slug = `${src.slug}-salinan`;
  for (let n = 2; (await admin.from("products").select("id").eq("slug", slug).maybeSingle()).data; n++) slug = `${src.slug}-salinan-${n}`;

  const { id: _drop, created_at: _c, updated_at: _u, ...rest } = src;
  void _drop; void _c; void _u;
  await admin.from("products").insert({
    ...rest, id: newId, slug, name: `${src.name} (Salinan)`, status: "draft",
    thumbnail_path: await copy(MEDIA_BUCKET, src.thumbnail_path),
    video_path: await copy(MEDIA_BUCKET, src.video_path),
  });
  for (const i of imgs ?? []) {
    const path = await copy(MEDIA_BUCKET, i.path);
    if (path) await admin.from("product_images").insert({ product_id: newId, path, sort_order: i.sort_order });
  }
  for (const f of files ?? []) {
    const path = await copy(f.kind === "preview_pdf" ? MEDIA_BUCKET : FILES_BUCKET, f.path);
    if (path) await admin.from("product_files").insert({ product_id: newId, kind: f.kind, path, file_name: f.file_name, size_bytes: f.size_bytes });
  }
  revalidatePath("/admin/products");
  redirect(`/admin/products/${newId}`);
}

// ---------- Categories ----------
export async function saveCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) redirect("/admin/categories?error=name");
  const slug = slugify(String(formData.get("slug") || name));
  const parent = String(formData.get("parent_id") ?? "");
  const row = { name, slug, parent_id: parent && parent !== id ? parent : null, sort_order: Number(formData.get("sort_order") ?? 0) || 0 };

  const admin = createAdminClient();
  const { error } = id ? await admin.from("categories").update(row).eq("id", id) : await admin.from("categories").insert(row);
  if (error) redirect("/admin/categories?error=slug");
  revalidatePublic();
  revalidatePath("/admin/categories");
}

export async function deleteCategory(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id"));
  const admin = createAdminClient();
  const { count } = await admin.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
  if ((count ?? 0) > 0) redirect("/admin/categories?error=inuse");
  await admin.from("categories").delete().eq("id", id);
  revalidatePublic();
  revalidatePath("/admin/categories");
}

// ---------- Settings & messages ----------
export async function saveSettings(_: ActionResult, fd: FormData): Promise<ActionResult> {
  await requireAdmin();
  const keys = ["whatsapp", "email", "instagram", "behance", "dribbble"];
  const rows = keys.map((key) => ({ key, value: String(fd.get(key) ?? "").trim().slice(0, 300) }));
  if (rows.find((r) => r.key === "whatsapp")!.value && !/^\d{8,15}$/.test(rows.find((r) => r.key === "whatsapp")!.value))
    return { error: "Nomor WhatsApp hanya angka dengan kode negara, mis. 6281234567890." };
  const { error } = await createAdminClient().from("site_settings").upsert(rows);
  if (error) return { error: "Pengaturan gagal disimpan." };
  revalidatePath("/", "layout");
  return { ok: "Pengaturan tersimpan." };
}

export async function deleteMessage(formData: FormData) {
  await requireAdmin();
  await createAdminClient().from("contact_messages").delete().eq("id", String(formData.get("id")));
  revalidatePath("/admin/settings");
}
