# Konfigurasi TLS

## Konfigurasi

Nginx dikonfigurasi:

- `TLSv1.2` dan `TLSv1.3`.
- Tidak mengaktifkan SSL, TLS 1.0, atau TLS 1.1.
- Session tickets dinonaktifkan.
- HTTP port 80 me-redirect ke HTTPS port 443.
- Private key disimpan pada `nginx/tls/server.key`, yang diabaikan Git.
- Sertifikat lokal disimpan pada `nginx/tls/server.crt`, yang diabaikan Git.

## Pengujian yang Dilakukan

- Sertifikat lokal self-signed untuk `localhost` dan `127.0.0.1` berhasil
  dibangkitkan menggunakan OpenSSL pada 2026-12-25.
- Sertifikat tersebut hanya untuk validasi lokal dan bukan sertifikat publik.
- Live handshake HTTPS, redirect HTTP, dan pemindaian cipher suite belum
  dapat diverifikasi karena Docker Desktop gagal start setelah build Compose.

Perintah deployment yang direncanakan:

```bash
docker compose --env-file .env.compose.example up -d --build
openssl s_client -connect localhost:443 -servername localhost -tls1_2
openssl s_client -connect localhost:443 -servername localhost -tls1_3
```

Status: PARTIAL — konfigurasi tersedia, live TLS NOT TESTED/terbatas.
