-- Optional: starter categories (admins can add/rename/delete more in the dashboard).
insert into public.categories (name, slug, sort_order) values
  ('Website UI', 'website-ui', 1),
  ('CV Templates', 'cv-templates', 2),
  ('Company Profile', 'company-profile', 3)
on conflict (slug) do nothing;

insert into public.categories (name, slug, parent_id, sort_order)
select v.name, v.slug, p.id, v.ord from (values
  ('Landing Page Design','landing-page-design','website-ui',1),
  ('Business Website UI','business-website-ui','website-ui',2),
  ('Portfolio Website UI','portfolio-website-ui','website-ui',3),
  ('E-commerce Website UI','ecommerce-website-ui','website-ui',4),
  ('Dashboard UI','dashboard-ui','website-ui',5),
  ('Other Website UI Projects','other-website-ui','website-ui',6),
  ('Professional CV','professional-cv','cv-templates',1),
  ('Modern CV','modern-cv','cv-templates',2),
  ('Creative CV','creative-cv','cv-templates',3),
  ('Minimalist CV','minimalist-cv','cv-templates',4),
  ('ATS-Friendly CV','ats-friendly-cv','cv-templates',5),
  ('Corporate Company Profile','corporate-company-profile','company-profile',1),
  ('Business Company Profile','business-company-profile','company-profile',2),
  ('Creative Agency Profile','creative-agency-profile','company-profile',3),
  ('Startup Company Profile','startup-company-profile','company-profile',4),
  ('Company Presentation','company-presentation','company-profile',5)
) as v(name, slug, parent, ord)
join public.categories p on p.slug = v.parent
on conflict (slug) do nothing;

-- Contoh produk (status DRAF). Unggah file lewat dashboard admin, lalu terbitkan.
-- Harga hanya contoh; ubah bebas per produk di dashboard.
insert into public.products (slug, name, category_id, short_description, description, features, included_files, compatibility, license, price, status)
select v.slug, v.name, c.id, v.short, v.long, v.features, v.included, 'Figma, Next.js 14+, Tailwind CSS 3+', 'Lisensi standar: satu proyek akhir. Dilarang menjual ulang template.', v.price, 'draft'
from (values
  ('kinetik-studio-website','Kinetik','portfolio-website-ui','Template website studio dan arsitektur dengan grid Swiss yang disiplin.','Kinetik memadukan tipografi besar, garis tipis, dan indeks proyek asimetris agar foto dan studi kasus tampil berwibawa tanpa kerumitan.',array['12 template halaman modular','Grid 12 kolom','Mode gelap dan terang','Responsif desktop, tablet, mobile'],array['Kinetik.fig','kinetik-nextjs.zip','Panduan.pdf'],150000),
  ('monolith-dashboard-ui','Monolith UI','dashboard-ui','UI kit dashboard mode gelap untuk SaaS, fintech, dan ruang kerja AI.','Lebih dari 320 varian komponen dengan kontras yang terkalibrasi untuk pemakaian lama.',array['320+ komponen','Token desain JSON','Tabel dan grafik padat data','Kontras sesuai WCAG AA'],array['Monolith.fig','tokens.json','Spesifikasi.pdf'],200000),
  ('strata-landing-page','Strata','landing-page-design','45 blok landing page untuk peluncuran produk perangkat lunak.','Perpustakaan seksi pemasaran, tabel harga, dan FAQ yang rapi dan tidak generik.',array['45+ seksi siap pakai','Tabel harga dan FAQ','Responsif penuh'],array['Strata.fig','strata-react.zip'],120000),
  ('nusa-store-ui','Nusa Store','ecommerce-website-ui','UI kit toko online bergaya galeri dengan alur checkout yang ringkas.','28 layar toko: katalog, detail produk, lookbook, keranjang, dan checkout.',array['28 layar toko','Drawer keranjang','Filter dan varian produk'],array['Nusa.fig','nusa-ui.zip','Checklist.pdf'],175000)
) as v(slug,name,cat,short,long,features,included,price)
join public.categories c on c.slug = v.cat
on conflict (slug) do nothing;
