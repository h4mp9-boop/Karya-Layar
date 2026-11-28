import Link from "next/link";
import { getSettings } from "@/lib/data";

export default async function Footer() {
  const s = await getSettings();
  return (
    <footer className="border-t border-line bg-surface">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <p className="font-display text-2xl font-bold">Karya Layar<span className="text-accent">.</span></p>
          <p className="mt-2 text-mute">Design. Create. Inspire.</p>
          <p className="mt-4 max-w-xs text-sm text-mute">Studio kreatif digital independen. Seluruh produk dibuat dan dijual langsung oleh kami.</p>
        </div>
        <div className="grid grid-cols-2 gap-10 text-sm md:col-span-7 md:grid-cols-3">
          <div>
            <p className="mb-4 text-mute">Jelajahi</p>
            <ul className="space-y-2">
              <li><Link href="/produk" >Produk</Link></li>
              <li><Link href="/layanan" >Layanan</Link></li>
              <li><Link href="/portofolio" >Portofolio</Link></li>
              <li><Link href="/tentang" >Tentang</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-4 text-mute">Hubungi</p>
            <ul className="space-y-2">
              {s.email && <li><a href={`mailto:${s.email}`} >{s.email}</a></li>}
              {s.whatsapp && <li><a href={`https://wa.me/${s.whatsapp}`} >WhatsApp</a></li>}
              <li><Link href="/kontak" >Formulir kontak</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-4 text-mute">Sosial media</p>
            <ul className="space-y-2">
              {s.instagram && <li><a href={s.instagram} >Instagram</a></li>}
              {s.behance && <li><a href={s.behance} >Behance</a></li>}
              {s.dribbble && <li><a href={s.dribbble} >Dribbble</a></li>}
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="wrap flex flex-col justify-between gap-2 py-6 text-xs text-mute md:flex-row">
          <p>© {new Date().getFullYear()} Karya Layar. Semua hak dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}
