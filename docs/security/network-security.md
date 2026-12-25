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

## Pengujian Port

Tanggal: 2026-12-25.

Pengujian awal langsung pada host:

```text
nmap -Pn -p 3000,5432 host.docker.internal
3000/tcp open
5432/tcp open
```

Hasil ini hanya membuktikan port host pengujian langsung terbuka dan bukan
hasil deployment segmentasi. Compose disusun untuk menutup publishing port
3000/5432, tetapi live verification belum dapat diselesaikan karena Docker
Desktop kemudian tidak dapat start.

Status: PARTIAL.

## Firewall

Deployment target membatasi publik ke 80/443. Prinsip least privilege:

- Nginx dapat menjangkau app network.
- App dapat menjangkau internal network.
- Database tidak dapat diakses sebagai service publik.
- Database tidak dapat berbicara ke jaringan publik.
