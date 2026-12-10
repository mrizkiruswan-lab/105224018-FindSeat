# Dokumen Teknis Modul 9 — Konsumsi Layanan dan Pengujian API

**Nama/NIM:** M. Rizki Ruswan / 105224018
**Repositori:** https://github.com/mrizkiruswan-lab/105224018-FindSeat
**Branch/revisi dasar:** `praktikum/modul-09` / `5c84e83abad0f419ab08f9610bdd7c8d0eef9c8e`

Dokumen ini merangkum implementasi di repositori dan bukti yang tersimpan di
[catatan bukti Modul 9](../../notes/modul-09-bukti.md). Hasil lint memakai
lokasi kontrak yang benar-benar ada, yaitu
[docs/api/openapi.yaml](../api/openapi.yaml).

## 1. Layanan Eksternal

| Aspek | Implementasi |
|---|---|
| Layanan | Open-Meteo Weather Forecast API |
| Dokumentasi | [open-meteo.com/en/docs](https://open-meteo.com/en/docs) |
| Endpoint upstream | `/v1/forecast` |
| Data yang diminta | Suhu terkini `temperature_2m` untuk koordinat default `-6.23, 106.78`, dengan zona waktu `Asia/Jakarta`. |
| Bentuk keluaran aplikasi | `{ suhuC: number, waktu: string }`, misalnya `31.2` dan `2026-10-16T15:30` pada contoh kontrak OpenAPI. |
| Environment variable | `CUACA_API_URL`; `.env.example` juga menyediakan nama `CUACA_API_KEY` untuk layanan lain yang membutuhkan kunci. Integrasi Open-Meteo ini tidak mengirim API key. |
| Timeout | 3.000 ms melalui `AbortSignal.timeout(3000)`. |
| Validasi | Zod memeriksa `current.time` sebagai string dan `current.temperature_2m` sebagai angka sebelum data dipetakan. |
| Kegagalan/fallback | Status upstream bukan sukses, format respons tidak sesuai, timeout, atau galat fetch menghasilkan `null` dan log server. `GET /api/v1/cuaca` menerjemahkan `null` menjadi HTTP 503 Problem Details. Katalog tetap dapat dipakai dan menampilkan pesan bahwa data suhu belum tersedia. |
| Cache | Fetch upstream menggunakan `cache: "no-store"`; respons sukses endpoint juga mengirim `Cache-Control: no-store`. |

Isi `.env.example` yang tersedia di repositori hanya memuat nama variabel:

```dotenv
DATABASE_URL=
CUACA_API_URL=
CUACA_API_KEY=
```

Open-Meteo menyatakan layanan gratisnya untuk penggunaan non-komersial,
termasuk penggunaan pendidikan, dengan batas yang dipublikasikan kurang dari
10.000 panggilan per hari, 5.000 per jam, dan 600 per menit. Data tunduk pada
lisensi CC BY 4.0 dan atribusi sumber perlu dipertahankan; UI mencantumkan
“sumber Open-Meteo”. Batas dan ketentuan dapat berubah, sehingga rujuk
[Terms & Privacy Open-Meteo](https://open-meteo.com/en/terms) sebelum penggunaan
di luar praktikum.

Bukti berikut disalin dari catatan pengujian yang tersimpan, bukan hasil
permintaan curl yang dijalankan ulang pada saat penyusunan dokumen ini.

**Respons sukses yang tercatat:**

```http
HTTP/1.1 200 OK
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch
cache-control: no-store
content-type: application/json
Date: Sat, 05 Dec 2026 17:31:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"suhuC":26.5,"waktu":"2026-12-06T00:30"}
```

**Respons layanan gagal yang tercatat:**

```http
HTTP/1.1 503 Service Unavailable
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch
content-type: application/problem+json
Date: Sat, 05 Dec 2026 16:45:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"type":"about:blank","title":"Service Unavailable","status":503,"detail":"Layanan cuaca belum dapat dihubungi. Coba lagi beberapa saat.","instance":"/api/v1/cuaca"}
```

Catatan untuk kegagalan juga merekam log `cuaca: gagal TypeError` saat URL
upstream sementara diarahkan ke domain `.invalid`; URL kemudian dikembalikan
ke Open-Meteo.

## 2. Strategi Cache

Konfigurasi aktual di `next.config.ts`:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
```

| Jenis data | Profil cache | Tag | Pembatalan |
|---|---|---|---|
| Data katalog Venue publik beserta ringkasan kursi | `cacheLife("hours")` di `daftarVenuePublik()`; fungsi memakai `"use cache"` dan mengurutkan Venue berdasarkan `id`. Waktu `diambilPada` dibuat ketika fungsi cache dijalankan ulang dan ikut tersaji dari cache. | `venue` | `revalidateTag("venue", "max")` setelah mutasi Venue berhasil melalui POST, PATCH, DELETE, Server Action Venue, atau perubahan kursi yang memengaruhi ringkasan katalog. |
| Data yang bergantung pada sesi/pengguna | Tidak dimasukkan ke cache bersama `daftarVenuePublik()` dan tidak diberi tag cache bersama pada implementasi Modul 9. | Tidak ada tag bersama. | Tidak ada invalidasi cache bersama untuk data personal; mutasi Venue/kursi tetap merevalidasi tag `venue` karena mengubah katalog publik. |
| Cuaca upstream | Tidak di-cache (`fetch` memakai `no-store`). | Tidak ada. | Tidak berlaku. |

Pengamatan berikut direkam langsung dari `/tempat` di dev server lokal pada
10–11 Desember 2026 (WIB). Pengamatan keempat setelah mutasi tidak dilakukan:
tidak ada mutasi database yang dijalankan untuk membuat bukti ini.

1. Halaman katalog berhasil dimuat: **23.56.16 WIB**
2. Katalog tetap tampil saat layanan cuaca gagal: **23.59.23 WIB**
3. Halaman katalog berhasil dimuat kembali setelah server lokal normal: **00.02.50 WIB**
4. Setelah mutasi: **Tidak diamati; mutasi tidak dijalankan.**

## 3. Kondisi Antarmuka

`/tempat` memakai `loading.tsx` untuk menampilkan kerangka katalog ketika
konten dimuat. Kartu cuaca berjalan di dalam `<Suspense>` tersendiri, sehingga
kegagalan layanan cuaca hanya menampilkan status parsial
“Data suhu kampus belum tersedia. Katalog tetap dapat digunakan.” Jika halaman
katalog sendiri gagal, `error.tsx` menampilkan “Katalog gagal dimuat” dan tombol
“Coba lagi”.

Tangkapan layar dibuat langsung dari halaman `/tempat` pada dev server lokal.
Kondisi cuaca gagal disimulasikan dengan `CUACA_API_URL` menuju port lokal yang
tidak aktif; kondisi galat katalog disimulasikan dengan `DATABASE_URL` dummy
ke port lokal yang tidak aktif. Tidak ada berkas konfigurasi atau data Venue
yang diubah untuk simulasi ini.

### Bukti screenshot

**Kondisi memuat (`loading.tsx`):**

![Screenshot halaman katalog saat skeleton loading tampil](./evidence/modul-09-memuat.png)

**Kondisi sebagian (cuaca gagal, katalog tetap tampil):**

![Screenshot katalog tetap tampil saat layanan cuaca tidak tersedia](./evidence/modul-09-cuaca-gagal.png)

**Kondisi galat halaman katalog (`error.tsx`):**

![Screenshot error boundary katalog dengan tombol Coba lagi](./evidence/modul-09-katalog-gagal.png)

**Kondisi katalog normal:**

![Screenshot halaman katalog berhasil dimuat](./evidence/modul-09-katalog-sukses.png)

## 4. Pengujian API

Kontrak berada di `docs/api/openapi.yaml`. OpenAPI mendefinisikan skema
Problem Details bernama `ProblemDetails`; respons error memakai
`application/problem+json`.

| Endpoint | Skenario uji | Status/ketentuan harapan dari OpenAPI | Hasil terbaru |
|---|---|---|---|
| `GET /api/v1/venues` | Daftar Venue dan metadata pagination | 200 | Lulus |
| `GET /api/v1/venues?page=0` | Query tidak valid | 400 | Lulus |
| `POST /api/v1/venues` | Membuat Venue valid | 201 dan header `Location` ke Venue baru | Lulus; juga memeriksa `revalidateTag("venue", "max")` |
| `POST /api/v1/venues` | JSON rusak | 400 dan Problem Details | Lulus |
| `POST /api/v1/venues` | Field wajib tidak valid | 422 dan Problem Details | Lulus |
| `POST /api/v1/venues` | Kategori kurang dari panjang minimum | 422 dan Problem Details | Lulus; `category` adalah string bebas, bukan enum |
| `GET /api/v1/venues/{venueId}` | Venue ditemukan | 200 | Lulus |
| `GET /api/v1/venues/{venueId}` | Venue tidak ditemukan | 404 dan Problem Details | Lulus |
| `PATCH /api/v1/venues/{venueId}` | Memperbarui deskripsi valid | 200 | Lulus; juga memeriksa `revalidateTag("venue", "max")` |
| `PATCH /api/v1/venues/{venueId}` | Deskripsi tidak memenuhi validasi | 422 dan Problem Details | Lulus |
| `DELETE /api/v1/venues/{venueId}` | Menghapus Venue, lalu GET ID yang sama | 204 tanpa body, kemudian 404 | Lulus; DELETE memeriksa invalidasi tag |
| `DELETE /api/v1/venues/{venueId}` | Venue tidak ditemukan | 404 dan Problem Details | Lulus |
| `GET /api/v1/cuaca` | Data cuaca tersedia | 200 dan `Cache-Control: no-store` | Lulus |
| `GET /api/v1/cuaca` | Layanan cuaca gagal | 503 dan `application/problem+json` | Lulus |

OpenAPI juga mendefinisikan 400 untuk ID path tidak valid; 401, 403, dan 409
untuk operasi tulis sesuai kondisi autentikasi/konflik; serta 404/409 untuk
PATCH/DELETE. Skenario tersebut tidak tercakup sebagai kasus tersendiri pada
berkas tes Modul 9 di atas.

Empat tes unit tambahan untuk `ambilCuaca()` memverifikasi pemetaan respons
valid dan parameter `current`, status upstream 503, perubahan bentuk respons,
serta timeout. Tes memakai fetch tiruan dan tidak menghubungi Open-Meteo.

**Hasil terbaru `npm run test:run`:**

```text
Test Files  7 passed (7)
Tests       33 passed (33)
```

Vitest mengeluarkan peringatan bahwa `vite-tsconfig-paths` tidak lagi
diperlukan untuk resolusi path native Vite, tetapi suite tetap lulus.

**Hasil lint OpenAPI terbaru:**

- `npx @redocly/cli lint docs/openapi.yaml` gagal menemukan berkas karena path
  tersebut tidak ada di repositori.
- `npx @redocly/cli lint docs/api/openapi.yaml` berhasil: kontrak valid dengan
  empat warning, tanpa error. Warning yang dilaporkan: `info.license` tidak
  diisi, server menunjuk ke `localhost`, operasi cuaca tidak mendefinisikan
  respons 4XX, dan komponen `VenueInputFields` dianggap tidak terpakai.

**Bukti uji mutasi:** catatan bukti merekam perubahan sementara status validasi
POST dari 422 menjadi 400. Tes field wajib kosong gagal dengan
`expected 400 to be 422`; perubahan kemudian dipulihkan ke 422. Setelah
pemulihan, suite terbaru kembali lulus 33/33. Rincian tersimpan di
[catatan bukti](../../notes/modul-09-bukti.md).

Koleksi Postman yang dapat diimpor tersedia di
[docs/api/FindSeat.postman_collection.json](../api/FindSeat.postman_collection.json).
Atur `baseUrl`, `venueId`, dan cookie admin pada variabel koleksi sebelum
menguji endpoint terkait. Operasi POST/DELETE mengubah data; jalankan hanya
pada database uji.

## 5. Keputusan Teknis

- Profil `hours` dipakai untuk data katalog publik yang dapat digunakan
  bersama dan tidak memerlukan pembacaan basis data pada setiap kunjungan.
  Ringkasan kursi tetap ikut dihitung sebagai bagian dari data katalog.
- `revalidateTag("venue", "max")` memilih strategi stale-while-revalidate:
  data lama dapat tetap disajikan sambil cache diperbarui setelah invalidasi.
  Profil `"max"` mengikuti pola API Next.js yang digunakan proyek; tidak
  memakai `revalidateTag(tag, { expire: 0 })`, yang memaksa cache langsung
  kedaluwarsa dan dapat membuat permintaan berikutnya menunggu regenerasi.
- Invalidasi hanya dilakukan setelah mutasi berhasil dan memakai tag yang
  sama persis, `venue`, dengan `cacheTag("venue")`.
- `vi.mock` mengganti modul yang diimpor (antara lain `server-only`,
  `next/cache`, auth, dan fungsi cuaca pada tes Route Handler). `vi.stubGlobal`
  mengganti global `fetch` untuk tes integrasi `ambilCuaca()`. Pemisahan ini
  menjaga tes deterministik dan mencegah tes otomatis bergantung pada layanan
  eksternal atau jaringan.

## 6. Kendala dan Penyelesaian

- Instruksi menyebut `docs/openapi.yaml`, tetapi berkas proyek ada di
  `docs/api/openapi.yaml`. Perintah yang memakai path instruksi dijalankan dan
  gagal karena berkas tidak ditemukan; lint terhadap path aktual berhasil
  dengan empat warning yang dirinci pada bagian Pengujian API.
- Suite terbaru lulus 33 tes. Uji mutasi yang tercatat membuktikan kontrak
  menolak perubahan status validasi yang keliru.
- Koleksi Postman lokal tersedia di
  [docs/api/FindSeat.postman_collection.json](../api/FindSeat.postman_collection.json).
  Tiga kondisi antarmuka Modul 9 sudah ditangkap pada dev server lokal dengan
  kegagalan cuaca/database disimulasikan melalui environment proses saja.
  Kendala pribadi: **Belum dikonfirmasi oleh pengguna.**

## 7. Catatan Pemanfaatan AI

**Agent:** AI assistant using Copilot SDK in VS Code.

| Bagian | Ringkasan prompt pengguna | Bagian pekerjaan yang dibantu |
|---|---|---|
| Persiapan | Telaah struktur proyek, identifikasi entitas/API, siapkan dependency dan database uji terpisah. | Pemeriksaan struktur dan branch, konfigurasi Vitest, test database, serta validasi dasar. |
| Bagian 1 | Tambahkan konsumsi Open-Meteo, endpoint cuaca, dokumentasi OpenAPI, dan bukti respons sukses/gagal. | Implementasi layanan eksternal, validasi, timeout, fallback, Route Handler, dan kontrak. |
| Bagian 2 | Aktifkan Cache Components, cache data katalog, dan invalidasi cache pada mutasi. | Cache Venue bersama, label waktu, dan revalidasi tag. |
| Bagian 3 | Tambahkan kartu cuaca, loading/error UI, serta uji kondisi halaman. | UI cuaca parsial, Suspense, skeleton, dan error boundary. |
| Bagian 4 | Rencanakan kasus API dari OpenAPI, buat tes handler, dan verifikasi database uji. | Tabel rencana, tes koleksi/detail, validasi dan isolasi test database. |
| Bagian 5 | Buat tes layanan cuaca, demonstrasikan uji mutasi, lalu jalankan verifikasi akhir dan siapkan commit/PR. | Mock fetch/cuaca, uji mutasi, pemeriksaan suite/type/lint/OpenAPI, dan pencatatan hasil. |
| Diagnosis | Periksa keluaran terminal, dev overlay, dan berkas terakhir sebelum mengubah kode. | Pemeriksaan ulang tidak mereproduksi galat aplikasi; tidak ada perubahan kode dibuat. |
| Dokumen ini | Susun laporan dan lengkapi bukti Modul 9 berdasarkan repositori serta observasi lokal tanpa mengarang data. | Pengumpulan sumber, observasi browser langsung, pembuatan screenshot empat kondisi, dan dokumentasi simulasi kegagalan. Mutasi database tidak dijalankan. |

Perintah utama yang dijalankan untuk penyusunan dokumen ini:

```text
npm run test:run
npx @redocly/cli lint docs/openapi.yaml
npx @redocly/cli lint docs/api/openapi.yaml
git status --short
git log -5 --oneline --decorate
git show --stat --oneline 5c84e83
```

Hasil diverifikasi dengan mencocokkan dokumentasi terhadap kode layanan, Route
Handler, fungsi cache, konfigurasi Next.js/Vitest, tes, kontrak OpenAPI, catatan
bukti, dan riwayat commit. Tes API memiliki pemeriksaan agar hanya memakai
database `produk_test`; tes cuaca memakai tiruan, bukan layanan eksternal asli.

---

### Status bukti observasi

- Waktu observasi pertama hingga ketiga: **23.56.16, 23.59.23, dan 00.02.50 WIB**.
- Waktu setelah mutasi: tidak diamati karena tidak menjalankan mutasi database.
- Screenshot memuat, sebagian, galat, dan normal tersedia di
  [folder evidence](./evidence/).
- Koleksi Postman: [docs/api/FindSeat.postman_collection.json](../api/FindSeat.postman_collection.json).
- Kendala pribadi: belum dikonfirmasi oleh pengguna.
