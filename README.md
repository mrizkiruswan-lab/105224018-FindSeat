# FindSeat

FindSeat adalah aplikasi web untuk membantu pengguna mencari tempat duduk yang tersedia di fasilitas umum, seperti perpustakaan, ruang belajar bersama, dan coworking space.

Pengguna dapat melihat daftar tempat, memeriksa denah tempat duduk, memilih kursi yang tersedia, dan melakukan check-in. Pada pengembangan Milestone 2, FindSeat telah dilengkapi dengan backend dan database PostgreSQL sehingga pengelolaan data tempat, kursi, dan check-in dapat dilakukan secara persisten.

FindSeat dikembangkan secara bertahap mulai dari Milestone 1 (v0.1) hingga Milestone 2 (v0.2).

## Versi Produk

| Versi | Perkembangan |
|---|---|
| v0.1 | Pengembangan antarmuka web responsif, daftar tempat, denah kursi, dan simulasi check-in. |
| v0.2 | Integrasi logika server, PostgreSQL, Prisma ORM 7, CRUD Venue dan Seat, serta validasi server menggunakan Zod. |
| v0.3 | REST API v1, Auth.js role-based authorization, ownership CheckIn, integrasi cuaca, OpenAPI, dan automated API/security testing. |

## Fitur

- **Daftar tempat:** menampilkan lokasi, kategori, dan informasi tempat.
- **Pencarian tempat:** mencari tempat berdasarkan informasi yang tersedia.
- **Denah kursi:** menampilkan status kursi tersedia, digunakan, dan ditinggalkan.
- **Pemilihan kursi:** memilih kursi yang masih tersedia.
- **Check-in:** memproses check-in dan menyimpan catatan ke database.
- **CRUD Venue:** menambahkan, menampilkan, mengubah, dan menghapus data tempat.
- **CRUD Seat:** menambahkan, menampilkan, mengubah, dan menghapus data kursi.
- **Validasi server:** memvalidasi masukan menggunakan Zod sebelum diproses atau disimpan.
- **Relasi database:** menghubungkan Venue dengan Seat serta Seat dengan CheckIn.
- **Transaksi database:** menjaga konsistensi data ketika proses check-in berlangsung.
- **Desain responsif:** mendukung tampilan mobile, tablet, dan desktop.
- **Komponen kriptografi:** menyediakan fungsi enkripsi dan dekripsi data menggunakan AES-256-GCM, termasuk pemeriksaan integritas data.
- **REST API v1:** endpoint Venue, Seat, dan CheckIn menggunakan Zod dan Problem Details RFC 9457.
- **Autentikasi:** login credential Auth.js/NextAuth dengan password Argon2id.
- **Otorisasi:** role `USER` dan `ADMIN`, pemeriksaan halaman, Server Action, dan Route Handler.
- **Layanan eksternal:** Open-Meteo untuk data cuaca dengan timeout dan fallback 503.

## Teknologi

- Next.js 16 dengan App Router
- React 19
- TypeScript
- Tailwind CSS
- PostgreSQL 18
- Prisma ORM 7
- Better Auth 1.7.30
- Zod
- Node.js `crypto` untuk komponen AES-256-GCM
- `tsx` untuk menjalankan script dan pengujian TypeScript

## Persyaratan

- Node.js yang kompatibel dengan versi proyek.
- npm.
- PostgreSQL.
- pgAdmin 4 (opsional, untuk pengelolaan database).

## Instalasi dan Menjalankan Aplikasi

### 1. Clone Repository

```bash
git clone https://github.com/mrizkiruswan-lab/105224018-FindSeat.git
```

### 2. Masuk ke Folder Proyek

```bash
cd 105224018-FindSeat
```

### 3. Instal Dependensi

```bash
npm install
```

### 4. Konfigurasi Environment

Buat file `.env` berdasarkan contoh konfigurasi:

```bash
cp .env.example .env
```

Sesuaikan `DATABASE_URL` dengan konfigurasi PostgreSQL lokal.

Contoh format:

```env
DATABASE_URL="postgresql://USERNAME:PASSWORD@localhost:5432/findseat_db?schema=public"
FINDSEAT_ENCRYPTION_KEY="BASE64_32_BYTE_SECRET_KEY"
```

Ganti placeholder dengan konfigurasi lokal yang sesuai. Jangan mengunggah file `.env` atau kredensial sebenarnya ke repository.

### 5. Membuat Database

Buat database PostgreSQL dengan nama:

```text
findseat_db
```

### 6. Menjalankan Prisma Generate

```bash
npx prisma generate
```

Perintah tersebut digunakan untuk menghasilkan Prisma Client berdasarkan schema proyek.

### 7. Menjalankan Migration

```bash
npx prisma migrate dev
```

Perintah ini menerapkan migration yang tersedia pada database pengembangan.

### 8. Menjalankan Seed Data

```bash
npx prisma db seed
```

Perintah ini mengisi database dengan data sintetis yang telah disiapkan pada `prisma/seed.ts`.

Data awal terdiri dari tiga venue dan 74 kursi.

### 9. Menjalankan Aplikasi

```bash
npm run dev
```

Buka aplikasi melalui:

```text
http://localhost:3000
```

## Implementasi Backend dan Database

Pada Milestone 2 (v0.2), FindSeat menggunakan PostgreSQL sebagai penyimpanan data dan Prisma ORM 7 untuk mengelola interaksi antara aplikasi dan database.

### Struktur Database

Database FindSeat memiliki tiga model utama:

| Model | Fungsi |
|---|---|
| Venue | Menyimpan informasi tempat atau lokasi. |
| Seat | Menyimpan nomor, status, dan relasi kursi ke tempat. |
| CheckIn | Menyimpan catatan pengguna yang melakukan check-in. |

### Relasi Antartabel

- **Venue – Seat:** satu venue dapat memiliki banyak kursi (one-to-many).
- **Seat – CheckIn:** satu kursi dapat memiliki banyak catatan check-in (one-to-many).

Relasi menggunakan foreign key untuk menjaga konsistensi data. Penghapusan data yang masih memiliki relasi tertentu dibatasi menggunakan aturan `onDelete: Restrict`.

### Implementasi CRUD

Operasi CRUD telah diintegrasikan ke dalam antarmuka aplikasi.

**CRUD Venue**

- Create: menambahkan data venue.
- Read: menampilkan daftar venue dan informasi terkait.
- Update: memperbarui informasi venue.
- Delete: menghapus venue sesuai aturan relasi database.

**CRUD Seat**

- Create: menambahkan kursi pada venue.
- Read: menampilkan data kursi.
- Update: memperbarui nomor atau status kursi.
- Delete: menghapus kursi sesuai aturan relasi database.

### Server Actions dan Validasi

Server Actions digunakan untuk memproses operasi pengelolaan data dari sisi server.

Validasi masukan menggunakan Zod untuk memastikan data memenuhi ketentuan sebelum diproses atau disimpan.

Validasi mencakup:

- Kelengkapan informasi venue.
- Format dan nilai masukan.
- Nomor kursi berupa bilangan bulat positif.
- Pemilihan venue yang tersedia.
- Status kursi sesuai enum yang ditentukan.
- Keunikan kombinasi nomor kursi dan venue.

### Integrasi Check-In

Proses check-in menggunakan Server Action dan transaksi database.

Tahapan proses:

1. Sistem mencari kursi berdasarkan ID.
2. Sistem memeriksa keberadaan dan status kursi.
3. Sistem membuat catatan check-in.
4. Sistem memperbarui status kursi menjadi `digunakan`.
5. Sistem memperbarui halaman terkait menggunakan `revalidatePath`.

Transaksi digunakan agar perubahan catatan check-in dan status kursi tetap konsisten.

## Kebutuhan Kriptografi

Komponen kriptografi FindSeat dirancang untuk melindungi data sensitif yang dipilih untuk dienkripsi. Tidak semua data perlu dienkripsi; pemilihan kontrol disesuaikan dengan kebutuhan keamanan data.

| Data | Tujuan keamanan | Prioritas |
|---|---|---|
| Metadata penggunaan kursi yang dipilih untuk perlindungan | Menjaga kerahasiaan dan integritas data | Tinggi |
| Data profil sintetis untuk demonstrasi | Menjaga kerahasiaan data | Tinggi |
| Data venue dan denah kursi | Menjaga integritas informasi | Sedang |
| Password akun | Menjaga kerahasiaan kredensial menggunakan password hashing, bukan enkripsi reversibel | Sangat tinggi |

## Rancangan Komponen Kriptografi

Komponen kriptografi FindSeat menggunakan AES-256-GCM dari modul `node:crypto` bawaan Node.js. Algoritma ini menyediakan enkripsi sekaligus autentikasi integritas data.

### Masukan

- Plaintext berupa string UTF-8.
- Kunci AES berukuran 256 bit atau 32 byte.

### Proses

1. Menghasilkan initialization vector (IV) acak sepanjang 12 byte menggunakan `randomBytes`.
2. Mengenkripsi plaintext menggunakan AES-256-GCM.
3. Menggunakan additional authenticated data (AAD) tetap, yaitu `findseat:sensitive-data:v1`.
4. Menghasilkan authentication tag sepanjang 16 byte untuk memverifikasi integritas data ketika dekripsi.

### Keluaran

Komponen menghasilkan payload JSON yang memuat:

- `version`: versi format payload.
- `algorithm`: algoritma yang digunakan.
- `iv`: initialization vector dalam format Base64URL.
- `ciphertext`: hasil enkripsi dalam format Base64URL.
- `tag`: authentication tag dalam format Base64URL.

Saat dekripsi, komponen memvalidasi struktur payload dan authentication tag. Jika data dimodifikasi atau kunci salah, proses dekripsi ditolak.

### Sumber Keacakan dan Pengelolaan Kunci

IV dibuat menggunakan `randomBytes` dari modul `node:crypto`, yang menggunakan sumber keacakan kriptografis dari runtime dan sistem operasi.

Kunci enkripsi dibaca dari environment variable `FINDSEAT_ENCRYPTION_KEY`, berupa Base64 yang merepresentasikan tepat 32 byte.

Kunci harus disimpan secara aman dan tidak boleh ditulis langsung di source code atau dimasukkan ke repository publik.

Komponen ini hanya digunakan di sisi server. Kunci tidak boleh dikirim ke browser atau diimpor ke Client Component.

Dokumentasi rancangan lengkap tersedia pada [`docs/security/crypto-design.md`](docs/security/crypto-design.md).

## Pengujian Otomatis Kriptografi

Pengujian menggunakan data sintetis dan kunci acak sementara.

Jalankan pengujian:

```bash
npm run test:crypto
```

Skenario pengujian meliputi:

1. **Round-trip:** data berhasil dienkripsi dan dikembalikan melalui dekripsi.
2. **IV acak:** dua enkripsi atas plaintext yang sama menghasilkan IV berbeda.
3. **Integritas data:** payload yang dimodifikasi ditolak.
4. **Kunci salah:** payload tidak dapat didekripsi menggunakan kunci yang berbeda.
5. **Validasi panjang kunci:** kunci dengan panjang selain 32 byte ditolak.
6. **Payload tidak valid:** JSON yang rusak ditolak.

Komponen kriptografi ini masih merupakan implementasi awal yang belum terintegrasi otomatis dengan penyimpanan data aplikasi.

## Pemeriksaan Kualitas

Jalankan pemeriksaan TypeScript:

```bash
npx tsc --noEmit
```

Jalankan ESLint:

```bash
npm run lint
```

Jalankan production build:

```bash
npm run build
```

Jalankan pengujian kriptografi:

```bash
npm run test:crypto
```

Jalankan seluruh pengujian Vitest:

```bash
npm run test:run
```

Jalankan migrasi pada database uji terpisah:

```bash
npm run db:test
```

Pengujian aplikasi juga mencakup pengelolaan Venue dan Seat, integrasi database, check-in, pembatasan penghapusan berdasarkan relasi, dan rollback transaksi.

## Kriptografi Kunci Publik

CheckIn menghasilkan bukti Ed25519 pada sisi server. Payload yang ditandatangani
berisi `checkInId`, `userId`, `seatId`, `venueId`, dan `checkedInAt`. Name/email
pengguna dienkripsi AES-256-GCM sebelum penyimpanan dan dicatat dengan
`signingKeyId` serta `encryptionKeyId`.

Verifikasi tersedia melalui:

```text
GET /api/v1/check-ins/{checkInId}/verify
```

Dokumentasi keputusan dan manajemen kunci tersedia pada:

- [`KEPUTUSAN.md`](KEPUTUSAN.md)
- [`docs/crypto/ALUR_KRIPTOGRAFI.md`](docs/crypto/ALUR_KRIPTOGRAFI.md)
- [`docs/crypto/MANAJEMEN_KUNCI.md`](docs/crypto/MANAJEMEN_KUNCI.md)
- [`AI_LOG.md`](AI_LOG.md)

## Dokumentasi dan Bukti Implementasi

Dokumentasi praktikum dan bukti pengerjaan tersedia pada direktori `docs/praktikum/`.

Dokumentasi yang tersedia:

- [`docs/praktikum/modul-06.md`](docs/praktikum/modul-06.md)
- [`docs/api/openapi.yaml`](docs/api/openapi.yaml)
- [`docs/security/initial-security-audit.md`](docs/security/initial-security-audit.md)
- [`docs/security/network-security.md`](docs/security/network-security.md)
- [`docs/security/tls-configuration.md`](docs/security/tls-configuration.md)
- [`docs/security/secrets-audit.md`](docs/security/secrets-audit.md)
- [`docs/security/data-classification.md`](docs/security/data-classification.md)
- [`docs/security/backup-recovery.md`](docs/security/backup-recovery.md)
- [`docs/security/risk-comparison.md`](docs/security/risk-comparison.md)
- [`docs/security/security-logging.md`](docs/security/security-logging.md)
- [`docs/security/detection-rules.md`](docs/security/detection-rules.md)
- [`docs/security/alert-analysis.md`](docs/security/alert-analysis.md)
- [`docs/security/incident-response-playbook.md`](docs/security/incident-response-playbook.md)
- [`docs/security/incident-simulation.md`](docs/security/incident-simulation.md)
- [`docs/security/demo-guide.md`](docs/security/demo-guide.md)
- [`docs/security/submission-summary.md`](docs/security/submission-summary.md)
- [`docs/keamanan.md`](docs/keamanan.md)

Bukti implementasi tersimpan pada:

```text
docs/praktikum/evidence/
```

Screenshot tersebut mencakup:

- Konfigurasi database PostgreSQL.
- Prisma Studio dan migration.
- Create, Update, dan Delete Venue.
- Create, Update, dan Delete Seat.
- Check-in.
- Pembatasan penghapusan berdasarkan relasi.
- Pengujian rollback transaksi.

Bukti antarmuka Milestone 1 juga tersedia pada direktori `docs/bukti/`.

## Konfigurasi Environment v0.3

Salin `.env.example` atau `.env.local.example`, lalu isi hanya nilai lokal
sintetis. Variabel yang digunakan:

```env
DATABASE_URL=
TEST_DATABASE_URL=
AUTH_SECRET=
CUACA_API_URL=https://api.open-meteo.com/v1/forecast
FINDSEAT_ENCRYPTION_KEY=
```

Database pengembangan dan database pengujian harus dipisahkan. Jangan commit
file `.env`, `.env.local`, `.env.test`, atau credential.

## API dan Integrasi Eksternal

- API REST tersedia di `/api/v1/venues`, `/api/v1/venues/{venueId}`,
  `/api/v1/venues/{venueId}/seats`, `/api/v1/check-ins`, dan
  `/api/v1/check-ins/{checkInId}`.
- Data cuaca Open-Meteo tersedia melalui `/api/v1/cuaca`.
- Integrasi eksternal memiliki timeout, validasi Zod, respons kosong/gagal,
  dan fallback Problem Details HTTP 503.
- Spesifikasi lengkap tersedia pada [`docs/api/openapi.yaml`](docs/api/openapi.yaml).

## Batasan Produk v0.3

- Pembaruan status kursi belum real-time.
- CSRF/rate limiting belum diperkuat secara khusus.
- Audit log belum tersedia sebagai layanan terstruktur.
- Temporary leave/check-out saat ini diwakili oleh operasi PATCH CheckIn.
- Komponen AES-256-GCM belum terintegrasi otomatis dengan penyimpanan aplikasi.

## Pengembang

- **Nama:** M. Rizki Ruswan (105224018)
- **Program Studi:** Ilmu Komputer
- **Universitas:** Universitas Pertamina

## Catatan Penggunaan AI

Penggunaan AI dalam pengembangan FindSeat dicatat pada [`docs/security/AI_LOG.md`](docs/security/AI_LOG.md).

Catatan tersebut mencakup bantuan untuk threat modeling, analisis risiko, rancangan kriptografi, implementasi, dokumentasi, dan pengujian.

Seluruh implementasi harus diperiksa dan dipahami oleh pengembang sebelum dikumpulkan.