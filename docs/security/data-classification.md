# Klasifikasi dan Perlindungan Data

| Data | Klasifikasi | Risiko | Perlindungan |
|---|---|---|---|
| Password | Sangat sensitif | Pengambilalihan akun | Argon2/better-auth password hashing |
| Session token/cookie | Sangat sensitif | Session hijacking | Cookie HttpOnly yang dikelola Better Auth, masa berlaku, HTTPS target |
| Email | Terbatas | Identitas/privasi | Redaksi log, pembatasan akses, validasi |
| PasswordHash/private credential | Sangat sensitif | Kredensial bocor | Tidak dikirim ke client, Argon2/better-auth |
| Riwayat CheckIn | Terbatas | Penyalahgunaan data | Ownership filter, role check, signature, AES-GCM |
| Venue dan Seat | Internal/Publik | Manipulasi | Zod, Prisma, RBAC |
| Token/secret kriptografi | Sangat sensitif | Dekripsi/pemalsuan | Environment secret/KMS, tidak masuk Git |
| Security log | Internal | Kebocoran metadata | Redaksi IP/email, akses server terbatas |
| Backup database | Sangat sensitif | Kebocoran seluruh database | Format dump, penyimpanan lokal terbatas, restore hanya test |

## Prinsip

- Least privilege pada database, API, dan role.
- Tidak mencatat password, cookie, private key, atau secret.
- Data personal CheckIn dienkripsi AES-256-GCM.
- Bukti CheckIn ditandatangani Ed25519.
- Audit log menggunakan UTC dan redaksi.
