# Kondisi Pengujian Performa — FindSeat (Modul 14)

Dokumen ini mencatat seluruh parameter lingkungan pengujian agar pengukuran sebelum dan sesudah optimasi dapat dibandingkan secara adil dan dapat diulang (*reproducible*).

## 1. Informasi Repository & Commit

| Parameter | Nilai |
|---|---|
| Repository | `https://github.com/mrizkiruswan-lab/105224018-FindSeat` |
| Branch kerja | `Week-14` |
| Commit baseline (sebelum optimasi) | `9ebded5` (`docs: verify Docker Compose stack and optimize Dockerfile stages`) |
| Commit setelah optimasi | `6dcb09b` (`perf(modul-14): optimize JS bundles, queries, indexes, streaming, and add Web Vitals`) |

## 2. URL & Mode Pengujian

| Skenario | URL | Status |
|---|---|---|
| Build produksi lokal — Katalog | `http://127.0.0.1:3200/tempat` | Diukur (5 pengulangan, sebelum & sesudah) |
| Build produksi lokal — Detail tempat | `http://127.0.0.1:3200/tempat/perpustakaan-kampus` | Diukur (5 pengulangan, sebelum & sesudah) |
| URL produksi — Katalog (Vercel + Neon) | `https://findseat-platform.vercel.app/tempat` | Diukur (5 pengulangan, sesudah optimasi) |
| URL produksi — Detail tempat (Vercel + Neon) | `https://findseat-platform.vercel.app/tempat/perpustakaan-kampus` | Diukur (5 pengulangan, sesudah optimasi) |

> Catatan: Seluruh pengujian lokal dijalankan pada **build produksi standalone** (`npm run build` lalu `node .next/standalone/server.js` setelah menyalin `.next/static` dan `public`), **bukan** `next dev`.

## 3. Versi Alat & Perangkat Pengujian

| Parameter | Nilai |
|---|---|
| Sistem operasi | Windows 10 Home Single Language (64-bit) |
| Prosesor | AMD Ryzen 7 8845HS w/ Radeon 780M Graphics |
| Node.js | `v26.13.0` |
| npm | `11.20.0` |
| Google Chrome | `159.0.8154.113` (mode headless: `--headless=new --no-sandbox --disable-gpu`) |
| Lighthouse CLI | `13.9.1` (`--only-categories=performance`) |
| Next.js | `16.5.1` (Turbopack, `output: "standalone"`, `cacheComponents: true`) |
| React | `19.3.0` |
| Prisma ORM | `7.10.1` (`@prisma/adapter-pg`) |
| PostgreSQL | `18.6 on x86_64-windows` (`findseat_db` lokal) |

## 4. Konfigurasi Throttling Lighthouse

Seluruh pengulangan memakai konfigurasi default Lighthouse 13 Mobile preset:

- **Form factor:** `mobile`
- **Screen emulation:** `412 × 823`, `deviceScaleFactor: 1.75`
- **Throttling method:** `simulate` (Simulated Slow 4G)
- **RTT:** `150 ms` (`requestLatencyMs: 562.5 ms`)
- **Throughput:** `1638.4 Kbps` (`downloadThroughputKbps: 1474.56 Kbps`, `uploadThroughputKbps: 675 Kbps`)
- **CPU slowdown multiplier:** `4×`
- **User Agent:** `Mozilla/5.0 (Linux; Android 11; moto g power (2022)) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Mobile Safari/537.36`
- **Jumlah pengulangan:** **5 kali** per halaman per fase (dengan 1 permintaan *warm-up* sebelum run 1)
- **Agregasi:** **median** dihitung menggunakan `scripts/median-lh.mjs`

## 5. Kondisi Database Lokal (`findseat_db`)

Data pada database lokal saat pengukuran baseline dan pasca-optimasi (tidak ada reset atau penghapusan data):

| Tabel | Jumlah baris |
|---|---:|
| `Venue` | 3 |
| `Seat` | 74 |
| `CheckIn` | 4 |
| `User` | 10 |
| `Account` | 10 |
| `Session` | 14 |
| `Item` | 2 |
| `Verification` | 0 |

## 6. Perintah Pengukuran Ulang

### Lighthouse 5 pengulangan lokal

```bash
# 1. Build produksi dan salin aset statis untuk standalone
npm run build
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public

# 2. Jalankan server produksi standalone
PORT=3200 HOSTNAME=127.0.0.1 NODE_ENV=production node .next/standalone/server.js

# 3. Pada terminal lain, jalankan 5 kali Lighthouse (raw JSON diabaikan .gitignore)
mkdir -p docs/praktikum/perf/raw
for i in 1 2 3 4 5; do
  npx -y lighthouse@13 http://127.0.0.1:3200/tempat \
    --output=json --output=html \
    --output-path="docs/praktikum/perf/raw/tempat-$i" \
    --only-categories=performance \
    --chrome-flags="--headless=new --no-sandbox --disable-gpu"
done

# 4. Hitung median
node scripts/median-lh.mjs docs/praktikum/perf/raw/tempat-*.report.json
```

### Lighthouse untuk URL Produksi (ketika sudah tersedia)

```bash
for i in 1 2 3 4 5; do
  npx -y lighthouse@13 "https://<URL-PRODUKSI>/tempat" \
    --output=json --output=html \
    --output-path="docs/praktikum/perf/raw/prod-tempat-$i" \
    --only-categories=performance \
    --chrome-flags="--headless=new --no-sandbox --disable-gpu"
done
node scripts/median-lh.mjs docs/praktikum/perf/raw/prod-tempat-*.report.json
```

### Log Query Prisma Lokal

Set environment variable berikut secara lokal (jangan aktifkan permanen di produksi):

```bash
PRISMA_LOG_QUERIES=1
```

## 7. Catatan Pengukuran URL Produksi & INP

- **URL Produksi sesudah optimasi (Vercel + Neon):** Sudah live (`https://findseat-platform.vercel.app`, `/api/health` → `200 {"status":"ok","database":"connected"}`) dan sudah diukur dengan 5 pengulangan Lighthouse CLI `13.9.1`. Catatan objektif: deployment produksi *sebelum optimasi* tidak tersedia karena deployment publik pertama dilakukan setelah PR #19 (`Week-14`) di-merge ke `master`.
- **INP interaksi nyata (terverifikasi lokal via Chromium Playwright):** Telah diukur pada build produksi standalone dengan CDP `Emulation.setCPUThrottlingRate: 4` dan `PerformanceObserver` (`durationThreshold: 16`) dengan hasil **`56 ms`** (`good`) baik di `/tempat` maupun `/tempat/perpustakaan-kampus`. Screenshot flame chart Chrome DevTools dapat ditambahkan manual bila diminta oleh asisten praktikum.
