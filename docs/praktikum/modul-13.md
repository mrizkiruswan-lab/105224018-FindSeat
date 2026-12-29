# Dokumen Teknis Modul 13 — Container, Deployment, dan CI/CD

- **Nama/NIM:** M. Rizki Ruswan / 105224018
- **Repository:** `https://github.com/mrizkiruswan-lab/105224018-FindSeat`
- **Branch Kerja:** `Week-13` (di atas `origin/master` commit `e08105f`, setelah PR #12 Modul 12 ter-merge)
- **URL Produksi (HTTPS):** `[MENUNGGU DEPLOYMENT — Render Free + Neon PostgreSQL]`
- **Tautan Run CI Terakhir:** `[MENUNGGU PUSH & PULL REQUEST KE GITHUB]`

> **Catatan Kejujuran Pengujian:** Seluruh hasil pengujian lokal (lint, typecheck, Vitest, Playwright, build standalone, Docker Compose, migrasi Compose, user non-root, ukuran image, `/api/health` 200/503, dan redirect HTTPS Nginx lokal) adalah keluaran aktual yang benar-benar dijalankan. Pengujian yang bergantung pada layanan eksternal (GitHub Actions remote, branch protection UI, dan deployment publik HTTPS Render + Neon) ditandai eksplisit sebagai menunggu aksi eksternal.

---

## 1. Konfigurasi dan Secrets

### Tabel Environment Variables (Berdasarkan Audit Kode Aktual)

| Variabel | Kegunaan | Rahasia? | Development | CI (GitHub Actions) | Preview | Production (Render + Neon) |
|---|---|---|---|---|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL untuk Prisma 7 (`prisma.config.ts`, `lib/prisma.ts`) | Ya | `.env` lokal | DB sementara `postgres:18-alpine` (`findseat_uji`) | Neon branch/DB preview | Render Environment Variables (Neon pooled URL) |
| `DATABASE_URL_UNPOOLED` | Opsional untuk migrasi langsung jika platform memakai connection pooler (mis. Neon) | Ya | Kosong / opsional | Tidak diperlukan | Neon direct URL (opsional) | Neon direct URL untuk `prisma migrate deploy` |
| `BETTER_AUTH_SECRET` | Secret penandatanganan sesi **Better Auth** (autentikasi aktual FindSeat) | Ya | `.env` lokal | Dibangkitkan acak sementara per run (`::add-mask::`) | Secret preview terpisah | Secret acak baru di dashboard Render |
| `BETTER_AUTH_URL` | Origin publik aplikasi untuk validasi callback/cookie Better Auth | Tidak | `http://localhost:3000` / `https://localhost` | `http://127.0.0.1:3100` | URL HTTPS preview | URL HTTPS produksi Render |
| `CUACA_API_URL` | Base URL API cuaca eksternal (Open-Meteo) | Tidak | `.env` / default kode | Workflow `env` | Env preview | Env produksi / default kode |
| `COMPOSE_POSTGRES_PASSWORD` | Password PostgreSQL container lokal di `compose.yaml` | Ya | `.env` lokal | Tidak dipakai | Tidak dipakai | Tidak dipakai (DB dikelola Neon) |
| `FINDSEAT_SEED_ADMIN_PASSWORD` | Password seed admin awal (`prisma/seed-users.ts`) | Ya | `.env` lokal | Tidak dipakai | Opsional seed non-produksi | Jangan dipakai dengan password lemah |
| `FINDSEAT_SEED_USER_PASSWORD` | Password seed pengguna awal (`prisma/seed-users.ts`) | Ya | `.env` lokal | Tidak dipakai | Opsional seed non-produksi | Jangan dipakai dengan password lemah |
| `FINDSEAT_SIGNING_KEY_ID` | ID kunci Ed25519 aktif untuk tanda tangan receipt check-in (`lib/crypto/signing.ts`) | Tidak | Opsional (ephemeral dev key) | Tidak dipakai di test saat ini | Env preview jika uji check-in | **Wajib** di `NODE_ENV=production` saat check-in |
| `FINDSEAT_SIGNING_PRIVATE_KEY_PEM` | Private key Ed25519 (PEM) untuk menandatangani receipt check-in | Ya | Opsional (ephemeral dev key) | Tidak dipakai di test saat ini | Secret preview terpisah | **Wajib** (secret baru) di `NODE_ENV=production` saat check-in |
| `FINDSEAT_SIGNING_PUBLIC_KEY_PEM` | Public key Ed25519 (PEM) untuk verifikasi receipt check-in | Tidak | Opsional (ephemeral dev key) | Tidak dipakai di test saat ini | Env preview | **Wajib** di `NODE_ENV=production` saat check-in |
| `FINDSEAT_ENCRYPTION_KEY` | Kunci AES-256-GCM (base64 32 byte) enkripsi data pribadi check-in (`lib/security/encryption.ts`) | Ya | `.env.local` | Tidak dipakai di test saat ini | Secret preview terpisah | **Wajib** (atau `FINDSEAT_ENCRYPTION_KEYS`) di `NODE_ENV=production` saat check-in |
| `FINDSEAT_ENCRYPTION_KEYS` | Alternatif key ring JSON untuk rotasi kunci enkripsi AES-256-GCM | Ya | Opsional | Tidak dipakai | Opsional | Opsional sebagai pengganti `FINDSEAT_ENCRYPTION_KEY` |
| `TEST_DATABASE_URL` | Parameter opsional script backup/restore DB uji PowerShell | Ya | `.env.test` | Tidak dipakai | Tidak dipakai | Tidak dipakai |
| `SANDI_UJI` | Password sintetis akun uji (`prisma/seed-uji.ts`, `e2e/auth.setup.ts`) | Ya (data uji) | `.env.test` | Dibangkitkan acak sementara per run (`::add-mask::`) | Tidak dipakai | Tidak dipakai |

> Catatan audit: FindSeat memakai **Better Auth** (`1.7.30`), bukan Auth.js. Paket `next-auth` masih tercantum di `package.json`, namun tidak ada import `next-auth` di source code sehingga variabel yang didokumentasikan tetap `BETTER_AUTH_SECRET` dan `BETTER_AUTH_URL`.

### Keluaran `git ls-files` untuk Berkas `.env`

```text
.env.compose.example
.env.example
.env.local.example
.env.test.example
```

Hanya berkas contoh tanpa nilai rahasia yang di-commit. `.env`, `.env.local`, dan `.env.test` dikecualikan melalui `.gitignore` (`!.env*.example`).

### Pemisahan Secrets

- Tidak ada variabel rahasia yang memakai prefix `NEXT_PUBLIC_`.
- Tidak ada nilai secret yang ditulis sebagai `ENV` atau `ARG` pada `Dockerfile`.
- Nilai dummy non-rahasia untuk `prisma generate` dan `next build` di `Dockerfile` hanya diberikan inline pada perintah `RUN` di stage `builder` sehingga tidak tersimpan pada metadata/environment image `runner`.
- CI membangkitkan `BETTER_AUTH_SECRET` dan `SANDI_UJI` acak sementara per run dan memasker nilainya dengan `::add-mask::`.
- Database CI (`findseat_uji`), development lokal, preview, dan produksi (Neon) dipisahkan.

---

## 2. Container

### Dockerfile Multi-Stage (`Dockerfile`)

1. **`deps` (`node:24-alpine`):** menyalin `package.json` dan `package-lock.json`, lalu menjalankan `npm ci` untuk instalasi deterministik.
2. **`builder` (`FROM deps AS builder`):** mewarisi `node_modules` dari `deps` tanpa menyalin ulang, menyalin source code, menjalankan `npx prisma generate` (Prisma 7 dengan `prisma.config.ts` memakai dummy `DATABASE_URL` inline non-rahasia) lalu `npm run build` untuk menghasilkan Next.js standalone output.
3. **`migrate` (`FROM deps AS migrate`):** mewarisi `deps` tanpa duplikasi layer, hanya menambahkan `prisma/` dan `prisma.config.ts`, berjalan sebagai user `node`, dan menjalankan `CMD ["npx", "prisma", "migrate", "deploy"]` sebelum aplikasi start di Compose.
4. **`runner` (`node:24-alpine`):** membuat grup `nodejs` (GID `1001`) dan user non-root `nextjs` (UID `1001`), menyiapkan `/app/logs` milik `nextjs:nodejs`, mengatur `NODE_ENV=production`, `PORT=3000`, `HOSTNAME="0.0.0.0"`, `NEXT_TELEMETRY_DISABLED=1`, menyalin artefak standalone saja, berpindah ke `USER nextjs`, dan menjalankan `CMD ["node", "server.js"]`.

### `.dockerignore`

Mengecualikan `.git`, `.gitignore`, `node_modules`, `.next`, `out`, `build`, `coverage`, `playwright-report`, `test-results`, `playwright/.auth`, `.env`, `.env.*` (dengan pengecualian `!.env.example` dan `!.env.compose.example`), `*.log`, `npm-debug.log*`, `.lab`, `.vscode`, `.agents`, `.claude`, `.windsurf`, `logs`, `backups`, `docs/security/evidence`, `nginx/tls/*.key`, `nginx/tls/*.crt`, `*.pem`, dan `*.tsbuildinfo`.

### Standalone Output & Dua Folder yang Disalin Manual

`next.config.ts` sudah mempertahankan `output: "standalone"` bersama konfigurasi keamanan sebelumnya (`poweredByHeader: false`, CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `cacheComponents: true`, `partialPrefetching: true`).

Mode standalone menghasilkan `.next/standalone/server.js` dengan subset minimal `node_modules` hasil trace sehingga image lebih kecil tanpa devDependencies. Karena standalone tidak menyertakan aset statis secara otomatis, dua folder berikut wajib disalin manual pada stage `runner`:

```dockerfile
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
```

Verifikasi build standalone lokal:
- `BUILD_EXIT=0` (Next.js `16.5.1` Turbopack dengan dummy `DATABASE_URL`)
- `.next/standalone/server.js`: `True`
- `.next/static`: `True`
- `public`: `True`
- Route `/api/health` terdeteksi sebagai `ƒ (Dynamic)`

### Compose dan PostgreSQL 18 (`compose.yaml`)

Berkas `docker-compose.yml` di-rename menggunakan `git mv` ke `compose.yaml` (standar Docker Compose v2). Konfigurasi keamanan dari milestone sebelumnya (reverse proxy `nginx` TLS lokal dan isolasi network `internal: true`) tetap dipertahankan:

- **`db` (`postgres:18-alpine`):** volume `postgres-data:/var/lib/postgresql` (kompatibel dengan layout data PostgreSQL 18 di `/var/lib/postgresql/18/docker`), tanpa port host yang dipublikasikan, hanya terhubung ke network `internal`, healthcheck `pg_isready -U findseat -d findseat`.
- **`migrate` (`target: migrate`):** menunggu `db` dengan `condition: service_healthy`, menjalankan `npx prisma migrate deploy`, `restart: "no"`.
- **`app` (`target: runner`):** menunggu `db` (`service_healthy`) dan `migrate` (`service_completed_successfully`), memakai hostname `db` (bukan `localhost`), berjalan sebagai user non-root `nextjs`, `expose: ["3000"]` tanpa port host, serta healthcheck `fetch('http://127.0.0.1:3000/api/health')`.
- **`nginx` (`nginx:1.27-alpine`):** menunggu `app` (`service_healthy`), mempublikasikan port `80` dan `443` untuk redirect HTTP→HTTPS dan TLS lokal.

Validasi sintaks Compose:
```text
docker compose --env-file .env.compose.example config --quiet
COMPOSE_CONFIG_EXIT=0
```

### Ukuran Docker Image (`docker image ls`)

```text
IMAGE                          ID             DISK USAGE   CONTENT SIZE   EXTRA
alpine/openssl:latest          72ac6c059a03       14.3MB         4.24MB
findseat-web-app:latest        902e2084abb6        307MB           77MB   U
findseat-web-migrate:latest    f4b829e4bb29       2.05GB          561MB   U
instrumentisto/nmap:latest     96f6ed194519       59.2MB         13.4MB
nginx:1.27-alpine              65645c7bb6a0       74.5MB         21.9MB   U
postgres:18-alpine             8b91ad9fee48        449MB          124MB   U
zricethezav/gitleaks:v8.21.2   0e99e8821643       54.3MB         16.9MB
```

Image runtime produksi `findseat-web-app:latest` hanya berukuran **307 MB** (`77 MB` content size) berkat multi-stage build dan Next.js standalone output.

### Keluaran `docker compose ps -a` & Verifikasi Urutan Startup

Urutan startup dari `docker compose up --build -d` (`COMPOSE_UP_EXIT=0`):
`db` (`Healthy`) → `migrate` (`Started` → `Exited (0)`) → `app` (`Started` → `Healthy`).

```text
NAME                     IMAGE                  COMMAND                  SERVICE   CREATED          STATUS                      PORTS
findseat-web-app-1       findseat-web-app       "docker-entrypoint.s…"   app       26 seconds ago   Up 16 seconds (healthy)     3000/tcp
findseat-web-db-1        postgres:18-alpine     "docker-entrypoint.s…"   db        3 days ago       Up 8 minutes (healthy)      5432/tcp
findseat-web-migrate-1   findseat-web-migrate   "docker-entrypoint.s…"   migrate   30 seconds ago   Exited (0) 17 seconds ago
findseat-web-nginx-1     nginx:1.27-alpine      "/docker-entrypoint.…"   nginx     3 days ago       Up 8 minutes                0.0.0.0:80->80/tcp, [::]:80->80/tcp, 0.0.0.0:443->443/tcp, [::]:443->443/tcp
```

Verifikasi user non-root (`docker compose exec -T app id`):
```text
uid=1001(nextjs) gid=65533(nogroup) groups=65533(nogroup)
```

Verifikasi Nginx reverse proxy lokal:
```text
HTTP/1.1 301 Moved Permanently
Location: https://localhost/
```
```text
HTTP/1.1 200 OK
Server: nginx/1.27.5
Content-Type: application/json
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
cache-control: no-store

{"status":"ok","database":"connected"}
```

### Respons `/api/health` (Pengujian Langsung di Compose & Standalone)

**1. Database aktif (Compose `app` → `db:5432`):**
```text
STATUS=200 CACHE=no-store {"status":"ok","database":"connected"}
```

**2. Database dihentikan (`docker compose stop db`):**
```text
STATUS=503 CACHE=no-store {"status":"error","database":"unavailable"}
```

**3. Database dihidupkan kembali (`docker compose start db`):**
```text
STATUS=200 CACHE=no-store {"status":"ok","database":"connected"}
```

Tidak ada pesan error internal, `ECONNREFUSED`, maupun connection string yang dibocorkan.

---

## 3. Migrasi Basis Data

- **Status migrasi di `produk_uji` (lokal):**
  ```text
  9 migrations found in prisma/migrations
  Database schema is up to date!
  MIGRATE_STATUS_EXIT=0
  ```
- **Compose (`migrate` service — `docker compose logs migrate`):**
  ```text
  migrate-1  | Loaded Prisma config from prisma.config.ts.
  migrate-1  |
  migrate-1  | Prisma schema loaded from prisma/schema.prisma.
  migrate-1  | Datasource "db": PostgreSQL database "findseat", schema "public" at "db:5432"
  migrate-1  |
  migrate-1  | 9 migrations found in prisma/migrations
  migrate-1  |
  migrate-1  | Applying migration `20261225135514_add_item_details`
  migrate-1  |
  migrate-1  | The following migration(s) have been applied:
  migrate-1  |
  migrate-1  | migrations/
  migrate-1  |   └─ 20261225135514_add_item_details/
  migrate-1  |     └─ migration.sql
  migrate-1  |
  migrate-1  | All migrations have been successfully applied.
  ```
- **Production (Neon):** `[MENUNGGU DEPLOYMENT — jalankan npx prisma migrate deploy dengan DATABASE_URL_UNPOOLED/DATABASE_URL produksi]`

### Perbedaan `migrate dev`, `migrate deploy`, dan `db push`

| Perintah | Kegunaan | Aman untuk Production? |
|---|---|---|
| `prisma migrate dev` | Membuat file migrasi baru dari perubahan `schema.prisma`, menerapkan ke DB dev, dan bisa me-reset DB jika terdeteksi drift | **Tidak** (interaktif & berisiko menghapus data) |
| `prisma migrate deploy` | Hanya menerapkan file migrasi SQL yang sudah ada dan belum tercatat di `_prisma_migrations` | **Ya** (deterministik, non-interaktif, tanpa reset) |
| `prisma db push` | Mendorong perubahan skema langsung tanpa riwayat file migrasi | **Tidak** (tidak teraudit, berisiko kehilangan kolom/data) |

**Alasan hanya `migrate deploy` yang dipakai pada production:** migrasi harus sudah ditinjau di Git, bersifat deterministik dan idempoten, tidak boleh memicu prompt interaktif maupun reset otomatis terhadap data pengguna.

---

## 4. Continuous Integration

### Workflow `.github/workflows/ci.yml`

Berjalan pada `push` dan `pull_request` ke branch `main` dan `master` (karena default branch remote saat audit masih `master`), dengan `permissions: contents: read`, `concurrency` cancel-in-progress, dan service container `postgres:18-alpine` (`findseat_uji`) yang dilengkapi healthcheck `pg_isready`.

Urutan tahap dan alasannya:
1. `actions/checkout@v4` & `actions/setup-node@v4` (`node-version: 24`, `cache: npm`): menyamakan versi Node dengan Dockerfile dan mempercepat instalasi.
2. `npm ci`: memastikan dependensi sesuai `package-lock.json` tanpa modifikasi tak terduga.
3. `npx prisma generate`: membangkitkan Prisma Client (`generated/prisma`) sebelum pemeriksaan tipe, test, dan build.
4. `npm run lint`: gagal cepat bila ada pelanggaran ESLint sebelum tahap mahal.
5. `npx tsc --noEmit`: memastikan seluruh kode TypeScript valid secara tipe.
6. `npx prisma migrate deploy`: membuktikan seluruh 9 migrasi SQL bersih pada PostgreSQL 18 kosong.
7. Pembangkitan secret uji acak sementara (`BETTER_AUTH_SECRET`, `SANDI_UJI`) dengan `::add-mask::`: menghindari secret statis maupun ketergantungan pada Repository Secrets sehingga PR Dependabot tetap aman berjalan.
8. `npm run test:run`: menjalankan seluruh suite Vitest (unit + integrasi terhadap `findseat_uji`).
9. `npm run build`: memastikan build Next.js standalone sukses.
10. `npx playwright install --with-deps chromium`: memasang browser uji.
11. `npx prisma migrate reset --force` + `node --conditions=react-server --import tsx prisma/seed-uji.ts`: memastikan state DB E2E deterministik setelah tes integrasi.
12. `npx playwright test`: menjalankan seluruh E2E test termasuk `e2e/health.spec.ts`.
13. `actions/upload-artifact@v4` (`if: failure()`): mengunggah `playwright-report/` bila E2E gagal tanpa menyimpan secrets.

Tidak ada `continue-on-error: true` di tahap mana pun.

### Kompatibilitas Dependabot

`.github/dependabot.yml` sudah tersedia (pembaruan `npm` mingguan). Karena workflow CI tidak membutuhkan Repository Secrets produksi dan membangkitkan secret acak sementara hanya untuk DB disposable CI, PR Dependabot dapat diverifikasi secara aman tanpa membuka secret produksi.

### Verifikasi Lokal Pengujian Otomatis

- `npm run lint`: **0 errors** (2 warning di folder gitignored `coverage/`)
- `npx tsc --noEmit`: **Lulus (`TSC_EXIT=0`)**
- `npm run test:unit`: **10 file test, 58 tests passed** (termasuk `app/api/health/route.test.ts`)
- `npm run test:integrasi`: **19 file test, 91 tests passed**
- `npx prisma validate`: **Valid (`PRISMA_VALIDATE_EXIT=0`)**
- `npx playwright test`: **10 tests passed** (termasuk `e2e/health.spec.ts`)
- Tautan CI run hijau: `[MENUNGGU PUSH KE GITHUB]`
- Tautan CI run merah terkontrol: `[OPSIONAL — jalankan hanya di branch uji terpisah lalu pulihkan]`

### Konfigurasi Branch Protection (Panduan Manual GitHub)

Pengaturan repository tidak diubah otomatis tanpa persetujuan. Untuk mengaktifkan proteksi pada branch default (`main` / `master`):
1. Buka **Settings → Branches → Add branch protection rule**.
2. Branch name pattern: `main` (dan/atau `master`).
3. Centang **Require a pull request before merging**.
4. Centang **Require status checks to pass before merging**.
5. Pilih status check: **`Lint, Typecheck, Test, Build, E2E`**.
6. Centang **Require branches to be up to date before merging**.
7. Simpan aturan dan lampirkan tangkapan layar sebagai bukti.

---

## 5. Deployment dan Uji Asap

- **Platform target utama:** **Render Free** (deployment container menggunakan `Dockerfile` multi-stage)
- **Alasan pemilihan:** mendukung `Dockerfile` langsung, health check endpoint `/api/health`, dan HTTPS otomatis pada subdomain `*.onrender.com`. (Catatan: jika menggunakan Vercel, Vercel menjalankan Next.js melalui build runtime platformnya sendiri dan **bukan** menjalankan `Dockerfile`.)
- **Database produksi:** **Neon PostgreSQL** (terpisah dari development, preview, dan CI).
- **Kuota gratis yang perlu diawasi:**
  - Render Free web service dapat tidur (*spin down*) setelah tidak aktif dan membutuhkan waktu cold start saat permintaan pertama.
  - PostgreSQL gratis di platform PaaS memiliki batas masa hidup/penyimpanan tertentu; oleh karena itu database produksi dipisahkan ke Neon Free tier.
- **Konfigurasi wajib di dashboard Render:**
  - Build: Docker (`Dockerfile`; stage `runner` berada di paling akhir sehingga menjadi target default build Docker di Render).
  - Health Check Path: `/api/health`.
  - Pre-deploy / migrasi: jalankan `npx prisma migrate deploy` memakai connection string langsung Neon (`DATABASE_URL_UNPOOLED` atau `DATABASE_URL`).
  - Environment Variables produksi: `DATABASE_URL`, `BETTER_AUTH_SECRET` (acak baru), `BETTER_AUTH_URL` (`https://<service>.onrender.com`), `CUACA_API_URL`, `FINDSEAT_SIGNING_KEY_ID`, `FINDSEAT_SIGNING_PRIVATE_KEY_PEM`, `FINDSEAT_SIGNING_PUBLIC_KEY_PEM`, `FINDSEAT_ENCRYPTION_KEY`.
- **Hasil Uji Asap Produksi:**
  - URL HTTPS: `[MENUNGGU DEPLOYMENT]`
  - Redirect HTTP → HTTPS: `[MENUNGGU DEPLOYMENT]`
  - Header keamanan (`TARGET=https://<url> node scripts/cek-header.mjs`): `[MENUNGGU DEPLOYMENT]`
  - `GET /api/health` → HTTP 200: `[MENUNGGU DEPLOYMENT]`
  - Endpoint terlindungi (`POST /api/v1/items`, `GET /api/v1/pengguna`) menolak tanpa autentikasi (401): `[MENUNGGU DEPLOYMENT]`
  - Atribut cookie `Secure` pada HTTPS (jangan salin nilai cookie asli): `[MENUNGGU DEPLOYMENT]`

---

## 6. Kendala dan Penyelesaian

| Kendala | Penyebab | Solusi | Bukti Verifikasi |
|---|---|---|---|
| Build Docker gagal: `read-only file system` pada `metadata_v2.db` | Drive `C:` tersisa `0.03 GB` sehingga WSL2 Docker disk penuh dan berubah read-only | Memindahkan `docker_data.vhdx` (`11.26 GB`) ke `D:\Docker\wsl\disk\docker_data.vhdx` dengan verifikasi byte-for-byte + directory junction, membersihkan build cache (`5.333 GB`), dan mengubah stage `builder`/`migrate` agar mewarisi `FROM deps` | `C:` kembali lega (`11.62 GB` free), `docker compose up --build -d` lulus (`COMPOSE_UP_EXIT=0`), `findseat-web-app` `307 MB` |
| `TurbopackInternalError: failed to create junction point` saat `npm run build` | Sandbox Windows menolak pembuatan symlink/junction point pada `.next/node_modules/@prisma/client-*` | Build dan Playwright dijalankan di luar sandbox tanpa mengubah kode aplikasi | `BUILD_EXIT=0`, Playwright `10 passed (20.6s)` |
| Prisma `migrate reset --force` diblokir safety check AI agent | Guardrail Prisma 7 melarang reset DB destruktif oleh agen AI tanpa persetujuan eksplisit | Tidak menjalankan reset destruktif; memeriksa akun/item seed yang sudah ada di `produk_uji` secara read-only lalu menjalankan `npx playwright test` | `10 passed (20.6s)` tanpa menghapus data apa pun |
| Peringatan `"next start" does not work with "output: standalone"` saat Playwright berjalan | `playwright.config.ts` bawaan Modul 12 memakai `npm run build && npx next start -p 3100` | Dicatat sebagai catatan teknis; uji standalone terpisah dijalankan langsung dengan `node .next/standalone/server.js` setelah menyalin `.next/static` dan `public` | Standalone merespons `HOME 200`, `HEALTH_200 200`, dan `STATUS=503` saat DB mati |
| `lib/crypto/signing.ts` & `lib/security/encryption.ts` mewajibkan env kunci pada `NODE_ENV=production` | Audit menemukan key ephemeral hanya aktif di luar `production` | Menambahkan variabel `FINDSEAT_SIGNING_*` dan `FINDSEAT_ENCRYPTION_KEY*` ke `compose.yaml` (opsional `:-`), `.env.example`, dan tabel produksi | `compose.yaml` valid; checklist deployment produksi lengkap |
| Referensi `docker-compose.yml` di dokumentasi security lama | Repo sebelumnya memakai nama file `docker-compose.yml` | Di-rename ke `compose.yaml` dengan `git mv` agar sesuai konvensi Compose v2 tanpa duplikasi file | `git status` menampilkan `RM docker-compose.yml -> compose.yaml` |

---

## 7. Catatan Pemanfaatan AI

- **Alat AI:** Antigravity (Google Deepmind coding agent)
- **Perintah utama yang digunakan:** audit struktur Git & env vars, `npm run lint`, `npx tsc --noEmit`, `npm run test:unit`, `npm run test:integrasi`, `npx prisma validate`, `npx prisma migrate status`, `npm run build`, `docker compose config`, probe standalone `/api/health` (200 & 503), `npx playwright test`.
- **Bagian yang dibantu:** audit repository, penyesuaian `.env.example`, endpoint `app/api/health/route.ts` beserta unit & E2E test, pembaruan `Dockerfile` multi-stage non-root tanpa `ENV`/`ARG` secrets, `.dockerignore`, migrasi `docker-compose.yml` → `compose.yaml`, pembuatan `.github/workflows/ci.yml`, dan penyusunan `docs/praktikum/modul-13.md`.
- **File yang dibuat / dimodifikasi:**
  - Dimodifikasi: `.env.example`, `Dockerfile`, `.dockerignore`, `compose.yaml` (rename dari `docker-compose.yml`).
  - Dibuat: `app/api/health/route.ts`, `app/api/health/route.test.ts`, `e2e/health.spec.ts`, `.github/workflows/ci.yml`, `docs/praktikum/modul-13.md`.
- **Cara memverifikasi hasil AI:** seluruh perubahan ditinjau dengan `git diff`, diuji ulang dengan perintah lint/typecheck/unit/integrasi/build/Playwright/Compose config, dan diverifikasi tidak ada file `.env` nyata maupun secrets yang masuk ke commit atau log.
