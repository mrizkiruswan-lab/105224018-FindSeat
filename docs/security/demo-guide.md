# Panduan Demonstrasi

## Bagian A

1. Tunjukkan `docker-compose.yml` dan tiga network.
2. Jelaskan bahwa port 3000/5432 tidak dipublikasikan.
3. Buka `docs/security/evidence/network/nmap-20261225.txt`.
4. Jelaskan bahwa baseline host 3000/5432 terbuka, sedangkan hasil Compose
   masih PARTIAL karena engine deployment tidak tersedia.
5. Tunjukkan Nginx TLS 1.2/1.3 dan redirect.
6. Tunjukkan Gitleaks evidence dengan 36 commits dan no leaks.
7. Tunjukkan data classification.
8. Jalankan backup dan restore.
9. Tunjukkan 1.51 detik backup dan 3.08 detik restore.

## Bagian B

1. Jalankan `npm run security:detection`.
2. Tunjukkan brute-force, privilege, suspicious-input, dan normal activity tests.
3. Tunjukkan log JSON implementation.
4. Tunjukkan true/false positive analysis.
5. Buka incident playbook.
6. Tunjukkan restore and RTO/RPO evaluation.

Perintah demonstrasi:

```bash
npm run lint
npm run test:run
npm run security:detection
npm run backup:testdb
npm run restore:testdb -- -BackupFile <file-dump>
docker compose --env-file .env.compose.example config
```
