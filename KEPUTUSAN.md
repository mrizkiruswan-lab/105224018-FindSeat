# Keputusan Kriptografi FindSeat

## 1. Latar Belakang

FindSeat menyimpan CheckIn sebagai bukti aktivitas pengguna. Dibutuhkan
integritas dan autentikasi asal bukti tersebut, serta perlindungan data
personal CheckIn terhadap pembacaan data di database.

## 2. Alternatif

### Alternatif A: Ed25519 digital signature

Server membuat canonical payload CheckIn dan menandatangani payload dengan
Ed25519. Tanda tangan dapat diverifikasi dengan public key. Mekanisme ini
memberikan autentikasi asal dan integritas, tetapi tidak memberikan kerahasiaan.

### Alternatif B: RSA-PSS atau RSA signature

RSA-PSS memberikan autentikasi asal yang serupa, tetapi payload dan ukuran
signature lebih besar serta manajemen private/public key umumnya lebih kompleks
untuk implementasi yang baru.

### Alternatif C: AES-256-GCM untuk data personal

AES-256-GCM mengenkripsi name dan email CheckIn sebelum penyimpanan dan
memverifikasi authentication tag saat dekripsi. Private/symmetric key tidak
dikirim ke browser.

## 3. Perbandingan

| Kriteria | Ed25519 | RSA-PSS | AES-256-GCM |
|---|---|---|---|
| Kerahasiaan | Tidak | Tidak | Ya |
| Integritas/autentikasi | Sangat baik | Baik | Terintegrasi melalui tag |
| Ukuran tanda tangan | Kecil | Lebih besar | Tidak digunakan untuk tanda tangan |
| Kompleksitas | Rendah | Sedang | Rendah-sedang |
| Node.js Crypto | Dukungan bawaan | Dukungan bawaan | Dukungan bawaan |
| Pengelolaan kunci | Key ID dan registry | Key ID dan registry | Key ring + key ID |
| Kecocokan dengan produk | Bukti CheckIn | Alternatif | Data personal CheckIn |

## 4. Keputusan Akhir

FindSeat menggunakan **Ed25519** untuk bukti CheckIn dan **AES-256-GCM** untuk
name/email CheckIn. Kombinasi ini dipilih karena:

- CheckIn adalah alur utama dan memiliki kebutuhan integritas/asal.
- Node.js menyediakan implementasi bawaan yang terpercaya.
- AES-GCM melindungi kerahasiaan dan mendeteksi ciphertext yang berubah.
- Ed25519 menghasilkan signature ringkas dan tidak menambah ketergantungan.
- Tanda tangan tidak menggantikan enkripsi dan enkripsi tidak menggantikan
  otorisasi.

## 5. Pengelolaan Kunci

- Ed25519 private/public key dibaca dari environment server.
- AES symmetric key dibaca dari `FINDSEAT_ENCRYPTION_KEYS` sebagai key ring
  atau fallback `FINDSEAT_ENCRYPTION_KEY` pada deployment lama.
- Setiap bukti menyimpan `signingKeyId` dan setiap ciphertext menyimpan
  `encryptionKeyId`.
- Key lama berstatus `retired` tetap dapat memverifikasi atau mendekripsi
  data lama.
- Kunci `revoked` tidak boleh digunakan untuk signing atau enkripsi baru.
- Production tidak boleh menggunakan ephemeral development key.

## 6. Risiko dan Keterbatasan

- Mode development menggunakan ephemeral Ed25519/AES key, sehingga bukti tidak
  bertahan lintas restart.
- Secret manager/KMS belum terintegrasi langsung; production harus menyediakan
  secret external.
- Public key distribution dan pinning registry masih perlu digerakkan oleh
  deployment profesional.
- Password tetap menggunakan password hashing, bukan enkripsi reversibel.
