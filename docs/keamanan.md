# Matriks Akses FindSeat

Matriks berikut menggunakan prinsip deny-by-default dan diimplementasikan pada `lib/otorisasi.ts`.

| Izin (`resource:aksi`) | Tamu | PENGGUNA | ADMIN |
|---|---:|---:|---:|
| `item:buat` | Ditolak | Diizinkan | Diizinkan |
| `item:kelola-semua` | Ditolak | Ditolak | Diizinkan |
| `pengguna:lihat` | Ditolak | Ditolak | Diizinkan |
| `pengguna:ubah-peran` | Ditolak | Ditolak | Diizinkan |

Untuk item, otorisasi juga dibatasi kepemilikan di database: PENGGUNA hanya dapat membaca atau menghapus baris dengan `pemilikId` yang sama dengan ID dari sesi tervalidasi. ADMIN dapat mengelola semua item. ID yang dikirim client tidak digunakan sebagai sumber identitas atau pemilik.

API mengembalikan `401` jika sesi tidak valid, `403` jika pengguna tidak memiliki izin fungsi, dan `404` jika objek tidak ada atau di luar cakupan pemilik. Respons `404` menyamarkan keberadaan objek milik pengguna lain.

Rancangan, penegakan pada server, dan bukti pengujian dijelaskan di [dokumentasi praktikum Modul 10](praktikum/modul-10.md).
