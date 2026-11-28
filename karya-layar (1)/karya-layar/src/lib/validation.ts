import { z } from "zod";

const optInt = z.preprocess(
  (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
  z.number().int().min(0).nullable()
);

export const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug hanya huruf kecil, angka, dan tanda hubung"),
  category_id: z.string().uuid("Pilih kategori"),
  short_description: z.string().trim().min(5, "Deskripsi singkat wajib diisi").max(240),
  description: z.string().trim().max(10000).default(""),
  features: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  included_files: z.array(z.string().trim().min(1).max(200)).max(30).default([]),
  compatibility: z.string().trim().max(600).default(""),
  license: z.string().trim().max(1000).default(""),
  price: z.coerce.number().int("Harga harus bilangan bulat (Rupiah)").min(0).max(1_000_000_000),
  original_price: optInt,
  status: z.enum(["draft", "published"]),
  live_preview_url: z.preprocess((v) => (v === "" ? null : v), z.string().url("URL preview tidak valid").nullable()),
  thumbnail_path: z.string().max(500).nullable(),
  video_path: z.string().max(500).nullable(),
  images: z.array(z.string().max(500)).max(12).default([]),
  files: z
    .array(
      z.object({
        id: z.string().uuid().optional(),
        kind: z.enum(["main", "additional", "documentation", "preview_pdf"]),
        path: z.string().min(1).max(500),
        file_name: z.string().min(1).max(255),
        size_bytes: z.number().int().min(0),
      })
    )
    .max(30)
    .default([]),
});
export type ProductInput = z.infer<typeof productSchema>;

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(2, "Nama lengkap wajib diisi").max(100),
    email: z.string().trim().toLowerCase().email("Email tidak valid"),
    password: z.string().min(8, "Kata sandi minimal 8 karakter").max(72),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "Konfirmasi kata sandi tidak cocok" });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Nama wajib diisi").max(100),
  email: z.string().trim().email("Email tidak valid"),
  message: z.string().trim().min(10, "Pesan minimal 10 karakter").max(4000),
});
