# Audit Keamanan Awal

Tanggal audit: 2026-12-25

## 1. Struktur dan Teknologi Aktual

- Next.js 16.5.1 App Router
- React 19.3.0
- Better Auth untuk autentikasi
- PostgreSQL melalui Prisma ORM 7.10.1
- Zod untuk validasi
- Vitest untuk unit dan integration test
- Argon2 untuk password hashing
- Ed25519 dan AES-256-GCM untuk fitur kriptografi

## 2. Kondisi Keamanan Sebelum Implementasi Tugas 3

Kontrol yang sudah tersedia:

- Security headers pada `next.config.ts`, termasuk CSP, `nosniff`,
  `Referrer-Policy`, dan `Permissions-Policy`.
- Proxy sederhana untuk halaman dasbor/admin.
- RBAC pada kontrol server dan Route Handler.
- Ownership filtering untuk data milik pengguna.
- Rate limiting Better Auth pada login.
- Logging JSON login gagal dan akses ditolak.
- Password hashing dan validasi role.
- File environment digunakan melalui variabel process dan `.env*` diabaikan
  kecuali file contoh.

Kondisi yang belum terbukti:

- Tidak ditemukan Dockerfile atau Docker Compose pada repository.
- Tidak ada reverse proxy Nginx/Caddy/Traefik yang dapat diuji.
- Nmap, Gitleaks, OpenSSL, PostgreSQL CLI, dan `pg_dump` tidak tersedia pada
  PATH lingkungan audit.
- Belum ada Central Security Event Store lokal selain output log console.
- Belum ada aturan deteksi terpusat untuk semua skenario tugas.
- Belum ada script backup/restore yang terdokumentasi.
- Belum ada bukti port/TLS lokal yang dapat dijalankan saat ini.

## 3. Tabel Risiko Awal

| ID | Aset | Ancaman | Kerentanan | Dampak | Kemungkinan | Risiko Awal | Prioritas |
|---|---|---|---|---|---|---|---|
| R1 | PostgreSQL | Akses langsung dari jaringan publik | Tidak ada bukti segmentasi/deployment | Kebocoran atau manipulasi seluruh data | Sedang | Tinggi | Critical |
| R2 | Server Next.js | Port aplikasi/DB terekspos tanpa gateway | Tidak ada Docker/deployment manifest lokal | Penyalahgunaan endpoint dan database | Sedang | Tinggi | Critical |
| R3 | Secret environment | Secret masuk Git atau log | Pemindaian Gitleaks belum dilakukan | Pengambilalihan akun/infra | Sedang | Tinggi | Critical |
| R4 | Session dan akun | Brute force atau session hijacking | Deteksi belum terpusat meski rate limit tersedia | Pengambilalihan akun | Sedang | Tinggi | High |
| R5 | CheckIn dan profil | Akses atau perubahan lintas kepemilikan | Kontrol tersedia tetapi belum diuji pada seluruh jalur tugas | Kebocoran dan manipulasi data | Sedang | Tinggi | High |
| R6 | Database | Kehilangan atau korupsi data | Backup/restore belum mempunyai script dan bukti | Downtime dan kehilangan data | Sedang | Tinggi | High |
| R7 | Komunikasi HTTP | Downgrade atau TLS usang | Tidak ada sertifikat/proxy/reverse proxy lokal | Intersepsi atau manipulasi trafik | Sedang | Tinggi | High |
| R8 | Security log | Keterlambatan korelasi insiden | Log console terpisah tanpa correlation ID terstruktur | Deteksi terlambat dan investigasi sulit | Tinggi | Sedang | High |

## 4. Bukti Pengujian Awal

| Pengujian | Target | Hasil Aktual | Status |
|---|---|---|---|
| Vitest | Seluruh test aplikasi | 17 file, 83 test lulus | PASS |
| ESLint | Source project | Tidak ada error/warning yang dilaporkan | PASS |
| Prisma validate | Schema database | Schema valid | PASS |
| Gitleaks history scan | Seluruh riwayat Git | BELUM DIUJI; tool tidak tersedia pada PATH | NOT TESTED |
| Nmap port 3000/5432 | Lingkungan staging/host | BELUM DIUJI; Nmap tidak tersedia dan tidak ada target deployment | NOT TESTED |
| TLS/OpenSSL | HTTPS deployment | BELUM DIUJI; tidak ada domain/deployment/reverse proxy | NOT TESTED |
| Backup/restore | Database pengujian terpisah | BELUM DIUJI; PostgreSQL CLI tidak tersedia pada PATH | NOT TESTED |
| Deteksi serangan | Brute force, privilege escalation, suspicious input | BELUM DIUJI sebagai aturan terpusat | NOT TESTED |

## 5. Komponen yang Perlu Diperbaiki

1. Menambahkan logging keamanan terstruktur dengan UTC, request ID, redaksi,
   dan penyimpanan lokal yang dapat ditinjau.
2. Menambahkan deteksi dan alert untuk login gagal, pelanggaran otorisasi,
   serta suspicious input.
3. Menambahkan skrip backup/restore database pengujian.
4. Menyiapkan dokumentasi segmentasi, firewall, TLS, secrets, klasifikasi data,
   dan risk comparison.
5. Menyiapkan bukti simulasi insiden dan evaluasi RTO/RPO.
6. Menggunakan tool eksternal hanya pada lingkungan lokal yang memang tersedia;
   semua hasil yang tidak dapat diuji dicatat jujur sebagai `NOT TESTED`.

## 6. Rencana Implementasi Berdasarkan Prioritas

1. Critical: logging dan deteksi event dasar.
2. Critical: secret audit dan data classification.
3. High: backup/restore dan incident playbook.
4. High: dokumentasi jaringan/TLS dengan keterbatasan lingkungan.
5. High: test before/after risk comparison.
6. Medium: simulasi alert dan false-positive tuning.

## 7. Status Tag

- `v0.3` tersedia dan tidak diubah.
- `crypto-0.3` tersedia dan tidak diubah.
- `sec-0.3` belum tersedia.
