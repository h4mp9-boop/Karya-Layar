import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";

const items = [
  { href: "/akun", label: "Ringkasan" },
  { href: "/akun/produk", label: "Produk saya" },
  { href: "/akun/pesanan", label: "Riwayat pembelian" },
  { href: "/akun/profil", label: "Edit profil" },
  { href: "/akun/ubah-password", label: "Ubah kata sandi" },
];

export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <div className="wrap grid gap-10 py-12 md:grid-cols-12">
      <aside className="md:col-span-3">
        <h2 className="h3 mb-4">Akun saya</h2>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Akun">
          {items.map((i) => <Link key={i.href} href={i.href}>{i.label}</Link>)}
          <form action={logout} className="mt-4 border-t border-line pt-4">
            <button className="text-mute">Keluar</button>
          </form>
        </nav>
      </aside>
      <div className="md:col-span-9">{children}</div>
    </div>
  );
}
