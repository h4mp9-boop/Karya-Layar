export type Role = "admin" | "customer";
export type ProductStatus = "draft" | "published";
export type OrderStatus = "pending" | "paid" | "failed" | "cancelled";
export type FileKind = "main" | "additional" | "documentation" | "preview_pdf";

export interface Category {
  id: string;
  name: string;
  slug: string;
  parent_id: string | null;
  sort_order: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category_id: string | null;
  short_description: string;
  description: string;
  features: string[];
  included_files: string[];
  compatibility: string;
  license: string;
  price: number;
  original_price: number | null;
  status: ProductStatus;
  thumbnail_path: string | null;
  video_path: string | null;
  live_preview_url: string | null;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "id" | "name" | "slug" | "parent_id"> | null;
}

export interface ProductImage { id: string; product_id: string; path: string; sort_order: number }

export interface ProductFile {
  id: string;
  product_id: string;
  kind: FileKind;
  path: string;
  file_name: string;
  size_bytes: number;
}

export interface Order {
  id: string;
  order_code: string;
  user_id: string;
  status: OrderStatus;
  total: number;
  midtrans_order_id: string | null;
  redirect_url: string | null;
  paid_at: string | null;
  created_at: string;
  order_items?: { id: string; product_id: string | null; product_name: string; price: number }[];
  profiles?: { full_name: string | null; email: string | null } | null;
}

export interface Profile { id: string; full_name: string | null; email: string | null; role: Role; created_at: string }
