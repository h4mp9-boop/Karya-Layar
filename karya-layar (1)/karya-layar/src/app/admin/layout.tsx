import Link from "next/link";
import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";

export const metadata: Metadata = { title: { default: "Admin", template: "%s | Admin Karya Layar" }, robots: { index: false, follow: false } };

const nav = [
  { href: "/admin", label: "Ringkasan" },
  { href: "/admin/products", label: "Produk" },
  { href: "/admin/products/new", label: "Tambah produk" },
  { href: "/admin/categories", label: "Kategori" },
  { href: "/admin/orders", label: "Pesanan" },
  { href: "/admin/customers", label: "Pelanggan" },
  { href: "/admin/revenue", label: "Pendapatan" },
  { href: "/admin/settings", label: "Pengaturan" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin(); // defense in depth, on top of middleware
  return (
    <div className="wrap grid gap-8 py-10 md:grid-cols-12">
      <aside className="md:col-span-2">
        <p className="h3 mb-4">Admin</p>
        <nav className="flex flex-row flex-wrap gap-x-4 gap-y-2 text-sm md:flex-col" aria-label="Admin">
          {nav.map((n) => <Link key={n.href} href={n.href}>{n.label}</Link>)}
          <form action={logout} className="md:mt-4 md:border-t md:border-line md:pt-4"><button className="text-mute">Keluar</button></form>
        </nav>
      </aside>
      <div className="min-w-0 md:col-span-10">{children}</div>
    </div>
  );
}
