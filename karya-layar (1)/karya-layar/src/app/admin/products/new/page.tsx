import type { Metadata } from "next";
import ProductForm from "@/components/admin/ProductForm";
import { getCategories } from "@/lib/data";

export const metadata: Metadata = { title: "Tambah produk" };

export default async function Page() {
  const categories = await getCategories();
  return (
    <>
      <h1 className="h1 mb-8">Tambah produk</h1>
      <ProductForm categories={categories} />
    </>
  );
}
