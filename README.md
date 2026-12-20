# SmartSpend

[![CI](https://github.com/Takiza136/smartspend/actions/workflows/ci.yml/badge.svg)](https://github.com/Takiza136/smartspend/actions/workflows/ci.yml)

**Live Demo:** https://smartspend.takiza.workers.dev

Aplikasi manajemen keuangan pribadi berbahasa Indonesia dengan pengalaman kebiasaan harian ala **Duolingo**—dirancang menyenangkan, bebas stres grafik berat di layar utama, memiliki tema **Duolingo Dark & Tinted Light**, serta berjalan full-stack di **Cloudflare Workers + D1 (SQLite APAC)**.

## Fitur Utama

- **Beranda Fokus Kebiasaan:** Ruang aman belanja harian (*Safe-to-Spend*), tombol cepat `+ Catat Transaksi` (atau pintasan keyboard `N` / `Ctrl+K`) & `No-Spend Day`, strip kalender 7 hari, maskot **Spen**, serta status 🔥 Streak, 🧊 Streak Freeze, ❤️ Budget Hearts, dan 🪙 Koin.
- **Misi & Target:** 3 Daily Quests harian dengan indikator progres warna, Celengan Target (*Savings Goals*) dengan setor cepat, dan Toko Koin untuk menukar **Streak Freeze** atau pemulihan **Budget Heart**.
- **Riwayat & Kategori:** Pencarian real-time, filter tipe/kategori/bulan, CRUD transaksi (validasi nominal bulat `>= Rp 100` & tanggal kalender valid), serta manajemen kategori kustom.
- **Profil & Statistik:** Grafik *Pemasukan vs Pengeluaran Harian* (Bar Chart interaktif), *Distribusi Pengeluaran* (Doughnut *Per Kategori* & *Hari Ini vs Kemarin*), rak 5 Lencana Pencapaian, pengaturan batas harian, serta Export/Import backup JSON.
- **Keamanan User & Mode Demo Instan:** Password di-hash `PBKDF2-SHA256` (Web Crypto, 100.000 iterasi), sesi cookie `HttpOnly; Secure; SameSite=Lax`, query D1 parameterized dengan isolasi `user_id`, plus **Mode Demo 1-Klik** tanpa daftar.
- **PWA & CI Terotomatisasi:** Mendukung instalasi Web App (`manifest.webmanifest`) dan verifikasi otomatis TypeScript, Vite build, serta 13 unit/API test via GitHub Actions.

## Arsitektur

- **Core Engine (0-dependency):** `lib/finance.mjs`, `lib/gamification.mjs`, `lib/security.mjs`
- **Database Schema:** `migrations/0001_init.sql` (Cloudflare D1 SQLite)
- **Backend API & Hosting:** `worker/index.ts` (Hono di Cloudflare Workers + Workers Static Assets + `wrangler.jsonc`)
- **Frontend:** Vite 6 + React 19 + TypeScript + Tailwind CSS v4 + `@fontsource-variable/nunito` & `@fontsource-variable/jetbrains-mono`
- **Automated Tests & CI:** `tests/*.test.mjs` (Node 22 built-in `node:test` + `node:sqlite`) & `.github/workflows/ci.yml`

## Pengembangan Lokal

```bash
npm install
npm run cf-typegen
npm run db:migrate:local
npm test

# Jalankan frontend Vite (Mode Demo instan)
npm run dev

# Atau jalankan full-stack Cloudflare Worker + D1 lokal
npm run build
npm run dev:worker
```

## Lisensi

MIT © 2026 Taqiyuddin Dzaky
