# Modul 10: Autentikasi dan Otorisasi

## Identitas

| Informasi | Nilai |
|---|---|
| Nama/NIM | M. Rizki Ruswan / 105224018 |
| Repositori | [mrizkiruswan-lab/105224018-FindSeat](https://github.com/mrizkiruswan-lab/105224018-FindSeat) |
| Better Auth | 1.7.30 (`npm ls better-auth`) |

## Bagian 1 — Rancangan Autentikasi

- Autentikasi menggunakan email dan kata sandi melalui Better Auth serta adapter Prisma PostgreSQL.
- Sesi disimpan di database pada model `Session` dan berlaku selama 7 hari. Pada lingkungan lokal HTTP, cookie sesi bernama `better-auth.session_token`, beratribut `HttpOnly`, `SameSite=Lax`, dan `Path=/`.
- Kata sandi baru di-hash dengan scrypt melalui utilitas kriptografi Better Auth. Panjang kata sandi dibatasi 8–128 karakter di konfigurasi Better Auth dan validasi Server Action. Untuk menjaga akun lama tetap dapat masuk, verifikasi masih menerima hash Argon2id lama; hash baru tetap dibuat dengan scrypt.
- `role` memiliki nilai awal `PENGGUNA`. Kolom ini dikonfigurasi dengan `input: false`, sehingga pendaftaran tidak dapat menetapkan atau menaikkan role. Nilai role dari sesi juga dinormalisasi: hanya `ADMIN` dikenali sebagai admin; nilai lainnya diperlakukan sebagai `PENGGUNA`.
- Admin dibuat secara manual menggunakan skrip tepercaya:

  ```bash
  npx tsx prisma/jadikan-admin.ts admin@example.test
  ```

  Skrip memperbarui role akun yang sudah ada menjadi `ADMIN`. Jangan menjalankan promosi role dari input publik.

## Bagian 2 — Matriks Akses

Matriks berikut adalah implementasi deny-by-default pada `lib/otorisasi.ts`.

| Izin (`resource:aksi`) | Tamu | PENGGUNA | ADMIN |
|---|---:|---:|---:|
| `item:buat` | Ditolak | Diizinkan | Diizinkan |
| `item:kelola-semua` | Ditolak | Ditolak | Diizinkan |
| `pengguna:lihat` | Ditolak | Ditolak | Diizinkan |
| `pengguna:ubah-peran` | Ditolak | Ditolak | Diizinkan |

Aturan kepemilikan item melengkapi matriks tersebut: pengguna biasa mendapat cakupan database `{ pemilikId: idPenggunaSesi }`, sedangkan admin mendapat cakupan global `{}`. ID item dari client tidak dianggap sebagai bukti kepemilikan.

| Kondisi penolakan | Status | Pemakaian |
|---|---:|---|
| Belum memiliki sesi valid | `401` | API yang memerlukan login |
| Sudah login, tetapi tidak memiliki izin | `403` | Contoh: PENGGUNA meminta daftar pengguna |
| Objek tidak ada atau berada di luar cakupan pemilik | `404` | Menyembunyikan keberadaan item milik pengguna lain |
| ID tidak valid | `400` | Parameter item bukan CUID valid |

Tabel matriks akses yang sama juga dicatat di [docs/keamanan.md](../keamanan.md).

## Bagian 3 — Penegakan di Server

### Halaman

| Halaman | Pemeriksaan |
|---|---|
| `/masuk`, `/daftar` | Memeriksa sesi; pengguna yang sudah masuk diarahkan ke `/dasbor`. Form pendaftaran hanya menerima nama, email, dan kata sandi. |
| `/dasbor` | `sesiWajib()` mewajibkan sesi. Daftar item diambil melalui `daftarItemMilik(p)` dengan cakupan `pemilikId`. |
| `/admin/seats`, `/admin/venues` | Memanggil `requireAdmin()` sebelum membaca data admin. |
| `/login`, `/register` | Alias lama yang hanya mengarahkan ke `/masuk` dan `/daftar`. |
| `/`, `/tentang`, `/tempat`, `/tempat/[id]` | Halaman publik; aksi check-in di bawah tetap memerlukan sesi. |

### Server Actions

| Action | Pemeriksaan |
|---|---|
| `daftar` | Validasi Zod untuk nama, email, dan kata sandi; field tambahan seperti `role` dibuang dan konfigurasi Better Auth menolak input role. |
| `masuk`, `keluar` | Masuk memakai respons kesalahan kredensial yang netral; keluar mencabut sesi menggunakan header request. |
| `buatItem` | Memeriksa sesi dan izin `item:buat`, memvalidasi data, lalu layanan selalu mengambil `pemilikId` dari sesi. |
| `hapusItem` | Memeriksa sesi, memvalidasi CUID, lalu layanan menghapus dengan filter ID dan cakupan pemilik; kegagalan cakupan dikembalikan sebagai “Item tidak ditemukan.” |
| `createSeat`, `updateSeat`, `deleteSeat` | Memanggil `requireAdmin()` sebelum mutasi. Data dikelola secara global oleh admin, tanpa cakupan pemilik. |
| `createVenue`, `updateVenue`, `deleteVenue` | Memanggil `requireAdmin()` sebelum mutasi. Data dikelola secara global oleh admin, tanpa cakupan pemilik. |
| `createCheckIn` | Memanggil `requireAuth()` dan mengikat catatan check-in ke akun sesi; nama/email dari sesi digunakan sebagai identitas. |

### Route Handlers

| Route dan metode | Pemeriksaan |
|---|---|
| `/api/auth/[...all]` — `GET`, `POST` | Dikelola Better Auth untuk autentikasi dan sesi. |
| `/api/v1/items/[id]` — `DELETE` | Sesi di awal handler (`401`), validasi CUID (`400`), lalu penghapusan memakai cakupan kepemilikan (`404` di luar cakupan, `204` berhasil). |
| `/api/v1/pengguna` — `GET` | Memeriksa sesi (`401`) dan izin `pengguna:lihat` (`403`); respons hanya DTO `id`, `name`, `email`, `role`. |
| `/api/v1/venues` — `GET`, `POST` | `GET` publik; `POST` memeriksa sesi (`401`) dan role admin (`403`). |
| `/api/v1/venues/[venueId]` — `GET`, `PATCH`, `DELETE` | `GET` publik; `PATCH` dan `DELETE` memeriksa sesi dan role admin. |
| `/api/v1/venues/[venueId]/seats` — `GET` | Publik dan memvalidasi ID venue. |
| `/api/v1/cuaca` — `GET` | Endpoint publik; tidak memerlukan sesi. |

### Proxy optimistik dan validasi sesi

`proxy.ts` hanya memeriksa keberadaan cookie dengan `getSessionCookie(request)` pada matcher `/dasbor/:path*` dan `/admin/:path*`. Pemeriksaan itu optimistik, bukan validasi autentikasi: cookie palsu dapat melewati Proxy. Sesi tetap divalidasi di server oleh Better Auth/DAL dan `requireAdmin()` sebelum data atau mutasi terlindungi diakses.

Uji dengan cookie sintetis `better-auth.session_token=token-palsu-tidak-valid` membuktikan Proxy melanjutkan request, tetapi `auth.api.getSession()` menghasilkan `null`. Halaman dasbor kemudian ditolak oleh pemeriksaan sesi server.

## Bagian 4 — Bukti Uji Akses Tidak Sah

### Matriks skenario otomatis

| # | Pengujian | Hasil |
|---:|---|---|
| 1 | DELETE item tanpa sesi | `401` |
| 2 | Pengguna B menghapus item A melalui API (IDOR) | `404`; item tetap ada |
| 3 | Pemilik A menghapus itemnya melalui API | `204` |
| 4 | ADMIN menghapus item A melalui API | `204` |
| 5 | GET daftar pengguna tanpa sesi | `401` |
| 6 | GET daftar pengguna sebagai PENGGUNA | `403` |
| 7 | GET daftar pengguna sebagai ADMIN | `200`, hanya DTO minimal |
| 8 | Action hapus tanpa sesi | Ditolak; satu item tetap ada |
| 9 | Action hapus oleh pengguna B atas item A | “Item tidak ditemukan”; satu item tetap ada |
| 10 | Action hapus oleh pemilik A | Berhasil; tidak ada item tersisa |

Keluaran pengujian sepuluh skenario:

```text
$ npx vitest run tests/api/akses-item.test.ts tests/aksi/hapus-item.test.ts

Test Files  2 passed (2)
     Tests  10 passed (10)
```

### Cookie palsu dan injeksi role

Pengujian otomatis memverifikasi cookie palsu hanya melewati pemeriksaan optimistik Proxy dan tidak menghasilkan sesi Better Auth. Pengujian pendaftaran juga mengirim `role: "ADMIN"` ke endpoint sign-up; akun tersimpan sebagai `PENGGUNA`.

```text
$ npx vitest run tests/auth/injeksi-role.test.ts tests/auth/cookie-palsu.test.ts

Test Files  2 passed (2)
     Tests  2 passed (2)

Injeksi role: HTTP 200; role tersimpan: PENGGUNA
Cookie palsu: Proxy melanjutkan request; sesi Better Auth: null
Set-Cookie: [REDACTED]
```

### Uji regresi IDOR

Untuk membuktikan tes mendeteksi hilangnya kontrol kepemilikan, `cakupanItem` sementara diubah agar selalu mengembalikan `{}`. Perubahan uji tersebut telah dipulihkan; implementasi sekarang kembali membatasi PENGGUNA pada `pemilikId` miliknya.

```text
$ npx vitest run

FAIL  tests/api/akses-item.test.ts > DELETE /api/v1/items/[id] > pengguna B tidak dapat menghapus item A (HTTP 404)
AssertionError: expected 204 to be 404 // Object.is equality

- Expected
+ Received

- 404
+ 204

FAIL  tests/aksi/hapus-item.test.ts > Server Action hapusItem > pengguna B tidak dapat menghapus item A
AssertionError: expected 'Item berhasil dihapus.' to be 'Item tidak ditemukan.'

Test Files  4 failed | 10 passed (14)
     Tests  5 failed | 54 passed (59)
```

Kegagalan lain menunjukkan query layanan item kehilangan filter pemilik. Dengan cakupan dipulihkan, seluruh suite dijalankan kembali sebelum pengumpulan.

### Uji API dengan `curl`

Request berikut diuji tanpa cookie, dengan sesi PENGGUNA, dan dengan sesi ADMIN. Nilai cookie autentikasi tidak dicantumkan; nama file jar hanya placeholder lokal.

```bash
curl -i http://localhost:3000/api/v1/pengguna
curl -i --cookie session-pengguna.jar http://localhost:3000/api/v1/pengguna
curl -i --cookie session-admin.jar http://localhost:3000/api/v1/pengguna
```

Tanpa sesi:

```http
HTTP/1.1 401 Unauthorized
content-type: application/problem+json

{"type":"about:blank","title":"Unauthorized","status":401,"detail":"Login diperlukan untuk melihat daftar pengguna.","instance":"/api/v1/pengguna"}
```

Dengan sesi PENGGUNA:

```http
HTTP/1.1 403 Forbidden
content-type: application/problem+json

{"type":"about:blank","title":"Forbidden","status":403,"detail":"Anda tidak diizinkan melihat daftar pengguna.","instance":"/api/v1/pengguna"}
```

Dengan sesi ADMIN:

```http
HTTP/1.1 200 OK
content-type: application/json

[{"id":"jOGTB9kPciNbJ6u9zeYZ5BLQ8rLLyvSq","name":"User API Test","email":"user-checkpoint4@contoh.test","role":"PENGGUNA"},{"id":"fOEzywmFRMeU1JxgRvPD9QbPY8ZM5DVi","name":"Admin API Test","email":"admin-checkpoint4@contoh.test","role":"ADMIN"}]
```

Tidak ada nilai cookie sesi atau secret autentikasi yang disimpan dalam dokumen ini.

## Bagian 5 — Keputusan Teknis

- **Better Auth 1.x dibanding Auth.js v5:** Better Auth menyediakan alur email/kata sandi, adapter Prisma, handler Next.js, dan pengelolaan sesi database yang digunakan langsung oleh implementasi ini. Integrasi tersebut mengurangi kode glue autentikasi khusus yang perlu dipelihara di proyek.
- **`404` dibanding `403` untuk objek di luar kepemilikan:** respons yang sama dengan objek yang tidak ada mengurangi kemungkinan pengguna menebak ID dan mengetahui keberadaan data milik pihak lain. `403` tetap digunakan untuk penolakan izin tingkat fungsi, seperti PENGGUNA yang meminta daftar pengguna.
- **CUID untuk ID item:** schema Prisma memakai ID string CUID; endpoint memvalidasi CUID, bukan angka.
- **Scrypt dengan kompatibilitas hash lama:** hash baru menggunakan scrypt; verifikasi Argon2id dipertahankan hanya agar kredensial lama tetap dapat digunakan.

## Bagian 6 — Kendala dan Penyelesaian

1. CLI generator auth sempat terhambat impor `server-only` dari `lib/prisma.ts`. Impor itu dilepas sementara untuk proses generate lalu dipulihkan.
2. Pada Prisma 7, Prisma Client perlu dibuat secara eksplisit setelah sinkronisasi schema/migrasi dengan `npx prisma generate`.
3. ID item di schema adalah CUID string. Validasi route dan form disesuaikan dengan bentuk ID aktual agar tidak menerima asumsi ID angka.
4. Akun lama memakai hash Argon2id. Penggantian ke scrypt untuk hash baru disertai jalur verifikasi kompatibilitas agar akun lama tidak terkunci.
5. Vitest menampilkan peringatan konfigurasi Vite terkait loader config dan plugin path TypeScript; peringatan tidak menghalangi tes berjalan.

## Bagian 7 — Catatan Pemanfaatan AI dan Verifikasi

Copilot (AI assistant menggunakan Copilot SDK di VS Code) membantu menyusun dan memeriksa konfigurasi autentikasi, matriks otorisasi, Server Actions, Route Handlers, tes akses, serta dokumentasi. Saran AI tidak diperlakukan sebagai bukti keamanan dengan sendirinya.

Verifikasi dilakukan pada kode dan database uji lokal: uji 10 skenario otorisasi, uji cookie palsu dan injeksi role, uji regresi dengan filter pemilik dilepas sementara lalu dipulihkan, serta pemeriksaan hasil test, type-check, lint, dan status Git. Kredensial, isi `.env`, cookie sesi asli, dan secret tidak dimasukkan ke dokumentasi atau commit.
