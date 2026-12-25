# AI Usage Log

## Tool

Copilot SDK in VS Code.

## Tujuan

Membantu audit, implementasi Ed25519/AES-256-GCM, key management,
pengujian, dan dokumentasi untuk FindSeat.

## Ringkasan Instruksi

- Audit implementasi kriptografi yang sudah ada.
- Memilih mekanisme kunci publik untuk alur CheckIn.
- Mengintegrasikan signature dan ciphertext ke alur CheckIn.
- Menambahkan key ID, rotasi, dan pencabutan.
- Menulis pengujian positif dan negatif.
- Menyusun keputusan, alur, dan demonstrasi.

## Bagian yang Dibantu AI

AI membantu membuat dan memperbarui:

- `lib/crypto/canonicalization.ts`
- `lib/crypto/signing.ts`
- `lib/crypto/key-management.ts`
- `lib/crypto/checkin-receipt.ts`
- `lib/security/encryption.ts`
- Route CheckIn dan Server Action CheckIn
- Migrasi Prisma untuk kolom bukti kriptografi
- Test Ed25519 dan AES-GCM
- Dokumentasi keputusan dan keamanan

## Pemeriksaan Manual

Mahasiswa wajib memeriksa hasil test, environment variables, schema, dan
secret sebelum commit/tag. Hasil verifikasi dilakukan melalui perintah lokal
dan output Vitest/Next.js.
