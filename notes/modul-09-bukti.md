# Bukti Modul 9 — Bagian 1

Endpoint yang diuji: `GET /api/v1/cuaca`

## Respons sukses

```http
HTTP/1.1 200 OK
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch
cache-control: no-store
content-type: application/json
Date: Sat, 05 Dec 2026 17:31:36 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"suhuC":26.5,"waktu":"2026-12-06T00:30"}
```

## Respons layanan gagal

```http
HTTP/1.1 503 Service Unavailable
vary: rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch
content-type: application/problem+json
Date: Sat, 05 Dec 2026 16:45:56 GMT
Connection: keep-alive
Keep-Alive: timeout=5
Transfer-Encoding: chunked

{"type":"about:blank","title":"Service Unavailable","status":503,"detail":"Layanan cuaca belum dapat dihubungi. Coba lagi beberapa saat.","instance":"/api/v1/cuaca"}
```

Log server untuk uji layanan gagal: `cuaca: gagal TypeError`.

URL cuaca lokal sudah dikembalikan ke Open-Meteo setelah pengujian.

## Bukti uji mutasi validasi

Perubahan sementara pada status validasi dari `422` menjadi `400` membuat tes kontrak gagal sebagaimana diharapkan. Perubahan kode sudah dikembalikan ke `422`.

```text
> npm run test:run

FAIL tests/api/venue.test.ts > API daftar Venue > POST field wajib kosong mengembalikan Problem Details
AssertionError: expected 400 to be 422 // Object.is equality

- Expected
+ Received

- 422
+ 400

Test Files  3 failed | 4 passed (7)
Tests       4 failed | 29 passed (33)
```

## Bukti suite akhir

```text
> npm run test:run

Test Files  7 passed (7)
Tests       33 passed (33)
```
