# Alur Kriptografi FindSeat

## Tabel Peran Kunci

| Kunci | Pemilik | Fungsi | Penyimpanan | Hak Akses |
|---|---|---|---|---|
| Ed25519 private key | Server | Menandatangani bukti CheckIn | Environment secret | Server saja |
| Ed25519 public key | Server/verifier | Memverifikasi bukti | Environment atau public registry | Read untuk verifier |
| Signing key ID | Sistem FindSeat | Mengidentifikasi versi private/public key | Kolom `signingKeyId` | Publik, tidak rahasia |
| AES-256 key | Server | Mengenkripsi name/email | Environment/key ring | Server saja |
| Encryption key ID | Sistem FindSeat | Mengidentifikasi versi AES key | Kolom `encryptionKeyId` | Publik, tidak rahasia |

## Alur CheckIn Bertanda Tangan

1. Pengguna login dan memilih kursi.
2. Server memvalidasi sesi dan status kursi.
3. Server membuat CheckIn dan memperoleh `checkInId`.
4. Server membentuk canonical JSON:
   `checkInId`, `userId`, `seatId`, `venueId`, `checkedInAt`.
5. Server menandatangani canonical payload dengan Ed25519 private key.
6. Name/email dienkripsi AES-256-GCM dan disimpan bersamaan dengan key ID.
7. Signature, payload, dan key ID disimpan pada CheckIn.
8. Endpoint verify membaca record milik pengguna/admin.
9. Verifier menggunakan public key dan key ID yang sama.
10. Payload atau signature yang berubah menghasilkan `valid: false`.

## Policy Kunci

- Active key digunakan untuk operasi baru.
- Retired key tetap boleh memverifikasi/mendekripsi data lama.
- Revoked key tidak boleh menandatangani atau mengenkripsi baru.
- Production menolak ephemeral key dan memerlukan environment secret.
