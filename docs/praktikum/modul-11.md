# Dokumen Teknis Modul 11 — Laboratorium Keamanan Aplikasi Web

## 1. Pernyataan Batas Etis dan Lingkungan Uji

- **Nama/NIM:** M. Rizki Ruswan / 105224018
- **Repository:** `mrizkiruswan-lab/105224018-FindSeat`
- **Branch kerja:** `Week-11`
- **Target uji:** aplikasi milik sendiri pada `http://localhost:3000` dan database PostgreSQL lokal `findseat_db`.
- **Versi terpasang:** Node.js 26.13.0, Next.js 16.5.1, Better Auth 1.7.30, dan Prisma Client 7.10.1. Node yang tersedia bukan Node.js 24 LTS acuan modul.
- **Akun:** Ani dan Budi berperan `PENGGUNA`; Admin berperan `ADMIN`. Akun memakai alamat sintetis `@contoh.test`. Kata sandi dan cookie tidak dicantumkan.

Pengujian dibatasi pada aplikasi lokal ini dan akun/data rekaan. Saya tidak mengirim payload ke aplikasi teman, sistem kampus, deployment pihak lain, atau layanan publik. Jika menemukan celah pada repository orang lain, saya akan melaporkannya secara privat kepada pemilik atau asisten tanpa mengujinya.

## 2. Matriks Akses dan Uji Akses Tidak Sah

| Aksi | Tamu | PENGGUNA | ADMIN | Kontrol server |
|---|---|---|---|---|
| Membuat item | Ditolak | Diizinkan | Diizinkan | Pemilik selalu berasal dari sesi |
| Membaca atau menghapus item | Ditolak | Item milik sendiri | Semua item | Query dibatasi `pemilikId`; item di luar cakupan menghasilkan 404 |
| Mengubah ketersediaan item melalui PATCH | 401 | Item milik sendiri | Semua item | `updateMany` memakai ID dan cakupan pemilik; input divalidasi |
| Mengelola venue/kursi | Ditolak | Ditolak | Diizinkan | Pemeriksaan role ADMIN pada server |
| Melihat daftar pengguna | 401 | 403 | Diizinkan | Respons ADMIN hanya DTO yang diperlukan |

Model `Item` proyek memakai ID CUID string dan hanya memiliki `pemilikId` serta `tersedia`; model ini tidak memiliki ID angka atau field `judul` seperti contoh modul. Karena itu PATCH lokal memperbarui `tersedia` dengan body ketat `{ "tersedia": boolean }`. ID atau body tidak valid menghasilkan 422.

Uji regresi PATCH:

```text
$ npx vitest run tests/api/item-idor.test.ts
Test Files  1 passed (1)
     Tests  4 passed (4)
```

Tes mencakup tanpa sesi (401), ID/body tidak valid (422), pengguna biasa yang dibatasi `pemilikId` (404), dan ADMIN tanpa filter pemilik (200). Keluaran tes tersimpan di [`docs/bukti/a01-vitest.txt`](../bukti/a01-vitest.txt).

Hasil curl lokal terhadap item sintetis milik Ani:

| Pelaku | Hasil |
|---|---:|
| Budi (`PENGGUNA`) | 404 |
| Ani (pemilik) | 200 |
| Admin (`ADMIN`) | 200 |

Respons 404 Budi tersimpan di [`docs/bukti/a01-sesudah.txt`](../bukti/a01-sesudah.txt). Cookie pengujian disimpan di `.lab/`, yang tercantum di `.gitignore`; cookie tidak masuk repository. Body Ani/Admin mengembalikan nilai ketersediaan ke nilai semula sehingga kondisi data uji tidak berubah.

## 3. Analisis dan Mitigasi Injection (A05)

Repository ini tidak memiliki `lib/dal/item.ts`, endpoint `GET /api/v1/items?q=`, atau halaman `app/katalog/[id]/page.tsx`. Tidak ada jalur pencarian item server-side yang menyambungkan parameter ke SQL.

Pencarian yang tersedia dilakukan pada daftar venue di browser (`app/tempat/VenueListClient.tsx`). Endpoint daftar venue menggunakan Prisma query builder dan validasi Zod untuk parameter pagination/kategori (`app/api/v1/venues/route.ts`, `lib/validations/venue.ts`). Pemeriksaan `git grep` pada `app/` dan `lib/` tidak menemukan `queryRawUnsafe`, `dangerouslySetInnerHTML`, atau `executeRawUnsafe`.

Deskripsi venue dirender sebagai ekspresi teks React (`venue.description`) pada `app/tempat/[id]/DetailTempatClient.tsx`; tidak ada item berdeskripsi pada model saat ini. React melakukan escaping saat merender ekspresi tersebut. Karena titik uji contoh modul tidak ada dan tidak ada kode rentan yang ditemukan, payload SQLi/XSS tidak dijalankan dan bukti reproduksi atau tangkapan layar sebelum/sesudah tidak dibuat. Ini merupakan batas kecocokan produk, bukan klaim bahwa uji payload telah lulus.

## 4. Konfigurasi dan Rantai Pasok (A02, A03)

### A02 — Header dan CSP

`next.config.ts` menambahkan `poweredByHeader: false` dan header CSP, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, serta `Permissions-Policy`. CSP membatasi sumber default ke `'self'`, melarang object/frame embedding, dan menambahkan `'unsafe-eval'` hanya pada development untuk kebutuhan tooling. Koneksi WebSocket development diizinkan untuk hot reload.

Pemeriksaan `node scripts/cek-header.mjs` pada `http://localhost:3000/`:

```text
OK content-security-policy
OK x-content-type-options
OK referrer-policy
OK permissions-policy
OK x-powered-by disabled
```

Keluaran tersimpan di [`docs/bukti/a02-sesudah.txt`](../bukti/a02-sesudah.txt). Bukti baseline sebelum header dipasang tidak tersedia. CSP statis ini masih menggunakan `'unsafe-inline'` pada `script-src`, sehingga bukan pengganti CSP berbasis nonce dan tidak menjamin pemblokiran inline event handler. HSTS belum dipasang karena target uji lokal menggunakan HTTP.

### A03 — Secrets dan dependensi

Hanya `.env.example` dan `.env.local.example` yang terlacak; `.env` dan `.env.local` tidak terlacak dan pencarian riwayat untuk kedua nama tersebut tidak menghasilkan commit. Nilai environment tidak dimasukkan ke laporan. Tidak ditemukan variabel `NEXT_PUBLIC_` pada file environment lokal.

`package-lock.json` terlacak. Audit awal (`npm audit --omit=dev --audit-level=high`) menemukan 5 kerentanan: 1 critical pada `cross-spawn` dan 4 high pada dependensi transitif terkait Prisma. Hasilnya tersimpan di [`docs/bukti/a03-sebelum.txt`](../bukti/a03-sebelum.txt). `npm audit fix` tanpa `--force` memperbaiki temuan `cross-spawn`; tidak ada downgrade mayor yang dilakukan.

Setelah pembaruan lockfile, `npm ci` berhasil. Audit akhir menemukan 4 temuan high pada `effect`/`mysql2` melalui dependensi transitif Prisma; perbaikan yang ditawarkan npm memakai `--force` dan akan menurunkan Prisma ke 6.19.3, sehingga tidak diterapkan pada proyek Prisma 7. Hasil tersimpan di [`docs/bukti/a03-sesudah.txt`](../bukti/a03-sesudah.txt). `npm audit signatures` berhasil memverifikasi tanda tangan registry (569 paket) dan attestations (183 paket); keluarannya di [`docs/bukti/a03-signatures.txt`](../bukti/a03-signatures.txt).

**Tindak lanjut A03:** evaluasi pembaruan Prisma 7 yang kompatibel saat tersedia dan uji migrasinya sebelum mengganti versi.

## 5. Autentikasi dan Log (A07, A09)

Better Auth di `lib/auth.ts` mengaktifkan rate limiting saat development dan mengatur `/sign-in/email` ke 5 percobaan per 60 detik. Penyimpanan default limiter adalah memori; proses restart menghapus penghitung lokal.

Delapan percobaan login gagal pada target lokal menghasilkan:

```text
401
401
401
401
401
429
429
429
```

Header pada respons 429 adalah `X-Retry-After: 60`. Kode status tersimpan di [`docs/bukti/a07-sesudah.txt`](../bukti/a07-sesudah.txt). Bukti sebelum limiter tidak direkam.

`lib/log-keamanan.ts` menulis satu objek JSON per kejadian dengan waktu ISO, jenis kejadian, dan konteks. Hook login gagal mencatat email tersamar; kata sandi, cookie, dan token tidak dikirim ke logger. Contoh baris dari pengujian lokal:

```json
{"waktu":"2026-12-22T07:47:20.965Z","jenis":"login_gagal","email":"a***@contoh.test","rute":"/sign-in/email"}
```

Percobaan Budi yang ditolak juga dicatat sebagai `akses_ditolak` dengan ID pengguna, ID objek, dan rute; respons 404 tersedia pada bukti A01. Contoh kejadian login dan penolakan akses yang tertangkap di server tersimpan di [`docs/bukti/a09-sesudah.txt`](../bukti/a09-sesudah.txt). Email lengkap dan data autentikasi tidak dicatat.

## 6. Ringkasan Risiko

| Kategori | Status pada proyek | Bukti / tindak lanjut |
|---|---|---|
| A01 Broken Access Control | PATCH item memakai cakupan pemilik; user lain mendapat 404; ADMIN dan pemilik mendapat 200 | `a01-sesudah.txt`, `tests/api/item-idor.test.ts` |
| A02 Security Misconfiguration | Header dasar dan CSP terpasang serta skrip cek lulus | `a02-sesudah.txt`; baseline sebelum belum tersedia |
| A03 Software Supply Chain Failures | Lockfile dan signature diverifikasi; 4 temuan high transitif masih ada | `a03-sebelum.txt`, `a03-sesudah.txt`, `a03-signatures.txt`; evaluasi upgrade Prisma |
| A05 Injection | Tidak ditemukan jalur raw SQL atau HTML mentah pada kode aplikasi; titik uji contoh modul tidak ada | Tidak ada bukti payload sebelum/sesudah; evaluasi kembali bila fitur pencarian/HTML mentah ditambahkan |
| A07 Authentication Failures | Login dibatasi 5/60 detik dan menghasilkan 429 | `a07-sesudah.txt`; baseline sebelum belum tersedia |
| A09 Security Logging and Alerting Failures | JSON log untuk login gagal dan akses ditolak; email login tersamar | `a09-sesudah.txt` |

Risiko residual utama: 4 temuan dependensi high yang membutuhkan evaluasi upgrade mayor; limiter memori tidak persisten antar-restart; CSP statis masih mengizinkan inline script; dan belum tersedia bukti baseline sebelum untuk beberapa kontrol. Tabel akses utama tetap dicatat di [`docs/keamanan.md`](../keamanan.md).

## 7. Catatan Pemanfaatan AI

Copilot (AI assistant menggunakan Copilot SDK di VS Code) membantu pemeriksaan repository, penyusunan mitigasi, pengujian terarah, serta penulisan laporan ini. Hasil diverifikasi melalui kode aktual, `npx vitest run tests/api/item-idor.test.ts`, `npx tsc --noEmit`, lint, skrip header, curl ke localhost, `npm audit`, `npm ci`, dan `npm audit signatures`. AI tidak digunakan sebagai pengganti bukti pengujian; tidak ada password, secret, atau cookie yang dicantumkan.
