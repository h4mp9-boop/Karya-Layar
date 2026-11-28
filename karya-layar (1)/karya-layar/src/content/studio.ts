// Konten editorial studio (layanan, paket, FAQ, tim, prinsip).
// Harga layanan di bawah adalah konversi dari draf awal (USD ke IDR). Sesuaikan sebelum rilis.

export interface Service {
  id: string;
  title: string;
  desc: string;
  fullDesc: string;
  startingPrice: number;
  timeline: string;
  idealFor: string;
  deliverables: string[];
}

export const services: Service[] = [
  {
    id: "website-ui-design",
    title: "Desain UI Website",
    desc: "Website pemasaran dan company website dengan hierarki yang jelas dan tata letak yang rapi.",
    fullDesc: "Kami mengubah posisi merek menjadi antarmuka web yang terstruktur: tipografi tegas, ruang kosong yang terukur, dan alur yang mudah diikuti pengunjung.",
    startingPrice: 22_000_000,
    timeline: "2 sampai 4 minggu",
    idealFor: "Studio kreatif, firma arsitektur, produk SaaS, institusi budaya, dan merek berbasis desain.",
    deliverables: [
      "Arah visual dan moodboard",
      "Layout responsif desktop, tablet, dan mobile",
      "Sistem tipografi dan warna",
      "Prototipe Figma interaktif",
      "Dokumentasi komponen dan ekspor aset untuk developer",
    ],
  },
  {
    id: "ui-ux-design",
    title: "Desain UI/UX Produk",
    desc: "Antarmuka aplikasi web, dashboard, dan design system yang konsisten dan mudah dikembangkan.",
    fullDesc: "Produk digital yang baik mengurangi kebingungan pengguna. Kami bekerja bersama founder dan tim engineering untuk merancang alur, dashboard, dan pustaka komponen.",
    startingPrice: 38_000_000,
    timeline: "3 sampai 6 minggu",
    idealFor: "Platform fintech, alat AI, produk B2B SaaS, aplikasi mobile, dan platform developer.",
    deliverables: [
      "Pemetaan alur pengguna dan arsitektur informasi",
      "Wireframe dan alur high-fidelity",
      "Design system Figma (variabel, state, varian)",
      "Kondisi kosong, error, dan kasus tepi",
      "Pendampingan bersama tim engineering",
    ],
  },
  {
    id: "landing-page-design",
    title: "Desain Landing Page",
    desc: "Halaman peluncuran yang fokus menjelaskan nilai produk dan mendorong pengunjung bertindak.",
    fullDesc: "Untuk peluncuran produk, kampanye, atau daftar tunggu, kami menyusun satu halaman yang jelas ceritanya dan kuat ajakannya.",
    startingPrice: 9_000_000,
    timeline: "7 sampai 10 hari",
    idealFor: "Peluncuran produk, waiting list, pengumuman, pre-order, dan kampanye SaaS.",
    deliverables: [
      "Alur narasi dan struktur seksi",
      "Mockup produk dan diagram fitur",
      "File Figma desktop dan mobile",
      "Kit visual untuk media sosial",
      "Opsional: implementasi React atau Tailwind",
    ],
  },
  {
    id: "graphic-design",
    title: "Desain Grafis",
    desc: "Identitas visual, poster, materi cetak, dan aset kampanye digital.",
    fullDesc: "Berakar pada desain Swiss modern, kami membangun identitas visual, tata letak publikasi, dan logo yang tahan lama.",
    startingPrice: 12_000_000,
    timeline: "2 sampai 3 minggu",
    idealFor: "Label independen, konferensi, pameran, startup digital, dan merek fisik-digital.",
    deliverables: [
      "Logo utama dan sekunder",
      "Panduan tipografi dan warna",
      "Template poster dan materi cetak",
      "Template media sosial dan presentasi",
      "File master vektor (SVG, EPS, PDF) dan brand guideline",
    ],
  },
  {
    id: "custom-digital-design",
    title: "Layanan Desain Khusus",
    desc: "Kolaborasi art direction dan desain yang disesuaikan untuk proyek di luar paket standar.",
    fullDesc: "Untuk inisiatif yang tidak masuk paket biasa, kami menyusun sprint studio khusus sesuai peta jalan proyekmu.",
    startingPrice: 48_000_000,
    timeline: "Fleksibel, berbasis sprint",
    idealFor: "Venture studio, rebrand, pengalaman web eksperimental, dan organisasi multi-produk.",
    deliverables: [
      "Art director dan product designer khusus",
      "Arsitektur token desain multi-merek",
      "Prototipe frontend interaktif",
      "Review desain dua mingguan",
      "Kepemilikan penuh hak cipta dan file sumber",
    ],
  },
];

export interface Pkg { name: string; price: number; cadence: string; desc: string; features: string[]; featured?: boolean }

export const packages: Pkg[] = [
  {
    name: "Landing Page Sprint",
    price: 9_000_000,
    cadence: "Sekali bayar, 7 sampai 10 hari",
    desc: "Satu landing page untuk peluncuran produk atau kampanye.",
    features: ["1 landing page kustom", "Frame Figma desktop dan mobile", "Mockup UI dan diagram kustom", "Panduan tipografi dan warna", "2 putaran revisi"],
  },
  {
    name: "Website atau Produk UI Lengkap",
    price: 22_000_000,
    cadence: "Sekali bayar, 3 sampai 5 minggu",
    desc: "Website multi-halaman atau antarmuka inti produk dengan sistem komponen.",
    features: ["Hingga 8 halaman atau tampilan inti", "Pustaka komponen dan variabel Figma", "Prototipe interaktif", "Ikon dan visual editorial kustom", "Handoff developer dan dukungan QA"],
    featured: true,
  },
  {
    name: "Mitra Studio Berkelanjutan",
    price: 35_000_000,
    cadence: "Per bulan, bisa dihentikan kapan saja",
    desc: "Art direction dan desain UI/UX berkelanjutan bersama timmu.",
    features: ["Desain produk, web, dan merek berkelanjutan", "Rata-rata pengerjaan 48 jam per tugas", "Kanal komunikasi langsung dan review mingguan", "Dukungan komponen React atau Tailwind", "Antrean tugas tanpa batas"],
  },
];

export const process = [
  { title: "Konsultasi", detail: "Kami mendengar kebutuhan, target, dan batasan proyekmu, lalu menyepakati ruang lingkup." },
  { title: "Riset dan struktur", detail: "Menyusun sitemap, alur, dan wireframe sebelum masuk ke tampilan." },
  { title: "Desain", detail: "Menerapkan tipografi, warna, dan komponen. Kamu meninjau di setiap tahap." },
  { title: "Revisi", detail: "Paket tetap sudah termasuk dua putaran revisi di tiap tahap." },
  { title: "Serah terima", detail: "File akhir, dokumentasi, dan panduan penggunaan kami serahkan lengkap." },
];

export const faqs = [
  { q: "Alat apa yang kalian pakai untuk desain dan serah terima?", a: "Proyek UI/UX dan web dikerjakan di Figma dengan auto-layout, variabel, dan state komponen yang terdokumentasi. Bila dibutuhkan, kami juga menyerahkan repositori React, Next.js, dan Tailwind CSS." },
  { q: "Bagaimana revisi ditangani?", a: "Kami bekerja per tahap: arsitektur wireframe, arah visual, lalu penyempurnaan sistem. Setiap paket tetap sudah termasuk dua putaran revisi di tiap tahap." },
  { q: "Apakah kalian juga membuat websitenya setelah desain selesai?", a: "Bisa. Fokus utama kami desain dan art direction, tetapi kami menyediakan implementasi frontend dengan React, Next.js, dan Tailwind CSS untuk website pemasaran dan landing page." },
  { q: "Apa perbedaan lisensi pada produk digital?", a: "Lisensi standar mencakup satu produk akhir, misalnya satu website klien atau satu aplikasi internal. Lisensi yang lebih luas mencakup beberapa proyek, kecuali menjual ulang template itu sendiri. Detail lisensi tertulis di halaman tiap produk." },
  { q: "Kapan kalian bisa mulai mengerjakan proyek baru?", a: "Kami hanya menerima maksimal tiga klien aktif agar kualitas terjaga. Biasanya pengerjaan dimulai 5 sampai 10 hari kerja setelah ruang lingkup disetujui." },
  { q: "Apakah kalian menerima klien dari luar Indonesia?", a: "Ya. Studio kami berbasis di Jakarta dan Bandung, dan kami rutin bekerja dengan tim dari Singapura, Eropa, Australia, dan Amerika Utara." },
];

export const team = [
  { name: "Arif Ramadhan", role: "Pendiri dan Principal Art Director", focus: "Sistem grid, arah merek, dan website flagship", location: "Jakarta" },
  { name: "Nadia Santoso", role: "Kepala Product UI/UX", focus: "Design system, arsitektur SaaS kompleks, dan interaksi", location: "Bandung" },
  { name: "Dimas Kusuma", role: "Design Technologist", focus: "React dan Tailwind, prototipe, dan produk digital", location: "Jakarta" },
  { name: "Clara Lim", role: "Senior Visual dan Graphic Designer", focus: "Tipografi editorial, sistem identitas, dan spesimen kustom", location: "Singapura" },
];

export const principles = [
  { title: "Struktur sebelum hiasan", desc: "Setiap keputusan visual dimulai dari proporsi, hierarki, dan grid. Dekorasi tidak menutupi struktur yang lemah." },
  { title: "Tipografi adalah antarmuka", desc: "Sebagian besar komunikasi digital dibawa oleh huruf. Kami mengatur ukuran, jarak baris, dan kontras dengan teliti." },
  { title: "Sederhana itu berwibawa", desc: "Dengan sedikit warna dan tanpa gangguan visual, bagian yang penting langsung terlihat." },
  { title: "Sistem, bukan sekali pakai", desc: "Untuk proyek klien maupun template toko, kami membangun komponen yang konsisten dan tahan lama." },
  { title: "Detail menentukan kualitas", desc: "Dari garis 1px sampai teks pada kondisi kosong, kualitas ada pada hal-hal kecil yang sering terlewat." },
];

export const vision = "Menjadi studio kreatif digital Indonesia yang karyanya dipercaya, dipakai, dan dirujuk, baik oleh bisnis kecil maupun tim produk besar.";
export const mission = [
  "Membuat template dan desain orisinal dengan standar profesional.",
  "Menjual dengan harga yang jelas dan lisensi yang mudah dipahami.",
  "Merawat setiap produk: pembaruan, dokumentasi, dan dukungan.",
  "Membuka akses desain berkualitas bagi bisnis, freelancer, dan pencari kerja di Indonesia.",
];
