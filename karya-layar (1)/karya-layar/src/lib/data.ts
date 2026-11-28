import { createClient } from "@/lib/supabase/server";
import type { Category, Product, ProductImage, ProductFile } from "@/lib/types";

const PRODUCT_SELECT = "*, categories(id,name,slug,parent_id)";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("categories").select("*").order("sort_order").order("name");
  return (data ?? []) as Category[];
}

export async function getSettings(): Promise<Record<string, string>> {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("key,value");
  return Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
}

export type SortKey = "terbaru" | "termurah" | "termahal" | "nama";

export async function listProducts(opts: {
  q?: string;
  categorySlug?: string;
  sort?: SortKey;
  page?: number;
  pageSize?: number;
  limit?: number;
}) {
  const supabase = await createClient();
  const pageSize = opts.pageSize ?? 12;
  const page = Math.max(1, opts.page ?? 1);

  let query = supabase.from("products").select(PRODUCT_SELECT, { count: "exact" }).eq("status", "published");

  if (opts.categorySlug) {
    const cats = await getCategories();
    const target = cats.find((c) => c.slug === opts.categorySlug);
    if (target) {
      const ids = [target.id, ...cats.filter((c) => c.parent_id === target.id).map((c) => c.id)];
      query = query.in("category_id", ids);
    } else {
      return { products: [] as Product[], total: 0, pageSize };
    }
  }

  if (opts.q) {
    // strip chars that have meaning in PostgREST filter syntax
    const term = opts.q.replace(/[%,()*]/g, " ").trim().slice(0, 80);
    if (term) query = query.or(`name.ilike.%${term}%,short_description.ilike.%${term}%`);
  }

  switch (opts.sort) {
    case "termurah": query = query.order("price", { ascending: true }); break;
    case "termahal": query = query.order("price", { ascending: false }); break;
    case "nama": query = query.order("name", { ascending: true }); break;
    default: query = query.order("created_at", { ascending: false });
  }

  if (opts.limit) query = query.limit(opts.limit);
  else query = query.range((page - 1) * pageSize, page * pageSize - 1);

  const { data, count } = await query;
  return { products: (data ?? []) as Product[], total: count ?? 0, pageSize };
}

export async function getProductBySlug(slug: string) {
  const supabase = await createClient();
  const { data: product } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!product) return null;

  const [{ data: images }, { data: previewPdf }] = await Promise.all([
    supabase.from("product_images").select("*").eq("product_id", product.id).order("sort_order"),
    supabase.from("product_files").select("*").eq("product_id", product.id).eq("kind", "preview_pdf").limit(1),
  ]);

  return {
    product: product as Product,
    images: (images ?? []) as ProductImage[],
    previewPdf: ((previewPdf ?? [])[0] ?? null) as ProductFile | null,
  };
}

export async function getRelated(product: Product, limit = 3) {
  const supabase = await createClient();
  let q = supabase.from("products").select(PRODUCT_SELECT).eq("status", "published").neq("id", product.id).limit(limit);
  if (product.category_id) q = q.eq("category_id", product.category_id);
  let { data } = await q.order("created_at", { ascending: false });
  if (!data || data.length < limit) {
    const { data: more } = await supabase
      .from("products").select(PRODUCT_SELECT).eq("status", "published").neq("id", product.id)
      .order("created_at", { ascending: false }).limit(limit);
    const seen = new Set((data ?? []).map((p) => p.id));
    data = [...(data ?? []), ...(more ?? []).filter((p) => !seen.has(p.id))].slice(0, limit);
  }
  return (data ?? []) as Product[];
}
