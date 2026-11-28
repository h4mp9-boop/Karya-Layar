import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { portfolio, portfolioCategories } from "@/content/portfolio";

export const metadata: Metadata = {
  title: "Portofolio",
  description: "Proyek dan studi kasus pilihan dari Karya Layar.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ kategori?: string }> }) {
  const { kategori } = await searchParams;
  const active = portfolioCategories.find((c) => c === kategori) ?? "Semua";
  const items = active === "Semua" ? portfolio : portfolio.filter((p) => p.category === active);

  return (
    <>
      <PageHead title="Portofolio" lead="Proyek pilihan beserta studi kasusnya." />

      <section className="section">
        <div className="wrap">
          <div className="flex flex-wrap gap-2" aria-label="Kategori proyek">
            {portfolioCategories.map((c) => (
              <Link
                key={c}
                href={c === "Semua" ? "/portofolio" : `/portofolio?kategori=${encodeURIComponent(c)}`}
                className={`border px-3 py-1.5 text-sm ${c === active ? "border-accent bg-accent text-[var(--on-accent)]" : "border-line text-mute"}`}
              >
                {c}
              </Link>
            ))}
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {items.map((p) => (
              <article key={p.slug} className="box p-6">
                <p className="text-sm text-mute">{p.category}, {p.year}</p>
                <h2 className="h2 mt-2"><a href={`#${p.slug}`}>{p.title}</a></h2>
                <p className="mt-3 text-mute">{p.summary}</p>
                <p className="mt-4 text-sm text-mute">Alat: {p.tools.join(", ")}</p>
              </article>
            ))}
          </div>

          <h2 className="h2 mt-20">Studi kasus</h2>
          <div className="mt-8 divide-y divide-line border-y border-line">
            {items.map((p) => (
              <article key={p.slug} id={p.slug} className="grid gap-8 py-10 md:grid-cols-12">
                <div className="md:col-span-4">
                  <h3 className="h2">{p.title}</h3>
                  <dl className="mt-4 space-y-2 text-sm">
                    <div><dt className="text-mute">Klien</dt><dd>{p.client}</dd></div>
                    <div><dt className="text-mute">Lokasi</dt><dd>{p.location}</dd></div>
                    <div><dt className="text-mute">Tahun</dt><dd>{p.year}</dd></div>
                    <div><dt className="text-mute">Hasil kerja</dt><dd>{p.deliverables.join(", ")}</dd></div>
                  </dl>
                </div>
                <div className="space-y-6 md:col-span-8">
                  <div>
                    <h4 className="h3">Gambaran proyek</h4>
                    <p className="mt-2 text-mute">{p.overview}</p>
                  </div>
                  <div>
                    <h4 className="h3">Tujuan</h4>
                    <ul className="mt-2 list-disc space-y-1 pl-5 text-mute">{p.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
                  </div>
                  <div>
                    <h4 className="h3">Proses</h4>
                    <ul className="mt-2 space-y-2 text-mute">
                      {p.process.map((s) => <li key={s.title}><span className="text-fg">{s.title}.</span> {s.text}</li>)}
                    </ul>
                  </div>
                  <div>
                    <h4 className="h3">Hasil</h4>
                    <dl className="mt-2 grid grid-cols-3 gap-4">
                      {p.results.map((r) => (
                        <div key={r.label} className="border border-line p-3">
                          <dd className="font-heading text-xl">{r.value}</dd>
                          <dt className="text-xs text-mute">{r.label}</dt>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
