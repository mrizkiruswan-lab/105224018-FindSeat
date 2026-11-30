# Dokumen Teknis Modul 8 — RESTful API dengan Route Handlers

**Nama:** M. Rizki Ruswan  
**NIM:** 105224018  
**Repositori:** https://github.com/mrizkiruswan-lab/105224018-FindSeat  
**Resource utama:** Venue

> **Catatan status:** Dokumentasi ini membedakan hasil yang sudah diperiksa
> dari pengujian manual. Tidak ada request API yang dijalankan pada database;
> kolom actual dan pass/fail sengaja kosong.

## 1. Daftar Endpoint

`docs/kebutuhan.md` tidak ditemukan di workspace. Maka uraian kebutuhan di
bawah dirujuk dari fitur dan CRUD yang sudah ada pada FindSeat, bukan dari ID
kebutuhan yang tidak tersedia. Semua path di bawah berada di bawah
`http://localhost:3000/api/v1`.

| Method | Path | Kebutuhan/fitur aktual | Status yang mungkin |
|---|---|---|---|
| GET | `/venues` | Melihat daftar Venue dengan pagination dan filter kategori | 200, 400 |
| POST | `/venues` | Membuat Venue; memerlukan sesi admin | 201, 400, 401, 403, 409, 422 |
| GET | `/venues/{venueId}` | Melihat detail Venue berdasarkan ID | 200, 400, 404 |
| PATCH | `/venues/{venueId}` | Memperbarui sebagian field Venue; memerlukan sesi admin | 200, 400, 401, 403, 404, 409, 422 |
| DELETE | `/venues/{venueId}` | Menghapus Venue jika tidak dibatasi relasi; memerlukan sesi admin | 204, 400, 401, 403, 404, 409 |
| GET | `/venues/{venueId}/seats` | Melihat Seat yang berelasi dengan Venue | 200, 400, 404 |

`PUT` tidak diimplementasikan. Ringkasan route dan kontrak lengkap tersedia di
[OpenAPI](../api/openapi.yaml).

## 2. Implementasi Route Handler dan Validasi

```text
app/api/v1/venues/route.ts
  GET   koleksi: validasi query, filter category, pagination dan total
  POST  koleksi: admin, JSON, Zod, create, 201 dan Location

app/api/v1/venues/[venueId]/route.ts
  GET     detail Venue
  PATCH   update parsial
  DELETE  hapus Venue

app/api/v1/venues/[venueId]/seats/route.ts
  GET     Seat yang berelasi dengan Venue

lib/validations/venue.ts
  Zod body create/PATCH, query dan ID

lib/api/problem-details.ts
  Problem Details, JSON body, validasi body dan pembacaan ID
```

Prisma menggunakan `prisma.venue` dan `prisma.seat`. ID adalah `Int` auto
increment; validasi path menerima bilangan bulat positif sampai
`2_147_483_647`. POST mewajibkan `slug`, `name`, `category`, `location`, dan
`description`. PATCH menerima subset field yang sama, tetapi object kosong
ditolak. String body di-trim oleh Zod. Query koleksi memiliki default `page=1`
dan `limit=10`, batas maksimum `limit=50`, serta filter `category`.

Pemetaan validasi dan error aktual:

| Kondisi | Status |
|---|---:|
| Query, ID path, atau JSON rusak/tidak valid | 400 |
| JSON valid tetapi body gagal validasi Zod | 422 |
| Venue tidak ditemukan / Prisma `P2025` | 404 |
| Slug unik bertabrakan / Prisma `P2002` | 409 |
| Hapus Venue terhalang FK / Prisma `P2003` atau `P2014` | 409 |
| Hapus Venue berhasil | 204 tanpa body |

POST, PATCH, dan DELETE memeriksa sesi NextAuth dan role `ADMIN`. GET koleksi,
detail, dan Seat tidak memerlukan sesi.

## 3. Format Problem Details

Semua contoh error memakai header:

```http
Content-Type: application/problem+json
```

### 400 — JSON tidak valid

```http
HTTP/1.1 400 Bad Request
Content-Type: application/problem+json
```

```json
{
  "type": "about:blank",
  "title": "Bad Request",
  "status": 400,
  "detail": "Request body harus berisi JSON yang valid.",
  "instance": "/api/v1/venues"
}
```

### 404 — Venue tidak ditemukan

```http
HTTP/1.1 404 Not Found
Content-Type: application/problem+json
```

```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Venue tidak ditemukan.",
  "instance": "/api/v1/venues/2147483647"
}
```

### 409 — Slug duplikat

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json
```

```json
{
  "type": "about:blank",
  "title": "Conflict",
  "status": 409,
  "detail": "Slug Venue sudah digunakan.",
  "instance": "/api/v1/venues"
}
```

DELETE yang tertahan relasi juga menghasilkan 409, dengan detail bahwa Venue
masih memiliki kursi atau relasi yang membatasi penghapusan.

### 422 — Body tidak memenuhi validasi

Contoh ini mengasumsikan field lainnya valid dan `name` berisi `"A"`.

```http
HTTP/1.1 422 Unprocessable Content
Content-Type: application/problem+json
```

```json
{
  "errors": [
    {
      "path": "name",
      "message": "Nama Venue minimal 3 karakter"
    }
  ],
  "type": "about:blank",
  "title": "Unprocessable Content",
  "status": 422,
  "detail": "Request body tidak sesuai dengan skema.",
  "instance": "/api/v1/venues"
}
```

`errors` merupakan extension dari helper untuk detail issue Zod. Urutan
property JSON tidak memiliki makna bagi konsumen.

## 4. Spesifikasi OpenAPI

Spesifikasi berada di [docs/api/openapi.yaml](../api/openapi.yaml) dan
mendefinisikan OpenAPI `3.1.0`, server lokal `/api/v1`, enam operasi, parameter
ID `Int`, enum status Seat, body create/PATCH, header `Location`, respons
Problem Details, `components`, `$ref`, dan operationId unik.

**Hasil pemeriksaan aktual:**

- `js-yaml` berhasil mem-parse YAML.
- Ditemukan enam operationId unik dan 50 referensi lokal yang terselesaikan.
- Redocly CLI tidak tersedia secara lokal. Percobaan tanpa instalasi
  `npx --no-install @redocly/cli lint docs/api/openapi.yaml` berakhir dengan
  exit code 1 dan pesan bahwa `@redocly/cli@2.85.0` tidak tersedia.
- Perintah build-docs tanpa instalasi juga gagal karena paket yang sama tidak
  tersedia. `docs/api/index.html` tidak terbentuk.
- Redocly lint **belum berhasil dijalankan**; karena itu tidak ada klaim bahwa
  lint bebas error. Dependensi tidak diinstal ulang.

Perbandingan dengan handler menunjukkan path, metode, status, tipe body, dan
header `Location` sesuai. Ada satu batas representasi yang perlu dicatat:
OpenAPI menetapkan `security: []` sesuai kontrak yang diminta, sedangkan
handler aktual mewajibkan sesi admin NextAuth untuk operasi tulis. Kebutuhan
sesi ditulis pada deskripsi operasi dan respons 401/403; belum ada
`securityScheme` cookie yang didefinisikan.

## 5. Hasil Pengujian Manual

Rincian URL, body, perintah `curl.exe`, serta enam assertion Bruno terdapat di
[manual-tests.md](../api/manual-tests.md). Seed mendefinisikan
`perpustakaan-kampus` dengan 30 Seat, `ruang-belajar` dengan 20 Seat, dan
`coworking-space` dengan 24 Seat. ID aktual harus diambil dari respons API;
seed menggunakan upsert dan tidak menjamin ID tertentu.

Berikut 16 skenario yang direncanakan. Kolom actual dan pass/fail kosong karena
belum ada request yang dijalankan.

| No. | Request | Status harapan | Status aktual | Lulus/Gagal |
|---:|---|---:|---|---|
| 1 | `GET /venues` | 200 |  |  |
| 2 | `GET /venues?page=1&limit=50&category=Perpustakaan` | 200 |  |  |
| 3 | `GET /venues?limit=51` | 400 |  |  |
| 4 | `POST /venues` dengan body Venue dummy valid | 201 + `Location` |  |  |
| 5 | `POST /venues` ulang dengan slug yang sama | 409 |  |  |
| 6 | `POST /venues` dengan JSON rusak | 400 |  |  |
| 7 | `POST /venues` dengan field body tidak valid | 422 |  |  |
| 8 | `GET /venues/{seedVenueId}` | 200 |  |  |
| 9 | `GET /venues/abc` | 400 |  |  |
| 10 | `GET /venues/{missingVenueId}` | 404 |  |  |
| 11 | `PATCH /venues/{createdVenueId}` dengan satu field | 200 |  |  |
| 12 | `PATCH /venues/{createdVenueId}` dengan `{}` | 422 |  |  |
| 13 | `PATCH /venues/{missingVenueId}` | 404 |  |  |
| 14 | `GET /venues/{seedVenueId}/seats` | 200 |  |  |
| 15 | `DELETE /venues/{seedVenueId}` yang masih memiliki Seat | 409 |  |  |
| 16 | `DELETE /venues/{createdVenueId}` setelah pengujian | 204 tanpa body |  |  |

**Persentase kelulusan:** belum dapat dihitung karena 0 dari 16 skenario telah
dijalankan. Target praktikum adalah minimal 90%. Tidak ada tangkapan layar
Bruno, Thunder Client, atau `curl -i` yang dilampirkan karena pengujian manual
belum dilakukan. Skenario mutasi hanya boleh dijalankan pada database dummy
lokal yang telah dipastikan; C15 khususnya harus dipastikan menunjuk Venue
dummy yang masih memiliki Seat.

## 6. Keputusan Teknis dan Kendala

- **400 vs 422:** 400 dipakai untuk request yang tidak dapat diproses sebagai
  query/path/JSON yang valid. JSON yang valid tetapi isinya gagal skema Zod
  menghasilkan 422.
- **409 pada DELETE:** Venue memiliki relasi `Venue.seats`; foreign key
  `Seat.venue` menggunakan `onDelete: Restrict`. Venue dengan Seat tidak dapat
  dihapus. Seat yang memiliki CheckIn juga dibatasi oleh `onDelete: Restrict`.
  Penghapusan Venue yang gagal karena FK dikembalikan sebagai 409.
- **409 lainnya:** slug Venue unik; benturan `P2002` pada create/update
  menghasilkan 409.
- **Pagination:** default halaman 1 dan limit 10; limit dibatasi maksimum 50
  untuk mengendalikan ukuran respons.
- **PATCH:** skema menggunakan partial Venue dengan pemeriksaan bahwa minimal
  satu field dikirim. Body kosong tidak menjadi update tanpa perubahan.
- **Pengujian database:** tidak dilakukan karena target koneksi tidak
  diverifikasi sebagai database dummy lokal. Nilai `.env` tidak dibaca dan
  tidak ada operasi mutasi database yang dijalankan.
- **OpenAPI:** Redocly tidak terpasang dan tidak diinstal karena instruksi
  proyek melarang instalasi ulang dependensi. Karena itu lint dan build HTML
  masih merupakan kendala yang belum terselesaikan.

## 7. Catatan Pemanfaatan AI

AI digunakan untuk membantu menelusuri struktur project, schema Prisma/Zod,
Route Handler, helper Problem Details, OpenAPI, dan menyusun draf dokumentasi
serta kasus uji. Hasil AI diverifikasi dengan membaca ulang handler dan seed,
menjalankan TypeScript type-check, ESLint, lima uji validasi sintetis, serta
memeriksa sintaks YAML dan referensi OpenAPI.

Verifikasi tersebut tidak menggantikan pengujian manual endpoint. Tidak ada
request API atau mutasi pada database yang dilakukan, sehingga hasil
pengujian manual tetap kosong sampai dijalankan pada database dummy lokal.
