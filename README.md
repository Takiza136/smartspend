# SmartSpend

Aplikasi manajemen keuangan pribadi berbahasa Indonesia dengan pengalaman kebiasaan harian ala **Duolingo**—dirancang ringan, bebas stres grafik berat di layar utama, dan berjalan full-stack di **Cloudflare Workers + D1 (SQLite APAC)**.

## Fitur Utama

- **Beranda Fokus Kebiasaan:** Ruang aman belanja harian (*Safe-to-Spend*), tombol cepat `+ Catat Transaksi` & `No-Spend Day`, strip kalender 7 hari, serta status 🔥 Streak, ❤️ Budget Hearts, dan 🪙 Koin.
- **Misi & Target:** 3 Daily Quests harian, Celengan Target (*Savings Goals*), dan Toko Koin untuk menukar **Streak Freeze 🧊** atau pemulihan **Budget Heart ❤️**.
- **Riwayat & Kategori:** Pencarian, filter tipe/kategori/bulan, CRUD transaksi (validasi nominal `>= Rp 100`), CRUD kategori kustom, dan backup JSON.
- **Profil & Statistik:** Grafik *Pemasukan vs Pengeluaran Harian*, Doughnut *Hari Ini vs Kemarin* & *Breakdown per Kategori*, koleksi Badges, serta pengaturan budget harian.
- **Keamanan User & Mode Demo Instan:** Password di-hash `PBKDF2-SHA256` (Web Crypto, 100.000 iterasi), sesi cookie `HttpOnly; Secure; SameSite=Lax`, query D1 parameterized dengan isolasi `user_id`, plus **Mode Demo 1-Klik** tanpa daftar.

## Arsitektur

- **Core Engine (0-dependency):** `lib/finance.mjs`, `lib/gamification.mjs`, `lib/security.mjs`
- **Database Schema:** `migrations/0001_init.sql` (Cloudflare D1 SQLite)
- **Backend & Hosting:** Cloudflare Workers + Hono + Workers Static Assets *(PR berikutnya)*
- **Frontend:** Vite + React + TypeScript + Tailwind CSS *(PR berikutnya)*

## Menjalankan Pengujian

```bash
npm test
```

## Lisensi

MIT © 2026 Taqiyuddin Dzaky
