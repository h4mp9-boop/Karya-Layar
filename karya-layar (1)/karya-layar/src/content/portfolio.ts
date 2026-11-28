// Portofolio dan studi kasus. Konten editorial yang disimpan di kode.
// Nama klien dan angka hasil berasal dari draf awal. Pastikan akurat sebelum dipublikasikan.
export interface PortfolioItem {
  slug: string;
  title: string;
  category: "Website UI" | "UI/UX" | "Landing Page" | "Desain Grafis";
  year: string;
  client: string;
  location: string;
  summary: string;
  overview: string;
  objectives: string[];
  process: { title: string; text: string }[];
  results: { label: string; value: string }[];
  deliverables: string[];
  tools: string[];
}

export const portfolio: PortfolioItem[] = [
  {
    slug: "aether-audio",
    title: "Aether Audio",
    category: "Website UI",
    year: "2025",
    client: "Aether Acoustics Pte. Ltd.",
    location: "Singapura dan Tokyo",
    summary: "Website flagship untuk produsen monitor audio spasial, memadukan data teknis dan cerita produk.",
    overview: "Aether Audio meminta website peluncuran speaker Reference One yang terasa seperti manual instrumen presisi, bukan toko elektronik biasa.",
    objectives: [
      "Menjelaskan rekayasa akustik yang rumit lewat diagram yang jelas.",
      "Menaikkan nilai produk lewat ruang kosong yang disiplin dan warna gelap yang tenang.",
      "Mempermudah pre-order dengan konfigurator finishing dan kalibrasi ruangan.",
    ],
    process: [
      { title: "Riset akustik", text: "Mempelajari grafik respons frekuensi dan cetak biru sasis untuk menurunkan grid visual." },
      { title: "Ritme editorial", text: "Menyusun bab scroll panjang yang bergantian antara render penuh layar dan tabel data teknis." },
      { title: "UI spesifikasi interaktif", text: "Membuat visualisasi respons frekuensi dan pemilih finishing langsung di halaman produk." },
    ],
    results: [
      { label: "Konversi pre-order", value: "+44%" },
      { label: "Rata-rata durasi sesi", value: "4 mnt 18 dtk" },
      { label: "Token desain", value: "140+" },
    ],
    deliverables: ["Art direction merek", "UI website flagship", "Konfigurator spesifikasi", "Design system"],
    tools: ["Figma", "React", "Tailwind CSS", "Blender"],
  },
  {
    slug: "krono-bank",
    title: "Krono Bank",
    category: "UI/UX",
    year: "2025",
    client: "Krono Financial Technologies",
    location: "Jakarta dan Singapura",
    summary: "Ruang kerja treasury multi-mata-uang yang tenang dan mudah dipindai untuk tim keuangan.",
    overview: "Tim keuangan yang mengelola IDR, SGD, dan USD terbebani portal bank yang terpecah. Kami merancang ulang aplikasi web inti Krono dari awal.",
    objectives: [
      "Memangkas persetujuan transfer multi-mata-uang dari 6 langkah menjadi 2 aksi.",
      "Membuat angka dan selisih kurs mudah dibaca lewat hierarki tipografi tabular.",
      "Membangun pustaka komponen Figma untuk lebih dari 40 kontributor engineering.",
    ],
    process: [
      { title: "Observasi tim keuangan", text: "Mengamati 14 operator keuangan menjalankan pembayaran massal dan konversi kurs harian." },
      { title: "UX berbasis perintah", text: "Merancang command bar dan inspektur buku besar dua panel untuk mengurangi modal." },
      { title: "UI kit presisi", text: "Membuat lebih dari 260 state dengan kontras sesuai WCAG untuk pemakaian lama." },
    ],
    results: [
      { label: "Kecepatan menyelesaikan tugas", value: "2,6x" },
      { label: "Tiket dukungan", value: "-52%" },
      { label: "Adopsi sistem", value: "100%" },
    ],
    deliverables: ["Arsitektur UX produk", "Antarmuka aplikasi web", "UI buku besar multi-mata-uang", "Design system Figma"],
    tools: ["Figma", "React", "TypeScript", "Framer"],
  },
  {
    slug: "studio-arka",
    title: "Studio Arka",
    category: "Website UI",
    year: "2024",
    client: "Arka Architects Indonesia",
    location: "Bandung dan Bali",
    summary: "Monograf digital untuk karya arsitektur tropis, lengkap dengan foto dan gambar denah.",
    overview: "Studio Arka membutuhkan rumah digital bagi arsitektur beton dan kayu mereka, yang mampu menampung foto resolusi tinggi dan denah CAD.",
    objectives: [
      "Memperlakukan setiap proyek seperti bab monograf cetak.",
      "Memungkinkan pengunjung beralih antara foto dan gambar teknis.",
      "Menjaga perpindahan halaman tetap cepat pada studi kasus yang sarat gambar.",
    ],
    process: [
      { title: "Studi monograf", text: "Menganalisis jurnal arsitektur klasik untuk menentukan proporsi, letak keterangan, dan penomoran." },
      { title: "Tampilan ganda", text: "Membuat pengalih Foto dan Denah di header setiap proyek." },
      { title: "Tipografi yang tertata", text: "Memadukan garis tipis dan margin gelap yang lega agar foto kayu tampil hangat." },
    ],
    results: [
      { label: "Pertanyaan internasional", value: "+68%" },
      { label: "Proyek terindeks", value: "36" },
      { label: "Nominasi Awwwards", value: "2024" },
    ],
    deliverables: ["Identitas digital", "UI portofolio editorial", "Penampil denah interaktif", "Arsitektur CMS"],
    tools: ["Figma", "Next.js", "Tailwind CSS"],
  },
  {
    slug: "sora-robotics",
    title: "Sora Robotics",
    category: "Landing Page",
    year: "2025",
    client: "Sora Autonomy Corp.",
    location: "San Francisco dan Tokyo",
    summary: "Landing page peluncuran armada gudang otonom untuk pimpinan rantai pasok perusahaan.",
    overview: "Bertepatan dengan pengumuman pendanaan Seri B, Sora Robotics mengganti website akademis mereka dengan halaman peluncuran produk yang tegas.",
    objectives: [
      "Menjelaskan orkestrasi armada LiDAR dalam kurang dari 30 detik.",
      "Membangun kredibilitas teknis lewat skema arsitektur kustom, bukan render stok.",
      "Mendorong pendaftaran pilot perusahaan langsung dari hero dan seksi spesifikasi.",
    ],
    process: [
      { title: "Arsitektur narasi", text: "Menyusun halaman: masalah, kecerdasan armada, bukti telemetri, dan onboarding pilot." },
      { title: "Ilustrasi skematik", text: "Membuat peta grid LiDAR dan potongan perangkat keras dalam palet gelap." },
      { title: "Sprint 9 hari", text: "Menyerahkan desain responsif dan prototipe sebelum embargo pers." },
    ],
    results: [
      { label: "Lead pilot perusahaan", value: "+115%" },
      { label: "Waktu pengerjaan", value: "9 hari" },
      { label: "Skor Lighthouse", value: "99/100" },
    ],
    deliverables: ["Narasi peluncuran", "UI landing page", "Skema telemetri", "Press kit investor"],
    tools: ["Figma", "React", "Tailwind CSS", "Blender"],
  },
  {
    slug: "typo-jakarta",
    title: "Typo Jakarta",
    category: "Desain Grafis",
    year: "2024",
    client: "Jakarta Design Forum",
    location: "Jakarta",
    summary: "Identitas visual biennale tipografi yang memadukan geometri aksara Latin dan Nusantara.",
    overview: "Typo Jakarta mengumpulkan lebih dari 1.500 desainer huruf, art director, dan mahasiswa setiap tahun. Kami membuat identitas modular yang bisa dipakai dari spanduk 4 meter sampai tiket di ponsel.",
    objectives: [
      "Membuat sistem stensil geometris yang mudah dikenali.",
      "Menjaga keterbacaan pada penunjuk arah venue dan jadwal di layar ponsel.",
      "Menyediakan kit template untuk lebih dari 40 pengumuman pembicara.",
    ],
    process: [
      { title: "Konstruksi grid", text: "Membangun matriks koordinat 6x8 yang mengatur poster, badge, dan latar panggung." },
      { title: "Kontras dan aksen", text: "Mengangkat identitas pada hitam karbon dengan penanda hijau lemon yang terlihat jelas." },
      { title: "Peluncuran lintas kanal", text: "Menyerahkan file produksi cetak bersama aplikasi web jadwal acara." },
    ],
    results: [
      { label: "Pengunjung biennale", value: "1.850+" },
      { label: "Variasi poster", value: "48" },
      { label: "Tiket terjual habis", value: "100%" },
    ],
    deliverables: ["Sistem identitas visual", "Seri poster modular", "Penunjuk arah pameran", "UI jadwal digital"],
    tools: ["Figma", "Illustrator", "InDesign"],
  },
  {
    slug: "veloce-mobility",
    title: "Veloce Mobility",
    category: "UI/UX",
    year: "2025",
    client: "Veloce Electric Mobility",
    location: "Bandung dan Milan",
    summary: "Aplikasi pendamping dan UI dasbor untuk motor listrik perkotaan.",
    overview: "Pengendara kota butuh informasi yang terbaca sekilas di bawah terik matahari maupun malam hari. Kami merancang aplikasi mobile dan UI layar TFT di motor dengan bahasa visual yang selaras.",
    objectives: [
      "Membuat kecepatan, jarak tempuh, dan navigasi terbaca dalam kurang dari sedetik.",
      "Menyatukan pembaruan firmware OTA dan rute stasiun tukar baterai.",
      "Menyatukan antarmuka ponsel dan layar kendaraan dalam satu arsitektur token mode gelap.",
    ],
    process: [
      { title: "Uji ergonomi", text: "Menguji ketebalan huruf dan rasio kontras pada simulasi silau dan berkendara malam." },
      { title: "Telemetri sekilas", text: "Memprioritaskan angka besar dan indikator belok berwarna aksen di tepi layar." },
      { title: "Aplikasi pendamping", text: "Merancang diagnostik perjalanan, geofencing anti-maling, dan penyetel pengereman regeneratif." },
    ],
    results: [
      { label: "Rating App Store", value: "4,9" },
      { label: "Waktu baca sekilas", value: "0,4 dtk" },
      { label: "Pengendara aktif harian", value: "18.000+" },
    ],
    deliverables: ["UX aplikasi iOS dan Android", "UI klaster setang", "Desain telemetri baterai", "Prototipe interaktif"],
    tools: ["Figma", "Framer", "React"],
  },
];

export const portfolioCategories = ["Semua", "Website UI", "UI/UX", "Landing Page", "Desain Grafis"] as const;
