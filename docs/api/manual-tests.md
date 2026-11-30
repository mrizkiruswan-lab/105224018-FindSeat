# FindSeat API — Manual Test Cases

Base URL: `http://localhost:3000/api/v1`

Kontrak yang diuji mengikuti [OpenAPI](./openapi.yaml) dan handler pada
`app/api/v1/venues/`. Resource utama adalah Venue; ID merupakan bilangan bulat
positif Prisma `Int`. Seed mendefinisikan tiga Venue:

| Slug seed | Nama | Jumlah Seat dari seed |
|---|---|---:|
| `perpustakaan-kampus` | Perpustakaan Kampus | 30 |
| `ruang-belajar` | Ruang Belajar Bersama | 20 |
| `coworking-space` | Coworking Space | 24 |

Seed memakai upsert dan mengatur status Seat kembali ke data seed. Jangan
menjalankan seed sebagai bagian pengujian API jika status database perlu
dipertahankan.

## Persiapan curl di PowerShell

Jalankan hanya terhadap aplikasi yang tersambung ke database dummy lokal yang
sudah diverifikasi. Jangan memakai data produksi. Operasi tulis memerlukan
sesi admin NextAuth. Isi `$adminCookieHeader` sementara dari sesi admin lokal;
jangan menyimpan atau membagikan nilai cookie tersebut.

Ambil ID seed dari `GET /venues?category=Perpustakaan`. Isi
`$missingVenueId` dengan bilangan bulat positif yang sudah dipastikan tidak
ada pada database dummy. Setelah test POST sukses, ambil ID dari header
`Location` untuk `$createdVenueId`.

```powershell
$base = "http://localhost:3000/api/v1"
$seedVenueId = "<ID numerik Perpustakaan Kampus dari GET koleksi>"
$missingVenueId = "<ID positif yang dipastikan tidak ada>"
$createdVenueId = "<ID numerik dari header Location test C04>"
$adminCookieHeader = "<cookie sesi admin lokal; jangan simpan>"

$createBody = '{"slug":"venue-demo-curl-20261130-01","name":"Venue Demo Curl","category":"Coworking","location":"Ruang dummy lokal","description":"Venue dummy untuk pengujian API."}'
$invalidBody = '{"slug":"x","name":"A","category":"x","location":"x","description":"short"}'
$malformedBody = '{"slug":'
$patchBody = '{"name":"Venue Demo Curl Diperbarui"}'

function Invoke-ApiCurl {
  param(
    [string]$Method,
    [string]$Path,
    [AllowNull()][string]$Body = $null,
    [switch]$Admin
  )

  $curlArgs = @("-i", "-X", $Method, "$base$Path")
  if ($Admin) {
    $curlArgs += @("-H", "Cookie: $adminCookieHeader")
  }
  if ($null -ne $Body) {
    $curlArgs += @("-H", "Content-Type: application/json", "--data-binary", "@-")
    $Body | & curl.exe @curlArgs
  } else {
    & curl.exe @curlArgs
  }
}
```

Gunakan suffix slug yang baru untuk tiap putaran test. Jalankan C04 sebelum C05,
C11, dan C16; C16 membersihkan Venue dummy yang dibuat C04. Untuk pengujian
DELETE konflik, pastikan `$seedVenueId` memang menunjuk Venue seed yang masih
memiliki Seat. Jika tidak, jangan jalankan C15.

## 16 skenario curl

Kolom **Actual** dan **Pass/Fail** sengaja dibiarkan kosong karena request belum
dijalankan. Isi hanya setelah menjalankan skenario pada database dummy lokal.

| ID | Skenario | URL / request body | Perintah PowerShell (`curl.exe`) | Expected | Actual | Pass/Fail |
|---|---|---|---|---|---|---|
| C01 | GET koleksi dengan default pagination | `GET /venues` | `Invoke-ApiCurl GET "/venues"` | `200`; meta page `1`, limit `10` |  |  |
| C02 | Filter kategori dan batas maksimum | `GET /venues?page=1&limit=50&category=Perpustakaan` | `Invoke-ApiCurl GET "/venues?page=1&limit=50&category=Perpustakaan"` | `200`; kategori difilter, limit `50` |  |  |
| C03 | Batas melebihi maksimum | `GET /venues?limit=51` | `Invoke-ApiCurl GET "/venues?limit=51"` | `400`, `application/problem+json` |  |  |
| C04 | Buat Venue dummy | `POST /venues`; `$createBody` | `Invoke-ApiCurl POST "/venues" $createBody -Admin` | `201`; body Venue; header `Location` berisi URL detail |  |  |
| C05 | Slug duplikat dari C04 | `POST /venues`; kirim ulang `$createBody` | `Invoke-ApiCurl POST "/venues" $createBody -Admin` | `409`, Problem Details |  |  |
| C06 | JSON rusak | `POST /venues`; `$malformedBody` | `Invoke-ApiCurl POST "/venues" $malformedBody -Admin` | `400`, Problem Details |  |  |
| C07 | Isi POST tidak valid | `POST /venues`; `$invalidBody` | `Invoke-ApiCurl POST "/venues" $invalidBody -Admin` | `422`, Problem Details |  |  |
| C08 | Detail Venue seed | `GET /venues/$seedVenueId` | `Invoke-ApiCurl GET "/venues/$seedVenueId"` | `200`; object Venue dengan `id`, `slug`, `name`, `category`, `location`, `description`, `createdAt` |  |  |
| C09 | ID detail bukan integer | `GET /venues/abc` | `Invoke-ApiCurl GET "/venues/abc"` | `400`, Problem Details |  |  |
| C10 | ID detail yang dipastikan tidak ada | `GET /venues/$missingVenueId` | `Invoke-ApiCurl GET "/venues/$missingVenueId"` | `404`, Problem Details |  |  |
| C11 | PATCH satu field pada Venue C04 | `PATCH /venues/$createdVenueId`; `$patchBody` | `Invoke-ApiCurl PATCH "/venues/$createdVenueId" $patchBody -Admin` | `200`; `name` berubah |  |  |
| C12 | PATCH object kosong | `PATCH /venues/$createdVenueId`; `{}` | `Invoke-ApiCurl PATCH "/venues/$createdVenueId" '{}' -Admin` | `422`, Problem Details |  |  |
| C13 | PATCH ID yang tidak ada | `PATCH /venues/$missingVenueId`; `$patchBody` | `Invoke-ApiCurl PATCH "/venues/$missingVenueId" $patchBody -Admin` | `404` (`P2025`), Problem Details |  |  |
| C14 | GET kursi yang berelasi | `GET /venues/$seedVenueId/seats` | `Invoke-ApiCurl GET "/venues/$seedVenueId/seats"` | `200`; `data` berisi Seat terurut `number` menaik dan `meta.total` (30 untuk perpustakaan setelah seed bersih, jika tidak ada Seat tambahan) |  |  |
| C15 | DELETE Venue seed yang masih punya Seat | `DELETE /venues/$seedVenueId` | `Invoke-ApiCurl DELETE "/venues/$seedVenueId" -Admin` | `409` karena FK `Restrict`; jalankan hanya setelah memastikan Venue masih punya Seat |  |  |
| C16 | Hapus Venue dummy dari C04 setelah test lain | `DELETE /venues/$createdVenueId` | `Invoke-ApiCurl DELETE "/venues/$createdVenueId" -Admin` | `204`; body kosong |  |  |

POST/PATCH/DELETE memeriksa autentikasi sebelum memproses body atau ID. Karena
itu, jalankan skenario operasi tulis dengan sesi admin agar status yang diuji
sesuai expected, bukan `401` atau `403`.

## Bruno — 6 assertion status

Pilih environment lokal dengan `baseUrl`, `seedVenueId`, dan
`missingVenueId` yang diisi dari database dummy. Keenam request berikut hanya
GET dan tidak mengubah data. Di tab **Tests** pada tiap request, tambahkan
assertion berikut:

| ID | Method dan URL | Assertion status | Expected | Actual | Pass/Fail |
|---|---|---|---:|---|---|
| B01 | `GET {{baseUrl}}/venues` | `expect(res.status).to.equal(200);` | `200` |  |  |
| B02 | `GET {{baseUrl}}/venues?limit=51` | `expect(res.status).to.equal(400);` | `400` |  |  |
| B03 | `GET {{baseUrl}}/venues/{{seedVenueId}}` | `expect(res.status).to.equal(200);` | `200` |  |  |
| B04 | `GET {{baseUrl}}/venues/abc` | `expect(res.status).to.equal(400);` | `400` |  |  |
| B05 | `GET {{baseUrl}}/venues/{{missingVenueId}}` | `expect(res.status).to.equal(404);` | `404` |  |  |
| B06 | `GET {{baseUrl}}/venues/{{seedVenueId}}/seats` | `expect(res.status).to.equal(200);` | `200` |  |  |

Contoh script Bruno:

```javascript
test("GET collection returns 200", function () {
  expect(res.status).to.equal(200);
});
```

Salin script sesuai status expected pada tabel. Kolom actual dan pass/fail
belum diisi karena request Bruno belum dijalankan.
