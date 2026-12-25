# Matriks Akses FindSeat

Matriks berikut menggunakan prinsip deny-by-default dan diimplementasikan pada `lib/otorisasi.ts`.

| Izin (`resource:aksi`) | Tamu | PENGGUNA | ADMIN |
|---|---:|---:|---:|
| `item:buat` | Ditolak | Diizinkan | Diizinkan |
| `item:kelola-semua` | Ditolak | Ditolak | Diizinkan |
| `pengguna:lihat` | Ditolak | Ditolak | Diizinkan |
| `pengguna:ubah-peran` | Ditolak | Ditolak | Diizinkan |

Untuk item, otorisasi juga dibatasi kepemilikan di database: PENGGUNA hanya dapat membaca atau menghapus baris dengan `pemilikId` yang sama dengan ID dari sesi tervalidasi. ADMIN dapat mengelola semua item. ID yang dikirim client tidak digunakan sebagai sumber identitas atau pemilik.

API mengembalikan `401` jika sesi tidak valid, `403` jika pengguna tidak memiliki izin fungsi, dan `404` jika objek tidak ada atau di luar cakupan pemilik. Respons `404` menyamarkan keberadaan objek milik pengguna lain.

Rancangan, penegakan pada server, dan bukti pengujian dijelaskan di [dokumentasi praktikum Modul 10](praktikum/modul-10.md).

## Status Risiko Modul 11

| Kategori | Ancaman/titik uji pada produk | Kontrol | Bukti sebelum | Bukti sesudah |
|---|---|---|---|---|
| A01 Broken Access Control | Pengguna lain mencoba mengubah ketersediaan item melalui PATCH | Filter `pemilikId` pada `updateMany`; 404 untuk item di luar cakupan; ADMIN dapat mengelola semua item | Tidak direproduksi pada kode rentan | [`a01-sesudah.txt`](bukti/a01-sesudah.txt), [`item-idor.test.ts`](../tests/api/item-idor.test.ts) |
| A02 Security Misconfiguration | Header keamanan respons aplikasi | `headers()` pada `next.config.ts`, CSP, `poweredByHeader: false` | Tidak direkam | [`a02-sesudah.txt`](bukti/a02-sesudah.txt) |
| A03 Software Supply Chain Failures | Kerentanan dependensi produksi | Lockfile, `npm ci`, `npm audit`, verifikasi signatures | [`a03-sebelum.txt`](bukti/a03-sebelum.txt) | [`a03-sesudah.txt`](bukti/a03-sesudah.txt), [`a03-signatures.txt`](bukti/a03-signatures.txt); 4 temuan high tersisa |
| A05 Injection | Tidak ada endpoint pencarian item atau render HTML mentah pada kode aplikasi saat audit | Prisma query builder untuk API venue; ekspresi teks React untuk deskripsi | Tidak berlaku; tidak ada jalur rentan yang direproduksi | Audit kode dicatat di [Dokumen Teknis Modul 11](praktikum/modul-11.md#3-analisis-dan-mitigasi-injection-a05); tidak ada payload/tangkapan layar |
| A07 Authentication Failures | Percobaan login gagal berulang | Better Auth membatasi `/sign-in/email` menjadi 5 percobaan per 60 detik | Tidak direkam | [`a07-sesudah.txt`](bukti/a07-sesudah.txt): 5×401, 3×429 |
| A09 Security Logging and Alerting Failures | Login gagal dan akses item ditolak tidak tercatat | Log JSON per kejadian; email tersamar; tanpa password/token/cookie | Tidak direkam | [`a09-sesudah.txt`](bukti/a09-sesudah.txt) |

Rincian lingkungan uji, batas cakupan, hasil, dan risiko residual tersedia di [Dokumen Teknis Modul 11](praktikum/modul-11.md).

## Tindak Lanjut Audit Dependensi Modul 12

Perintah `npm audit --omit=dev --audit-level=high` pada Modul 12 tersimpan di [`audit-modul-12.txt`](bukti/audit-modul-12.txt) dengan `EXIT_CODE=1` dan 4 temuan `high` transitif yang seluruhnya berasal dari paket `prisma`:

- `effect <=3.22.0` (ReDoS pada `Schema.TemplateLiteral`, `GHSA-7589-6fvf-x4pw`) melalui `@prisma/config` — digunakan oleh CLI/konfigurasi Prisma, bukan parser input HTTP pengguna pada runtime aplikasi.
- `mysql2 <=3.24.6` (SQL injection pada mode `NO_BACKSLASH_ESCAPES`, `GHSA-f763-mv98-7rv9`) sebagai dependensi opsional/transitif `prisma` — FindSeat menggunakan PostgreSQL (`@prisma/adapter-pg`), bukan MySQL.

Temuan ini muncul saat `--omit=dev` karena `prisma` tercantum di `dependencies` pada `package.json`. Perbaikan otomatis `npm audit fix --force` menawarkan pembaruan mayor ke `prisma@8.0.1` (breaking change), sehingga tidak dijalankan pada Modul 12 sesuai aturan praktikum. Pembaruan dependensi rutin selanjutnya dikonfigurasi mingguan melalui [`.github/dependabot.yml`](../.github/dependabot.yml).
