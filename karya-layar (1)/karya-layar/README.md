# Karya Layar

Website studio kreatif dan toko produk digital (single-owner). Next.js 15, TypeScript, Tailwind CSS, Supabase (Postgres, Auth, Storage), Midtrans.

## Fitur
- Halaman publik: Beranda, Layanan, Produk (database, cari, filter, urut), Detail Produk otomatis per slug, Portofolio, Tentang, Kontak.
- Auth pelanggan: daftar, masuk (ingat saya, tampil/sembunyi sandi), lupa sandi, edit profil, ubah sandi.
- Dashboard pelanggan: riwayat pembelian, produk saya, unduhan terproteksi.
- Dashboard admin (`/admin`): ringkasan, produk (tambah, edit, hapus, duplikat, terbit/batal terbit), kategori, pesanan, pelanggan, pendapatan, pengaturan.
- Pembayaran Midtrans Snap. Status: Pending, Paid, Failed, Cancelled. Diverifikasi di server.
- Penyimpanan: `product-media` (publik) dan `product-files` (privat, hanya lewat signed URL 60 detik).

## Menjalankan
1. Buat project di https://supabase.com.
2. Jalankan `supabase/migrations/001_init.sql`, lalu (opsional) `supabase/seed.sql` di SQL Editor.
3. `cp .env.example .env.local` dan isi semua nilainya.
4. `npm install && npm run dev`
5. Daftar lewat `/daftar`, lalu jadikan dirimu admin di SQL Editor:
   ```sql
   update public.profiles set role = 'admin' where email = 'emailkamu@contoh.com';
   ```
6. Buka `/admin`, buat kategori/produk. Produk baru berstatus Draf sampai kamu menerbitkannya (wajib ada file template utama).

## Midtrans
- Isi `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` (sandbox dulu).
- Di dashboard Midtrans, set **Payment Notification URL** ke `https://DOMAINMU/api/midtrans/notification`.
- Tanpa kunci, checkout menolak dengan pesan error. Tidak ada simulasi pembayaran sukses.
- Webhook memverifikasi `signature_key`, lalu menanyakan ulang status ke API Midtrans, lalu mencocokkan nominal sebelum membuka unduhan.
- Untuk produksi: `MIDTRANS_IS_PRODUCTION=true` dengan kunci production.

## Supabase Auth
- Authentication > URL Configuration: isi Site URL dan tambahkan `https://DOMAINMU/auth/callback` ke Redirect URLs.
- Atur apakah konfirmasi email diwajibkan (Authentication > Providers > Email).

## Keamanan (ringkas)
- Peran admin/customer di tabel `profiles`; pelanggan hanya bisa mengubah `full_name` (column grant + RLS).
- Middleware melindungi `/akun`, `/admin`, `/checkout`; setiap halaman dan server action admin memanggil `requireAdmin()` lagi.
- Harga dan ketersediaan produk selalu dibaca dari database saat checkout.
- Orders hanya ditulis server (service role). Pelanggan tidak bisa membuat atau mengubah order dari klien.
- `SUPABASE_SERVICE_ROLE_KEY` hanya dipakai di kode server (`import "server-only"`).

## Mengubah konten
- Harga produk, kategori, kontak: lewat dashboard admin.
- Layanan, paket, FAQ, tim, portofolio: `src/content/*.ts` (harga layanan di sana hasil konversi dari draf, silakan sesuaikan).
- Warna dan tema: variabel CSS di `src/app/globals.css`.

## Catatan
- Batas unggah: 100 MB (media) dan 500 MB (file produk) di `001_init.sql`; paket Supabase gratis membatasi 50 MB per file, sesuaikan di Storage settings.
- Belum ada rate limiting pada unduhan dan formulir kontak; tambahkan (mis. lewat Vercel/Cloudflare) bila trafik naik.
