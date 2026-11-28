import Link from "next/link";
import { getUserProfile } from "@/lib/auth";
import { logout } from "@/app/(auth)/actions";

const links = [
  { href: "/produk", label: "Produk" },
  { href: "/layanan", label: "Layanan" },
  { href: "/portofolio", label: "Portofolio" },
  { href: "/tentang", label: "Tentang" },
  { href: "/kontak", label: "Kontak" },
];

export default async function Navbar() {
  const { user, profile } = await getUserProfile();

  const account = user ? (
    <>
      {profile?.role === "admin" && (
        <Link href="/admin" >Admin</Link>
      )}
      <Link href="/akun" >Akun</Link>
      <form action={logout}>
        <button className="text-mute">Keluar</button>
      </form>
    </>
  ) : (
    <>
      <Link href="/masuk" >Masuk</Link>
      <Link href="/daftar" className="btn-accent btn-sm">Daftar</Link>
    </>
  );

  return (
    <header className="border-b border-line bg-ink">
      <div className="wrap flex h-16 items-center justify-between">
        <Link href="/" className="font-display text-lg font-bold tracking-tight">
          Karya Layar<span className="text-accent">.</span>
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-8 text-sm md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-mute">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-5 text-sm md:flex">{account}</div>

        <details className="group relative md:hidden">
          <summary className="cursor-pointer list-none border border-line px-3 py-2 text-sm">Menu</summary>
          <div className="absolute right-0 top-12 w-64 border border-line bg-surface p-5">
            <nav className="flex flex-col gap-4 text-sm">
              {links.map((l) => (
                <Link key={l.href} href={l.href}>{l.label}</Link>
              ))}
              <hr className="border-line" />
              <div className="flex flex-col items-start gap-4">{account}</div>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}
