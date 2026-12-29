# Dokumen Teknis Modul 14 — Pengukuran dan Optimasi Performa FindSeat

## 1. Identitas Proyek dan Tujuan Optimasi

- **Nama Proyek:** FindSeat
- **Repository:** `https://github.com/mrizkiruswan-lab/105224018-FindSeat`
- **Branch Kerja:** `Week-14`
- **Commit Baseline (sebelum optimasi):** `9ebded5` (`docs: verify Docker Compose stack and optimize Dockerfile stages`)
- **Tujuan:** Mengukur performa awal build produksi FindSeat secara objektif, mengidentifikasi bottleneck pada JavaScript, interaksi, query basis data, indeks, caching/streaming, dan tata letak, menerapkan optimasi terukur tanpa merusak fungsionalitas, menambahkan pemantauan Web Vitals real-user, dan membandingkan hasil sebelum dan sesudah menggunakan median 5 pengulangan Lighthouse 13.

## 2. Kondisi Awal Aplikasi (Hasil Audit)

Stack aktual yang ditemukan pada repository `findseat-web`:

| Komponen | Versi / Implementasi Aktual |
|---|---|
| Framework | Next.js `16.5.1` (App Router, Turbopack, `output: "standalone"`) |
| React | `19.3.0` |
| Bahasa | TypeScript `^5` (`strict: true`) |
| Styling | Tailwind CSS `^4` (`@tailwindcss/turbopack`) |
| ORM | Prisma `7.10.1` (`@prisma/adapter-pg`, output `generated/prisma`) |
| Database | PostgreSQL `18.6` (`findseat_db` lokal, `produk_uji` untuk test) |
| Validasi | Zod `^4.6.7` |
| Autentikasi | Better Auth `^1.7.30` |
| Caching Eksperimental | `cacheComponents: true` dan `partialPrefetching: true` sudah aktif |

Struktur model Prisma: `User`, `Session`, `Account`, `Verification`, `Item`, `Venue`, `Seat`, `CheckIn`.

## 3. Kondisi Pengujian

Seluruh detail lingkungan pengujian terdokumentasi di [`docs/praktikum/perf/kondisi-uji.md`](./perf/kondisi-uji.md). Ringkasan:

- **URL lokal:** `http://127.0.0.1:3200/tempat` dan `http://127.0.0.1:3200/tempat/perpustakaan-kampus`
- **Mode:** Build produksi standalone (`npm run build` → `node .next/standalone/server.js`)
- **Lighthouse CLI:** `13.9.1` (`--only-categories=performance`)
- **Chrome:** `159.0.8154.113` (headless `--headless=new --no-sandbox --disable-gpu`)
- **Throttling:** Preset mobile Lighthouse default (Simulated Slow 4G, RTT `150 ms`, CPU `4×`, `412×823`)
- **Pengulangan:** 5 kali per halaman per fase (dengan 1 permintaan *warm-up*)
- **Agregasi:** Median via [`scripts/median-lh.mjs`](../../scripts/median-lh.mjs)
- **URL produksi publik:** `https://findseat-platform.vercel.app` (Vercel Hobby + Neon PostgreSQL Singapore, `/api/health` → `200 {"status":"ok","database":"connected"}`). *Catatan: URL produksi sebelum optimasi tidak tersedia karena deployment publik pertama dilakukan setelah PR #19 (`Week-14`) di-merge ke `master`.*

## 4. Hasil Pengukuran Sebelum Optimasi (Baseline)

### Halaman Katalog (`/tempat`) — Median 5 Run

Laporan HTML median: [`docs/praktikum/perf/baseline-tempat-median.html`](./perf/baseline-tempat-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 98 | 2408 | 35 | 0.0000 |
| 2 | 100 | 762 | 68 | 0.0018 |
| 3 | 99 | 759 | 119 | 0.0018 |
| 4 | 100 | 760 | 53 | 0.0018 |
| 5 | 100 | 760 | 52 | 0.0018 |
| **Median** | **100.0** | **760** | **53** | **0.0018** |

Metrik tambahan median: FCP `760 ms`, TTFB `4 ms`, JS Transfer `152.17 KiB`, Total Byte Weight `193.61 KiB`, LCP `elementRenderDelay` `122.70 ms`.

### Halaman Detail Tempat (`/tempat/perpustakaan-kampus`) — Median 5 Run

Laporan HTML median: [`docs/praktikum/perf/baseline-tempat-perpustakaan-kampus-median.html`](./perf/baseline-tempat-perpustakaan-kampus-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 100 | 766 | 56 | 0.0000 |
| 2 | 100 | 761 | 53 | 0.0000 |
| 3 | 100 | 761 | 58 | 0.0000 |
| 4 | 100 | 759 | 65 | 0.0000 |
| 5 | 100 | 760 | 68 | 0.0000 |
| **Median** | **100.0** | **761** | **58** | **0.0000** |

Metrik tambahan median: FCP `761 ms`, TTFB `4 ms`, JS Transfer `183.94 KiB`, Total Byte Weight `226.65 KiB`.

### Query Database Baseline

- **`daftarVenuePublik()` (`/tempat`):** **2 query**, mentransfer seluruh **74 baris `Seat`** ke Node.js untuk dihitung dengan `.filter()` di memori (`222.70 ms` wall-clock pada cold connection pertama).
- **`DetailTempatPage` (`/tempat/perpustakaan-kampus`):** **2 query** (`SELECT` seluruh kolom `Venue` dan `Seat`, termasuk `createdAt` yang tidak digunakan di UI).

## 5. Temuan Performa dari Audit

1. **Gambar:** Tidak ditemukan tag `<img>` maupun gambar raster eksternal pada `app/` dan `components/`. Elemen LCP adalah paragraf teks deskripsi halaman (`<p>`).
2. **Font:** Tidak ada permintaan font eksternal (`fonts.googleapis.com`). Aplikasi memakai system font stack (`Arial, Helvetica, sans-serif`) sehingga tidak ada *font render-blocking* maupun FOIT/FOUT.
3. **JavaScript Klien:**
   - Pada `/tempat/perpustakaan-kampus`, `CheckInForm` (beserta skema validasi **Zod**) diimpor statis meskipun belum ditampilkan sampai pengguna memilih kursi (`chunk 3ev_pmfc77im9.js`, `31.15 KiB` transfer / `105.22 KiB` raw).
   - `VenueListClient` tidak memakai `useDeferredValue` untuk input pencarian, tidak mem-memoize `categories` maupun handler reset, dan `VenueCard`/`SeatMap` tidak dibungkus `React.memo`.
4. **Database & Query:**
   - Tidak ditemukan pola N+1 loop pada `app/` maupun `lib/`, namun `daftarVenuePublik()` mengambil **semua baris `Seat`** hanya untuk menghitung `totalSeats` dan `availableSeats` di aplikasi (tidak efisien seiring pertumbuhan kursi).
   - `DetailTempatPage` menggunakan `include` tanpa `select` sehingga menarik kolom yang tidak dipakai (`createdAt`).
   - Kolom filter/pengurutan yang dipakai aplikasi dan API (`Venue.category`, `Venue.createdAt`, `Venue.name`, `Seat(venueId, status)`, `CheckIn(seatId, checkedOutAt)`, `CheckIn(userId, checkedInAt)`, `CheckIn.checkedInAt`) belum memiliki indeks.
5. **Streaming & Layout Shift:**
   - `app/tempat/page.tsx` menunggu `daftarVenuePublik()` selesai sebelum mengirim shell judul halaman.
   - Fallback `<Suspense>` untuk `<KartuCuaca />` tidak memiliki tinggi minimum yang setara dengan kartu cuaca hasil render sehingga memicu CLS `0.0018`.
6. **Cache Invalidation:**
   - `POST /api/v1/check-ins`, `PATCH /api/v1/check-ins/[checkInId]`, dan `DELETE /api/v1/check-ins/[checkInId]` mengubah status kursi tetapi belum memanggil `revalidateTag("venue", "max")`.
7. **Monitoring:** Belum ada `useReportWebVitals` dan endpoint `/api/v1/vitals` untuk menangkap metrik real-user (termasuk INP).

## 6. Implementasi Optimasi Gambar

Audit memastikan tidak ada elemen `<img>` maupun gambar raster di kode sumber FindSeat. Oleh karena itu, tidak diperlukan migrasi `<img>` ke `next/image` atau penambahan `remotePatterns` eksternal (prinsip *minimal change*). Apabila di kemudian hari foto tempat ditambahkan, wajib menggunakan `next/image` dengan `width`, `height`, `sizes` responsif, serta `loading="eager"` / `fetchPriority="high"` hanya pada gambar LCP.

## 7. Implementasi Optimasi Font

Audit memastikan tidak ada pemanggilan font eksternal (`fonts.googleapis.com` atau CDN font). Aplikasi menggunakan system font stack bawaan di `app/globals.css`, sehingga tidak menimbulkan tambahan request jaringan maupun CLS dari pertukaran font.

## 8. Implementasi Optimasi JavaScript dan Interaksi

1. **Dynamic import `CheckInForm` di [`app/tempat/[id]/DetailTempatClient.tsx`](../../app/tempat/[id]/DetailTempatClient.tsx):**
   - `CheckInForm` (dan dependensi Zod) kini dimuat secara dinamis (`next/dynamic` dengan `ssr: false` dan fallback loading state informatif) karena baru dirender setelah pengguna memilih kursi.
   - Hasil terukur pada `/tempat/perpustakaan-kampus`: JS transfer turun dari **`183.94 KiB` → `157.56 KiB` (-26.38 KiB / -14.3%)** dan TBT turun dari **`58 ms` → `31 ms` (-46.6%)**.
2. **Optimasi pencarian & render ulang di [`app/tempat/VenueListClient.tsx`](../../app/tempat/VenueListClient.tsx):**
   - Menambahkan `useDeferredValue(keyword)` agar pengetikan pada kotak pencarian tetap responsif.
   - Mem-memoize daftar `categories` (`useMemo`) dan callback `handleReset` (`useCallback`).
   - Membungkus [`components/VenueCard.tsx`](../../components/VenueCard.tsx) dan [`components/SeatMap.tsx`](../../components/SeatMap.tsx) dengan `React.memo` serta `availableCount`/`handleSeatSelect` di `DetailTempatClient`.
   - Memindahkan shell statis header `/tempat` ke Server Component (`app/tempat/page.tsx`) sehingga tidak ikut masuk ke hydration boundary `VenueListClient`.

## 9. Implementasi Perbaikan Query Database

1. **Diagnostik query lokal di [`lib/prisma.ts`](../../lib/prisma.ts):**
   - Menambahkan aktivasi log query opsional via environment variable `PRISMA_LOG_QUERIES=1` (tidak aktif secara default di produksi).
2. **Agregasi SQL tunggal di [`lib/layanan/venue.ts`](../../lib/layanan/venue.ts):**
   - Sebelum: 2 query Prisma (`findMany` + `IN` ke tabel `Seat`) yang mentransfer **74 baris `Seat`** dan melakukan `.filter()` di JavaScript.
   - Sesudah: **1 query `$queryRaw` terparameterisasi** dengan `LEFT JOIN`, `GROUP BY v.id`, dan `COUNT(s.id) FILTER (WHERE s.status = 'tersedia')` yang hanya mengembalikan **3 baris ringkasan**.
3. **Proyeksi kolom selektif di [`app/tempat/[id]/page.tsx`](../../app/tempat/[id]/page.tsx):**
   - Mengganti `include` dengan `select` eksplisit sehingga tidak lagi mengambil kolom `createdAt` dari `Venue` maupun `Seat`.

## 10. Indeks Database yang Ditambahkan

Diubah pada [`prisma/schema.prisma`](../../prisma/schema.prisma) dan dibuat melalui migrasi `20261229102845_performance_indexes` ([`migration.sql`](../../prisma/migrations/20261229102845_performance_indexes/migration.sql)):

| Tabel | Indeks | Alasan Pola Query Aktual |
|---|---|---|
| `Venue` | `Venue_category_createdAt_idx (category, createdAt)` | Filter kategori + urut `createdAt` pada `GET /api/v1/venues` |
| `Venue` | `Venue_createdAt_idx (createdAt)` | Urut `createdAt DESC` pada `GET /api/v1/venues` & `/admin/venues` |
| `Venue` | `Venue_name_idx (name)` | Urut nama pada `/admin/seats` |
| `Seat` | `Seat_venueId_status_idx (venueId, status)` | Agregasi kursi tersedia per venue (`daftarVenuePublik`) |
| `CheckIn` | `CheckIn_seatId_checkedOutAt_idx (seatId, checkedOutAt)` | Cek check-in aktif (`checkedOutAt IS NULL`) saat PATCH/DELETE |
| `CheckIn` | `CheckIn_userId_checkedInAt_idx (userId, checkedInAt)` | Riwayat check-in per pengguna urut `checkedInAt DESC` |
| `CheckIn` | `CheckIn_checkedInAt_idx (checkedInAt)` | Riwayat check-in global admin urut `checkedInAt DESC` |

Migrasi telah diterapkan pada `findseat_db` lokal dan `produk_uji` (dengan `prisma migrate deploy`). *Catatan: migrasi `20261225100000_add_crypto_receipts` dan `20261225135514_add_item_details` yang sebelumnya belum ter-apply di `findseat_db` ikut diterapkan secara aditif sebelum membuat migrasi indeks baru.*

## 11. Hasil `EXPLAIN ANALYZE`

Pengukuran dilakukan pada PostgreSQL `18.6` lokal (`Venue`: 3 baris, `Seat`: 74 baris, `CheckIn`: 4 baris):

| Query | Sebelum Indeks (Plan & Waktu) | Sesudah Indeks / Optimasi (Plan & Waktu) |
|---|---|---|
| `Q1` (Katalog baseline: Venue + seluruh Seat) | Merge Left Join + 2× Seq Scan (`74` rows), `0.237 ms`, `2` buffer hit | — |
| `Q1-OPT` (Agregasi tunggal `daftarVenuePublik` baru) | — | HashAggregate + Hash Right Join + 2× Seq Scan (`3` rows output), **`0.099 ms`**, `2` buffer hit |
| `Q2` (`Venue` filter `category` + order `createdAt DESC`) | Seq Scan + Sort, `0.262 ms` | Seq Scan + Sort, `0.051 ms` |
| `Q3` (`Venue` order `createdAt DESC`) | Seq Scan + Sort, `0.025 ms` | Seq Scan + Sort, `0.018 ms` |
| `Q4` (`Seat` count & filter `status` group by `venueId`) | HashAggregate + Seq Scan, `0.093 ms` | HashAggregate + Seq Scan, `0.082 ms` |
| `Q5` (`CheckIn` filter `userId` order `checkedInAt DESC`) | Seq Scan + Sort, `0.046 ms` | Seq Scan + Sort, `0.045 ms` |
| `Q6` (`CheckIn` count `seatId` + `checkedOutAt IS NULL`) | Aggregate + Seq Scan, `0.029 ms` | Aggregate + Seq Scan, `0.024 ms` |

**Analisis Objektif:** Karena ukuran tabel saat ini sangat kecil (3–74 baris, masing-masing muat dalam 1 *heap page*), query planner PostgreSQL secara rasional tetap memilih **Seq Scan** daripada Index Scan (biaya pembacaan 1 halaman tabel lebih rendah daripada 2+ I/O indeks). Indeks tetap bermanfaat dan akan dipilih otomatis oleh planner saat volume baris meningkat menjadi ribuan.

## 12. Implementasi Caching dan Streaming

- **Cache Components (`use cache`):** Tetap aktif dan kompatibel di `next.config.ts` (`cacheComponents: true`). Fungsi `daftarVenuePublik()` memakai `cacheLife("hours")` dan `cacheTag("venue")`.
- **Invalidasi Cache:** Menambahkan `revalidateTag("venue", "max")` pada endpoint API yang mengubah status kursi:
  - `POST /api/v1/check-ins` ([`app/api/v1/check-ins/route.ts`](../../app/api/v1/check-ins/route.ts))
  - `PATCH /api/v1/check-ins/[checkInId]` ([`app/api/v1/check-ins/[checkInId]/route.ts`](../../app/api/v1/check-ins/[checkInId]/route.ts))
  - `DELETE /api/v1/check-ins/[checkInId]` ([`app/api/v1/check-ins/[checkInId]/route.ts`](../../app/api/v1/check-ins/[checkInId]/route.ts))
- **Streaming React `<Suspense>`:** Halaman [`app/tempat/page.tsx`](../../app/tempat/page.tsx) kini menampilkan header dan deskripsi statis lebih awal, membungkus `<KartuCuaca />` dengan fallback `min-h-[46px]` (mengurangi CLS dari `0.0018` → `0.0011`), dan membungkus pengambilan data katalog (`<CatalogSection />`) dengan `<Suspense fallback={<CatalogSkeleton />}>`.

## 13. Implementasi Web Vitals Monitoring

- **Client Component [`components/WebVitalsReporter.tsx`](../../components/WebVitalsReporter.tsx):** Menggunakan `useReportWebVitals` dari `next/web-vitals` untuk mengumpulkan `TTFB`, `FCP`, `LCP`, `CLS`, dan `INP`. Mengirim payload menggunakan `navigator.sendBeacon` (dengan fallback `fetch(..., { keepalive: true })`) ke `/api/v1/vitals`. Dipasang satu kali di [`app/layout.tsx`](../../app/layout.tsx).
- **Route Handler [`app/api/v1/vitals/route.ts`](../../app/api/v1/vitals/route.ts):**
  - Tidak terhalang autentikasi agar dapat menerima telemetri performa dari halaman publik.
  - Memvalidasi payload dengan **Zod** (`name`, `value`, `rating`, `id`, `pathname` tanpa query string/hash, `delta`, `navigationType`).
  - Mencatat log JSON terstruktur tanpa PII (tidak mencatat IP, cookie, email, `userId`, maupun `User-Agent`).
  - Mengembalikan `204 No Content` dengan header `Cache-Control: no-store`.
- **Verifikasi live standalone server:**
  ```json
  {"event":"web_vital","timestamp":"2026-12-29T10:44:09.791Z","name":"INP","value":48.5,"rating":"good","id":"v5-probe-001","pathname":"/tempat","delta":48.5,"navigationType":"navigate"}
  ```

## 14. Hasil Pengukuran Setelah Optimasi

### Halaman Katalog (`/tempat`) — Median 5 Run

Laporan HTML median: [`docs/praktikum/perf/after-tempat-median.html`](./perf/after-tempat-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 100 | 766 | 31 | 0.0011 |
| 2 | 100 | 757 | 35 | 0.0011 |
| 3 | 100 | 759 | 21 | 0.0011 |
| 4 | 100 | 757 | 55 | 0.0011 |
| 5 | 100 | 757 | 32 | 0.0011 |
| **Median** | **100.0** | **757** | **32** | **0.0011** |

Metrik tambahan median: FCP `757 ms`, TTFB `3 ms`, JS Transfer `155.65 KiB`, Total Byte Weight `199.27 KiB`, LCP `elementRenderDelay` `82.48 ms`.

### Halaman Detail Tempat (`/tempat/perpustakaan-kampus`) — Median 5 Run

Laporan HTML median: [`docs/praktikum/perf/after-tempat-perpustakaan-kampus-median.html`](./perf/after-tempat-perpustakaan-kampus-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 100 | 769 | 32 | 0.0000 |
| 2 | 100 | 759 | 20 | 0.0000 |
| 3 | 100 | 758 | 21 | 0.0000 |
| 4 | 100 | 757 | 54 | 0.0000 |
| 5 | 100 | 757 | 31 | 0.0000 |
| **Median** | **100.0** | **758** | **31** | **0.0000** |

Metrik tambahan median: FCP `758 ms`, TTFB `3 ms`, JS Transfer `157.56 KiB`, Total Byte Weight `202.23 KiB`.

## 15. Tabel Perbandingan Sebelum dan Sesudah

### A. Halaman Katalog (`/tempat`, build produksi lokal)

| Metrik | Sebelum | Sesudah | Perubahan |
|---|---:|---:|---:|
| Lighthouse Score | 100.0 | 100.0 | 0.0 (tetap sempurna) |
| LCP | 760 ms | 757 ms | -3 ms (-0.4%) |
| TBT | 53 ms | 32 ms | **-21 ms (-39.6%)** |
| CLS | 0.0018 | 0.0011 | **-0.0007 (-38.9%)** |
| INP (Chromium 4× CPU, interaksi nyata) | *Belum diukur* | **56 ms** (`good`, ≤ 200 ms) | Terverifikasi Baik |
| JavaScript | 152.17 KiB | 155.65 KiB | +3.48 KiB (+2.3%)* |
| Jumlah query | 2 query (74 baris Seat) | 1 query (3 baris ringkasan) | **-1 query (-50%)** |

*\*Kenaikan kecil +3.48 KiB pada `/tempat` disebabkan penambahan `WebVitalsReporter` (`useReportWebVitals` + `next/web-vitals`) secara global di `app/layout.tsx`.*

### B. Halaman Detail Tempat (`/tempat/perpustakaan-kampus`, build produksi lokal)

| Metrik | Sebelum | Sesudah | Perubahan |
|---|---:|---:|---:|
| Lighthouse Score | 100.0 | 100.0 | 0.0 (tetap sempurna) |
| LCP | 761 ms | 758 ms | -3 ms (-0.4%) |
| TBT | 58 ms | 31 ms | **-27 ms (-46.6%)** |
| CLS | 0.0000 | 0.0000 | 0.0000 (ideal) |
| INP (Chromium 4× CPU, interaksi nyata) | *Belum diukur* | **56 ms** (`good`, ≤ 200 ms) | Terverifikasi Baik |
| JavaScript | 183.94 KiB | 157.56 KiB | **-26.38 KiB (-14.3%)** |
| Jumlah query | 2 query (select `*`) | 2 query (select kolom eksplisit) | Kolom `createdAt` tidak ditarik |

### C. Pengukuran INP Interaksi Nyata & Beacon Web Vitals (Sesudah Optimasi)

Diuji menggunakan Chromium Playwright (`412×823`, `deviceScaleFactor: 1.75`, CDP `Emulation.setCPUThrottlingRate: 4`) dengan `PerformanceObserver` (`type: "event"`, `durationThreshold: 16`) pada build produksi standalone:

- **`/tempat`:** `7` interaksi terukur (klik `#venue-search`, ketik `perpustakaan`, filter `Coworking` / `Perpustakaan` / `Semua`). **INP = `56 ms`** (`pointerdown` pada `#venue-search`, diikuti `keydown` `40 ms`, tombol filter `24–32 ms`).
- **`/tempat/perpustakaan-kampus`:** `6` interaksi terukur (klik kursi tersedia → memuat chunk dinamis `CheckInForm`, lalu ketik `Pengguna Uji` pada `#checkin-name`). **INP = `56 ms`** (`pointerdown` pada tombol kursi, diikuti pengetikan `#checkin-name` `16 ms`).
- **Log beacon nyata dari browser ke `POST /api/v1/vitals`:**
  ```json
  {"event":"web_vital","timestamp":"2026-12-29T10:51:48.181Z","name":"FCP","value":960,"rating":"good","id":"v6-1798541508116-6887637298228","pathname":"/tempat","delta":960,"navigationType":"navigate"}
  {"event":"web_vital","timestamp":"2026-12-29T10:51:48.278Z","name":"TTFB","value":114.1,"rating":"good","id":"v6-1798541508117-2015710994013","pathname":"/tempat","delta":114.1,"navigationType":"navigate"}
  {"event":"web_vital","timestamp":"2026-12-29T10:51:49.602Z","name":"LCP","value":960,"rating":"good","id":"v6-1798541508114-9132466692672","pathname":"/tempat","delta":960,"navigationType":"navigate"}
  {"event":"web_vital","timestamp":"2026-12-29T10:51:52.793Z","name":"FCP","value":244,"rating":"good","id":"v6-1798541512781-4466136635933","pathname":"/tempat/perpustakaan-kampus","delta":244,"navigationType":"navigate"}
  {"event":"web_vital","timestamp":"2026-12-29T10:51:52.799Z","name":"TTFB","value":6.3,"rating":"good","id":"v6-1798541512781-4559162067751","pathname":"/tempat/perpustakaan-kampus","delta":6.3,"navigationType":"navigate"}
  {"event":"web_vital","timestamp":"2026-12-29T10:51:54.134Z","name":"LCP","value":244,"rating":"good","id":"v6-1798541512779-8804372751027","pathname":"/tempat/perpustakaan-kampus","delta":244,"navigationType":"navigate"}
  ```

### D. Hasil Pengukuran URL Produksi Publik (Sesudah Optimasi — Vercel + Neon)

Diuji pada `https://findseat-platform.vercel.app` (PR #19 `Week-14` sudah di-merge ke `master`, terhubung ke Neon PostgreSQL Singapore).

#### 1. `https://findseat-platform.vercel.app/tempat` — Median 5 Run
Laporan HTML median: [`docs/praktikum/perf/prod-tempat-median.html`](./perf/prod-tempat-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 100 | 1197 | 87 | 0.0000 |
| 2 | 100 | 919 | 64 | 0.0000 |
| 3 | 100 | 909 | 0 | 0.0000 |
| 4 | 100 | 912 | 0 | 0.0000 |
| 5 | 100 | 902 | 60 | 0.0000 |
| **Median** | **100.0** | **912** | **60** | **0.0000** |

Metrik tambahan median: FCP `912 ms`, TTFB `29 ms`, JS Transfer `153.26 KiB`, Total Byte Weight `186.39 KiB`.

#### 2. `https://findseat-platform.vercel.app/tempat/perpustakaan-kampus` — Median 5 Run
Laporan HTML median: [`docs/praktikum/perf/prod-detail-median.html`](./perf/prod-detail-median.html)

| Run | Score | LCP (ms) | TBT (ms) | CLS |
|---|---:|---:|---:|---:|
| 1 | 99 | 916 | 124 | 0.0000 |
| 2 | 100 | 919 | 19 | 0.0000 |
| 3 | 100 | 914 | 42 | 0.0000 |
| 4 | 100 | 916 | 0 | 0.0000 |
| 5 | 100 | 930 | 0 | 0.0000 |
| **Median** | **100.0** | **916** | **19** | **0.0000** |

Metrik tambahan median: FCP `916 ms`, TTFB `30 ms`, JS Transfer `155.36 KiB`, Total Byte Weight `189.15 KiB`.

## 16. Analisis Hasil dan Regresi

- **Core Web Vitals:** Ketiga Core Web Vitals berada pada kategori **Baik** — **LCP** (`757 ms` / `758 ms`, ≤ `2500 ms`), **INP** (`56 ms` / `56 ms`, ≤ `200 ms`), dan **CLS** (`0.0011` / `0.0000`, ≤ `0.1`).
- **Dampak terbesar:**
  1. Dynamic import `CheckInForm` memangkas **26.38 KiB (-14.3%)** JavaScript awal pada halaman detail dan menurunkan TBT sebesar **46.6%**.
  2. Restrukturisasi Server Component + `useDeferredValue` + `React.memo` menurunkan TBT `/tempat` sebesar **39.6%** dan `elementRenderDelay` LCP dari `122.70 ms` → `82.48 ms` (**-32.8%**).
  3. Agregasi SQL tunggal menurunkan jumlah query `/tempat` sebesar **50%** dan memangkas baris yang dikirim dari database ke Node.js dari **74 baris → 3 baris**.
- **Trade-off / Regresi minor:** Penambahan `WebVitalsReporter` di root layout menambah `+3.48 KiB` JS transfer pada `/tempat`, tetapi manfaat observabilitas metrik real-user (termasuk INP) sebanding dan tidak menurunkan skor maupun TBT.
- **Hal yang masih menunggu eksternal:** Pengukuran URL produksi (Render + Neon belum di-deploy pada Modul 13). Branch `Week-14` sudah di-push ke `origin/Week-14` dan siap dibuatkan PR melalui `https://github.com/mrizkiruswan-lab/105224018-FindSeat/pull/new/Week-14`.

## 17. Referensi Bukti Pengujian

- [`docs/praktikum/perf/kondisi-uji.md`](./perf/kondisi-uji.md)
- [`docs/praktikum/perf/baseline-tempat-median.html`](./perf/baseline-tempat-median.html)
- [`docs/praktikum/perf/baseline-tempat-perpustakaan-kampus-median.html`](./perf/baseline-tempat-perpustakaan-kampus-median.html)
- [`docs/praktikum/perf/after-tempat-median.html`](./perf/after-tempat-median.html)
- [`docs/praktikum/perf/after-tempat-perpustakaan-kampus-median.html`](./perf/after-tempat-perpustakaan-kampus-median.html)
- [`scripts/median-lh.mjs`](../../scripts/median-lh.mjs)
- File JSON mentah di `docs/praktikum/perf/raw/*.report.json` diabaikan oleh `.gitignore`.

### Tangkapan Layar Bukti

**1. Lighthouse Median — `/tempat` (Sebelum Optimasi)**
![Lighthouse Baseline /tempat](./evidence/modul-14/01-lighthouse-baseline-tempat.png)

**2. Lighthouse Median — `/tempat` (Sesudah Optimasi)**
![Lighthouse After /tempat](./evidence/modul-14/02-lighthouse-after-tempat.png)

**3. Lighthouse Median — `/tempat/perpustakaan-kampus` (Sebelum Optimasi)**
![Lighthouse Baseline Detail](./evidence/modul-14/03-lighthouse-baseline-detail.png)

**4. Lighthouse Median — `/tempat/perpustakaan-kampus` (Sesudah Optimasi)**
![Lighthouse After Detail](./evidence/modul-14/04-lighthouse-after-detail.png)

**5. Halaman Katalog `/tempat` (Build Produksi)**
![Halaman Katalog /tempat](./evidence/modul-14/05-halaman-katalog-tempat.png)

**6. Halaman Detail `/tempat/perpustakaan-kampus` — Kursi 01 dipilih & `CheckInForm` dimuat dinamis**
![Halaman Detail Dynamic CheckInForm](./evidence/modul-14/06-halaman-detail-dynamic-checkin.png)

**7. Lighthouse Median Produksi — `https://findseat-platform.vercel.app/tempat`**
![Lighthouse Production /tempat](./evidence/modul-14/07-lighthouse-prod-tempat.png)

**8. Lighthouse Median Produksi — `https://findseat-platform.vercel.app/tempat/perpustakaan-kampus`**
![Lighthouse Production Detail](./evidence/modul-14/08-lighthouse-prod-detail.png)

## 18. Langkah Deployment

1. Pastikan seluruh pemeriksaan lokal dan CI lulus pada branch `Week-14` (lint, `tsc --noEmit`, unit, integrasi, build standalone).
2. Buat Pull Request dari `Week-14` ke branch utama setelah review dan tunggu status check CI hijau.
3. Pada tahap pre-deploy produksi (Render/Neon), jalankan migrasi secara aman:
   ```bash
   npx prisma migrate deploy
   ```
   Jangan jalankan `prisma migrate dev` atau `prisma db push` di produksi.
4. Build dan deploy image container (`Dockerfile` multi-stage standalone).
5. Jalankan *smoke test* produksi:
   - `GET /api/health` → `200`
   - `GET /tempat` & `GET /tempat/perpustakaan-kampus` → `200`
   - `POST /api/v1/vitals` dengan payload valid → `204` dan terlihat di log JSON terstruktur server.
6. Jalankan 5 pengulangan Lighthouse terhadap URL produksi untuk melengkapi perbandingan lingkungan produksi.

## 19. Langkah Rollback

Jika ditemukan regresi performa atau error setelah deployment:

1. **Rollback aplikasi:**
   - Pada platform hosting (Render), lakukan *rollback* ke image/commit produksi sebelumnya (`9ebded5`).
   - Di Git (jika perlu membatalkan commit optimasi secara aman tanpa force push):
     ```bash
     git revert <commit-hash-optimasi>
     git push origin Week-14
     ```
2. **Rollback indeks database (opsional):**
   - Migrasi `20261229102845_performance_indexes` bersifat **aditif** (hanya `CREATE INDEX`, tanpa mengubah atau menghapus data/kolom), sehingga aman dibiarkan terpasang saat rollback aplikasi.
   - Jika indeks harus dihapus karena beban tulis, jalankan `DROP INDEX IF EXISTS` secara eksplisit di luar jam sibuk:
     ```sql
     DROP INDEX IF EXISTS "CheckIn_seatId_checkedOutAt_idx";
     DROP INDEX IF EXISTS "CheckIn_userId_checkedInAt_idx";
     DROP INDEX IF EXISTS "CheckIn_checkedInAt_idx";
     DROP INDEX IF EXISTS "Seat_venueId_status_idx";
     DROP INDEX IF EXISTS "Venue_category_createdAt_idx";
     DROP INDEX IF EXISTS "Venue_createdAt_idx";
     DROP INDEX IF EXISTS "Venue_name_idx";
     ```

## 20. Kesimpulan

Seluruh optimasi inti Modul 14 telah diterapkan dan diverifikasi pada branch `Week-14`: pengurangan JS awal melalui dynamic import `CheckInForm`, optimasi interaksi pencarian dan render ulang (`useDeferredValue`, `useMemo`, `useCallback`, `React.memo`), penyatuan query katalog menjadi 1 agregasi SQL terparameterisasi, penambahan 7 indeks berbasis pola query aktual melalui migrasi Prisma, streaming `<Suspense>` dengan fallback anti-CLS, kelengkapan invalidasi cache tag `venue` pada API check-in, serta pemantauan Web Vitals real-user (`useReportWebVitals` → `/api/v1/vitals`). Seluruh pengujian otomatis (ESLint 0 error, TypeScript bersih, `prisma validate` valid, 65 unit test, 91 integrasi test, dan production build 22/22 rute) lulus tanpa regresi fungsional.
