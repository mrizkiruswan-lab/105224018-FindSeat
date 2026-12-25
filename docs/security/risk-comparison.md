# Perbandingan Risiko Sebelum dan Sesudah

| Risiko | Kondisi Sebelum | Kontrol | Hasil Sesudah | Risiko Awal | Risiko Akhir | Status |
|---|---|---|---|---|---|---|
| Database tidak tersegmentasi | Tidak ada manifest network/deployment | Compose internal network dan no DB published port | Konfigurasi valid, live stack belum berjalan | Tinggi | Rendah | PARTIAL |
| Port app/DB terekspos | Baseline: 3000 dan 5432 open | 3000 expose, DB internal, 80/443 gateway | Live segmentasi belum diuji | Tinggi | Rendah | PARTIAL |
| Secrets di Git | Scan belum dilakukan | Gitleaks seluruh 36 commit, ignore rule | No leaks found | Tinggi | Rendah | VERIFIED |
| Alert login/akses | Logging dasar dan rate limit | JSON UTC, request ID, 5-failure and 3-403 thresholds | Unit detection 4 tests pass | Tinggi | Sedang | TESTED |
| Suspicious input | Zod, Prisma, tanpa alert terpusat | Suspicious pattern detector and audit event | Unit test positive/negative pass | Sedang | Rendah | TESTED |
| Kehilangan database | Tidak ada bukti backup/restore | pg_dump/pg_restore scripts and test restore | Backup 1.51s; restore 3.08s; counts match | Tinggi | Rendah | VERIFIED |
| TLS lemah/usang | Tidak ada live reverse proxy | TLS 1.2/1.3 config and HTTP redirect | Config available; live handshake blocked | Tinggi | Sedang | NOT TESTED |

## Kesimpulan

Kontrol berhasil menurunkan risiko Gitleaks, loss of test database, dan
deteksi event. Risiko yang tersisa adalah live network/TLS verification karena
Docker Desktop tidak dapat mempertahankan engine pada tahap deployment.
