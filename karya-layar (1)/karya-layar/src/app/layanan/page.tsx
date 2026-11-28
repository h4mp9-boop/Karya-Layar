import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { services, packages, process, faqs } from "@/content/studio";
import { idr } from "@/lib/format";

export const metadata: Metadata = {
  title: "Layanan",
  description: "Layanan desain UI website, UI/UX produk, landing page, dan desain grafis dari Karya Layar.",
};

export default function Page() {
  return (
    <>
      <PageHead
        title="Layanan"
        lead="Selain template siap pakai, kami menerima pekerjaan desain khusus untuk bisnis dan tim produk."
      />

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Kategori layanan</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {services.map((s) => (
              <article key={s.id} id={s.id} className="grid gap-6 py-8 md:grid-cols-12">
                <div className="md:col-span-4">
                  <h3 className="h3">{s.title}</h3>
                  <p className="mt-2 text-sm text-mute">Mulai dari {idr(s.startingPrice)}</p>
                  <p className="text-sm text-mute">Durasi: {s.timeline}</p>
                </div>
                <div className="md:col-span-8">
                  <p>{s.fullDesc}</p>
                  <p className="mt-3 text-sm text-mute">Cocok untuk: {s.idealFor}</p>
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-mute">
                    {s.deliverables.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Alur kerja</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-5">
            {process.map((p, i) => (
              <li key={p.title}>
                <h3 className="h3">Tahap {i + 1}: {p.title}</h3>
                <p className="mt-2 text-sm text-mute">{p.detail}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Paket dan harga</h2>
          <p className="mt-3 max-w-2xl text-mute">Harga dalam Rupiah. Biaya akhir menyesuaikan ruang lingkup dan akan kami konfirmasi setelah konsultasi.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {packages.map((p) => (
              <article key={p.name} className={`box flex flex-col p-6 ${p.featured ? "border-accent" : ""}`}>
                {p.featured && <p className="mb-2 text-sm text-accent">Paling sering dipilih</p>}
                <h3 className="h3">{p.name}</h3>
                <p className="mt-3 font-display text-3xl font-bold">{idr(p.price)}</p>
                <p className="text-sm text-mute">{p.cadence}</p>
                <p className="mt-4 text-sm text-mute">{p.desc}</p>
                <ul className="mt-4 flex-1 list-disc space-y-1 pl-5 text-sm">
                  {p.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
                <Link href="/kontak" className={`mt-6 ${p.featured ? "btn-accent" : "btn-line"}`}>Tanya paket ini</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap max-w-3xl">
          <h2 className="h2">Pertanyaan yang sering diajukan</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="py-4">
                <summary className="cursor-pointer font-heading font-medium">{f.q}</summary>
                <p className="mt-3 text-mute">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap box p-8 md:p-12">
          <h2 className="h2">Siap memulai proyek?</h2>
          <p className="mt-3 max-w-xl text-mute">Kirim ringkasan kebutuhanmu. Kami balas dalam 1 sampai 2 hari kerja.</p>
          <Link href="/kontak" className="btn-accent mt-6">Hubungi kami</Link>
        </div>
      </section>
    </>
  );
}
