import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/data";
import { createClient } from "@/lib/supabase/server";
import type { Product, ProductFile, ProductImage } from "@/lib/types";

export const metadata: Metadata = { title: "Edit produk" };
export const revalidate = 0;

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supabase = await createClient();
  const [{ data: product }, { data: images }, { data: files }, categories] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("product_images").select("*").eq("product_id", id).order("sort_order"),
    supabase.from("product_files").select("*").eq("product_id", id).order("created_at"),
    getCategories(),
  ]);
  if (!product) notFound();

  return (
    <>
      <h1 className="h1 mb-8">Edit produk</h1>
      {sp.error === "nofile" && <p role="alert" className="mb-6 border border-red-500 p-3 text-sm text-red-400">Unggah file template utama sebelum menerbitkan produk ini.</p>}
      <ProductForm categories={categories} product={product as Product} images={(images ?? []) as ProductImage[]} files={(files ?? []) as ProductFile[]} />
    </>
  );
}
