import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ContactForm from "@/components/ContactForm";
import { getSettings } from "@/lib/data";

export const metadata: Metadata = { title: "Kontak", description: "Hubungi Karya Layar lewat formulir, WhatsApp, atau email." };
export const revalidate = 0;

export default async function Page() {
  const s = await getSettings();
  return (
    <>
      <PageHead title="Kontak" lead="Ceritakan kebutuhanmu. Kami balas dalam 1 sampai 2 hari kerja." />
      <section className="section">
        <div className="wrap grid gap-12 md:grid-cols-12">
          <div className="md:col-span-7"><ContactForm /></div>
          <aside className="space-y-6 md:col-span-4 md:col-start-9">
            {s.whatsapp && (
              <div>
                <h2 className="h3">WhatsApp</h2>
                <a href={`https://wa.me/${s.whatsapp}`} className="text-mute underline underline-offset-4">+{s.whatsapp}</a>
              </div>
            )}
            {s.email && (
              <div>
                <h2 className="h3">Email</h2>
                <a href={`mailto:${s.email}`} className="text-mute underline underline-offset-4">{s.email}</a>
              </div>
            )}
            <div>
              <h2 className="h3">Sosial media</h2>
              <ul className="mt-1 space-y-1 text-mute">
                {s.instagram && <li><a href={s.instagram} className="underline underline-offset-4">Instagram</a></li>}
                {s.behance && <li><a href={s.behance} className="underline underline-offset-4">Behance</a></li>}
                {s.dribbble && <li><a href={s.dribbble} className="underline underline-offset-4">Dribbble</a></li>}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
