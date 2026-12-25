# Keamanan FindSeat Milestone 3

## Gambaran

FindSeat menggunakan Next.js App Router, Auth.js/NextAuth dengan credential
provider, JWT session, PostgreSQL, dan Prisma. Akses sensitif dilakukan di
Route Handler, Server Action, dan halaman server.

## Autentikasi

- Credentials divalidasi menggunakan Zod.
- Password di-hash dengan Argon2id.
- Identitas dan role disimpan pada JWT session.
- Data pengguna tidak dipercaya dari request body atau local storage.
- Login dan logout menggunakan NextAuth.
- Secret session berasal dari `AUTH_SECRET`.

## Session

Session menggunakan strategi JWT melalui NextAuth. Cookie session dipindai dan
divalidasi oleh NextAuth; aplikasi tidak mem-parsing role dari cookie secara
manual.

## Role dan Matriks Akses

| Fitur | Guest | USER | ADMIN |
|---|---|---|---|
| Melihat Venue dan Seat | Ya | Ya | Ya |
| Membuat/mengubah/menghapus Venue | Tidak | Tidak | Ya |
| Membuat/mengubah/menghapus Seat | Tidak | Tidak | Ya |
| Membuat CheckIn | Tidak | Ya | Sesuai kebijakan |
| Melihat CheckIn | Tidak | Miliknya sendiri | Semua |
| Checkout atau menghapus CheckIn | Tidak | Miliknya sendiri | Semua |

## Perlindungan Implementasi

- Helper `requireAuth()` dan `requireAdmin()` melindungi halaman dan Server
  Action.
- Route Handler Venue memeriksa session dan role Admin sebelum operasi tulis.
- Route Handler CheckIn memfilter query berdasarkan `userId`.
- Detail, patch, dan delete CheckIn menggunakan filter
  `id + userId` untuk USER. Penyimpanan ID dan role dilakukan di server.
- Semua request database menggunakan Prisma; variabel SQL tidak dirakit
  secara manual.
- Zod memvalidasi parameter, query, dan body.
- Respons kegagalan menggunakan RFC 9457 dengan
  `application/problem+json`.

## OWASP Top 10:2025

| Kategori OWASP | Ancaman pada FindSeat | Mitigasi | Bukti |
|---|---|---|---|
| Broken Access Control | Guest atau USER mengakses CRUD Admin atau CheckIn milik orang lain | Pemeriksaan session/role; filter ownership langsung pada query | Test Guest 401, role USER 403, IDOR 404 |
| Authentication Failures | Kredensial lemah, password plaintext, atau session tidak valid | Zod, Argon2id, Auth.js, secret environment | Pengujian password dan Route Handler |
| Injection | Input pencarian, body, atau parameter memanipulasi query | Prisma dan Zod | Test validation dan query pagination |
| Security Misconfiguration | Secret atau konfigurasi session salah, cache sensitif terlalu terbuka | `.env` tidak dilacak, contoh env bersih, respons no-store untuk cuaca | Review `.gitignore` dan konfigurasi |
| Mishandling of Exceptional Conditions | Stack trace atau kegagalan internal dibocorkan | Problem Details, log server ringkas, pesan aman | Test 400/422/404/409/500 |

## Pengujian Keamanan

| No. | Skenario | Expected | Actual | Status |
|---|---|---|---|---|
| 1 | Guest mengakses POST Venue/Admin | 401 | 401 | PASS |
| 2 | User mengakses POST Venue | 403 | 403 | PASS |
| 3 | User melihat CheckIn milik User lain | 404 | 404 | PASS |
| 4 | Admin melihat CheckIn milik User lain | 200 | 200 | PASS |
| 5 | Guest membuat CheckIn | 401 | 401 | PASS |
| 6 | Body CheckIn tidak valid | 422 | 422 | PASS |

Hasil aktual berasal dari Vitest pada database uji `produk_test`.

## Keterbatasan dan Risiko Residual

- CSRF NextAuth belum diuji menggunakan suite browser khusus.
- Rate limiting belum diterapkan pada login dan API.
- Tidak ada audit log terstruktur untuk seluruh perubahan sensitif.
- Integrasi cuaca publik tidak memerlukan credential, tetapi ketersediaannya
  dapat berubah dan menimbulkan fallback 503.
- Session JWT tidak mempunyai mekanisme pencabutan berbasis database.
- Tidak ada rotasi secret otomatis.

Rencana penyempurnaan: implementasi CSRF/rate limiting, audit log, session
store server-side, dan monitoring kegagalan layanan pada Final Project.
