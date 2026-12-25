# Audit Awal Milestone 3

## Struktur Utama

- `app/`: halaman App Router, Server Action, NextAuth, dan Route Handler.
- `components/`: komponen React UI.
- `lib/`: Prisma, authorization, API Problem Details, validation, dan layanan
  cuaca.
- `prisma/`: schema, migration, dan seed.
- `tests/`: unit, API, dan external service test.
- `docs/`: API, security, praktikum, dan bukti.

## Kondisi Versi dan Database

Proyek menggunakan Next.js 16.5.1, React 19.3.0, TypeScript 5, Prisma 7.10.1,
PostgreSQL, Zod 4.6.7, NextAuth 5 beta, Argon2id, dan Vitest 5.1.2.

Schema mempunyai `User`, `Venue`, `Seat`, dan `CheckIn`. Relasi penggunaan
kursi/akun sudah tersedia. Database pengujian dipisahkan sebagai `produk_test`.

## Gap Analysis

| Persyaratan | Kondisi Sekarang | Kekurangan | Rencana | Prioritas |
|---|---|---|---|---|
| REST API minimal 5 endpoint | 6 endpoint Venue/Seat plus cuaca tersedia | CheckIn belum memiliki REST API | Tambah collection/detail CheckIn | Critical |
| Problem Details RFC 9457 | Venue API sudah menggunakan helper | Belum seluruh operasi CheckIn | Gunakan helper terpusat pada seluruh CheckIn | High |
| OpenAPI | File OpenAPI sudah ada | Belum memuat CheckIn | Tambah path dan schema CheckIn | High |
| External API | Open-Meteo dengan timeout/Zod | Butuh dokumentasi final yang jelas | Tetap gunakan dengan 503 handling | Medium |
| Vitest API | 33 test baseline awal | Belum cukup keamanan ownership | Tambah guest/role/IDOR/CheckIn | Critical |
| Authentication | Auth.js Credential dan Argon2id tersedia | Pengujian perlu diperluas | Tambah test Route Handler dan role | High |
| Role authorization | USER/ADMIN dan helper tersedia | Tidak semua hasil diuji | Tambah test eksplisit 401/403 | High |
| Ownership checking | CheckIn server action memakai session | Belum ada filter API | Tambahkan filter `id + userId` | Critical |
| OWASP Top 10:2025 | Dokumentasi lama tersedia | Belum ada dokumentasi Milestone 3 terfokus | Buat `docs/keamanan.md` | High |
| Security testing | Sebagian test API tersedia | IDOR dan wrong-role perlu bukti | Tambah test CheckIn dan Venue | High |
| Security documentation | Dokumen praktikum/DFD tersedia | Belum ada matriks hasil aktual v0.3 | Tambah bukti aktual dan residual risk | High |

## Hasil Audit Awal

Baseline awal memiliki 33 test yang lulus, lint berhasil, dan Prisma schema
valid. Git berada pada branch `master` dan belum memiliki tag `v0.3`.
