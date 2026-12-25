# Konfigurasi TLS

## Konfigurasi

Nginx dikonfigurasi:

- `TLSv1.2` dan `TLSv1.3`.
- Tidak mengaktifkan SSL, TLS 1.0, atau TLS 1.1.
- Session tickets dinonaktifkan.
- HTTP port 80 me-redirect ke HTTPS port 443.
- Private key disimpan pada `nginx/tls/server.key`, yang diabaikan Git.
- Sertifikat lokal disimpan pada `nginx/tls/server.crt`, yang diabaikan Git.

## Pengujian Lokal

- Sertifikat lokal self-signed untuk `localhost` dan `127.0.0.1` berhasil
  dibangkitkan menggunakan OpenSSL pada 2026-12-25.
- Compose berjalan dengan Nginx, aplikasi, dan PostgreSQL; delapan migrasi
  berhasil diterapkan.
- `http://localhost/` mengembalikan `301` ke HTTPS dan
  `https://localhost/` mengembalikan `200`.
- OpenSSL berhasil menegosiasikan TLS 1.2
  (`ECDHE-RSA-AES256-GCM-SHA384`) dan TLS 1.3
  (`TLS_AES_256_GCM_SHA384`).
- `curl -k` digunakan karena sertifikat self-signed; verifikasi kepercayaan
  sertifikat publik tidak berlaku untuk sertifikat lokal ini.
- Sertifikat lokal bukan sertifikat produksi.

Perintah verifikasi lokal:

```bash
docker compose up --build -d
curl -I http://localhost/
curl -k -I https://localhost/
```

Status: PASS untuk TLS lokal; domain publik, sertifikat tepercaya, dan
konfigurasi firewall deployment produksi belum diverifikasi.
