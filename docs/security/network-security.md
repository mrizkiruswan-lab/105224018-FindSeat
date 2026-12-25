# Keamanan Jaringan dan Segmentasi

## Arsitektur Target

```text
Internet
  |
  v
Nginx (public:80/443)
  |
  +-- app network --> Next.js:3000
                         |
                         +-- internal network --> PostgreSQL:5432
```

PostgreSQL berada pada jaringan Docker `internal: true`, sehingga tidak
memiliki route keluar atau publik. Nginx adalah satu-satunya komponen yang
memiliki binding 80/443. Port 3000 hanya `expose`, tidak dipublikasikan,
dan port 5432 tidak dipublikasikan.

## Port

| Port | Layanan | Eksposur |
|---|---|---|
| 80 | Nginx HTTP | Publik, redirect ke HTTPS |
| 443 | Nginx HTTPS | Publik |
| 3000 | Next.js | Internal app network |
| 5432 | PostgreSQL | Internal network saja |

Konfigurasi tersedia pada `docker-compose.yml`, `Dockerfile`, dan
`nginx/conf.d/findseat.conf`.

## Pengujian Port Lokal

Tanggal: 2026-12-25.

Setelah Compose dijalankan:

```text
Nginx: 0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
App published ports: {"3000/tcp":null}
DB published ports: {"5432/tcp":null}
Host TCP probe: 80 open, 443 open, 3000 closed, 5432 open
```

Port 5432 yang terbuka pada host dimiliki proses PostgreSQL Windows, bukan
container database Compose. Container PostgreSQL sendiri tidak memiliki host
port binding dan hanya berada pada network internal. Database sehat dan
delapan migrasi Prisma telah diterapkan.

Status: PASS untuk segmentasi port pada Compose lokal. PostgreSQL host yang
terpisah dan aturan firewall/domain deployment produksi tetap perlu diperiksa
sebelum deployment publik.

## Firewall

Deployment target membatasi publik ke 80/443. Prinsip least privilege:

- Nginx dapat menjangkau app network.
- App dapat menjangkau internal network.
- Database tidak dapat diakses sebagai service publik.
- Database tidak dapat berbicara ke jaringan publik.
