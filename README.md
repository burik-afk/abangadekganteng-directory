# ABANGADEKGANTENG Directory

## Struktur
- `data/*.json` sumber data · `assets/` CSS, JS, gambar, logo · `build.mjs` pembuat halaman · `dist/` hasil siap deploy (jangan diedit langsung)

## Mengedit data
- `websites.json`: tambah/hapus objek untuk menambah/menghapus website. `id` dan `slug` harus unik; `category`, `statusId`, `domainType` harus ada di file terkait; `createdAt` format `YYYY-MM-DD` atau `""`; `related` berisi `id`.
- `categories.json`, `domains.json`, `status.json`: daftar `id` + nama/label.
- `settings.json`: nama, deskripsi, URL dasar, jumlah kartu per halaman Explore.
- Logo manual: taruh di `assets/logos/`, lalu isi `"logo": "/assets/logos/nama.webp"`. Urutan: logo manual, favicon (`"favicon": true`), ikon lokal.
- Status: ubah `statusId` (operational, maintenance, unavailable, coming-soon, unconfirmed). Manual, tidak pernah dicek otomatis.

Setelah mengedit, jalankan `node build.mjs` dan perhatikan peringatan `SKIPPED`.

## Deploy ke Cloudflare Pages
- Git: push proyek, build command `node build.mjs`, output directory `dist`.
- Direct upload: jalankan build, lalu unggah folder `dist`.
- Tambahkan custom domain `all.abangadekganteng.my.id` di pengaturan proyek Pages.

## Catatan permintaan berikutnya (untuk pemilik)
- [ ] 
