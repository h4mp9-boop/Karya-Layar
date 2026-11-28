import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { principles, team, vision, mission } from "@/content/studio";

export const metadata: Metadata = {
  title: "Tentang",
  description: "Kenali Karya Layar: filosofi, visi, misi, dan tim studio.",
};

export default function Page() {
  return (
    <>
      <PageHead title="Tentang Karya Layar" lead="Studio kreatif digital independen dari Indonesia." />

      <section className="section border-b border-line">
        <div className="wrap grid gap-8 md:grid-cols-12">
          <h2 className="h2 md:col-span-4">Siapa kami</h2>
          <div className="space-y-4 text-mute md:col-span-8">
            <p>Karya Layar membuat dan menjual desain digital orisinal: template UI website, CV, dan company profile. Kami juga menerima proyek desain khusus.</p>
            <p>Situs ini bukan marketplace. Kami satu-satunya pembuat dan penjual. Setiap produk dirancang, diuji, dan dikelola langsung oleh tim Karya Layar.</p>
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Filosofi studio</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {principles.map((p) => (
              <div key={p.title}>
                <h3 className="h3">{p.title}</h3>
                <p className="mt-2 text-sm text-mute">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="h2">Visi</h2>
            <p className="mt-4 text-mute">{vision}</p>
          </div>
          <div>
            <h2 className="h2">Misi</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-mute">{mission.map((m) => <li key={m}>{m}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section border-b border-line">
        <div className="wrap">
          <h2 className="h2">Tim</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((t) => (
              <article key={t.name} className="box p-5">
                <div className="flex h-14 w-14 items-center justify-center border border-line font-heading text-lg">
                  {t.name.split(" ").map((n) => n[0]).join("")}
                </div>
                <h3 className="h3 mt-4">{t.name}</h3>
                <p className="text-sm text-mute">{t.role}</p>
                <p className="mt-3 text-sm">{t.focus}</p>
                <p className="mt-2 text-sm text-mute">{t.location}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <Link href="/kontak" className="btn-accent">Bicara dengan kami</Link>
        </div>
      </section>
    </>
  );
}
