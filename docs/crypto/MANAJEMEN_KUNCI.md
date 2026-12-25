# Manajemen Kunci

## Pembangkitan

- Ed25519: `generateKeyPairSync("ed25519")`.
- AES-256: `randomBytes(32)`.
- Tidak menggunakan `Math.random()`.

## Penyimpanan

Pengembangan:

- Ephemeral key dibuat pada proses development dan tidak ditulis ke Git.
- Private key tidak dikirim ke browser atau log.

Produksi:

- `FINDSEAT_SIGNING_PRIVATE_KEY_PEM`
- `FINDSEAT_SIGNING_PUBLIC_KEY_PEM`
- `FINDSEAT_SIGNING_KEY_ID`
- `FINDSEAT_ENCRYPTION_KEYS` atau `FINDSEAT_ENCRYPTION_KEY`
- Secret tersebut harus berasal dari secret manager/KMS atau environment deployment.

## Key ID dan Metadata

Setiap key record perlu mempunyai key ID, algorithm, version, purpose,
created time, dan status (`active`, `retired`, `revoked`). Revocation juga
menyimpan waktu dan alasan pencabutan.

## Rotasi

1. Generate kunci baru.
2. Daftarkan key ID baru.
3. Tetapkan status baru sebagai active.
4. Gunakan key baru untuk CheckIn/data baru.
5. Pertahankan key lama sebagai retired.
6. Re-enkripsi data lama bila kebijakan pemeliharaan membutuhkannya.
7. Cabut key lama setelah masa pemeliharaan berakhir.

## Pencabutan

Kunci dicabut ketika bocor atau tidak lagi dipercaya. Revocation menyebabkan
key tidak dapat digunakan untuk tanda tangan/enkripsi baru. Bukti lama dapat
tetap diverifikasi dengan policy yang mengevaluasi waktu dan key status.
