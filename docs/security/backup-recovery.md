# Backup dan Pemulihan Database

## Lingkungan

Pengujian menggunakan Docker PostgreSQL 18, database sumber `produk_test`,
dan database pemulihan terpisah `produk_restore_20261225100330`.

## Script

- Backup: `scripts/backup-testdb.ps1`
- Restore: `scripts/restore-testdb.ps1`
- Perintah: `npm run backup:testdb` dan
  `npm run restore:testdb -- -BackupFile <file>`

## Hasil Aktual

| Aktivitas | Waktu Mulai UTC | Waktu Selesai UTC | Durasi | Status |
|---|---|---|---:|---|
| Backup | 2026-12-25T10:01:36.3606034Z | 2026-12-25T10:01:37.8693870Z | 1.51 detik | PASS |
| Restore | 2026-12-25T10:03:30.2267176Z | 2026-12-25T10:03:33.3088706Z | 3.08 detik | PASS |
| Validasi data | Setelah restore pada 2026-12-25T10:03:33Z | Setelah pemeriksaan tabel | Tidak diukur terpisah | PASS |

File backup aktual: `backups/findseat-test-20261225-170136.dump`.

## Validasi

Perbandingan jumlah row pada sumber dan database pemulihan:

| Tabel | Sumber | Pemulihan |
|---|---:|---:|
| Venue | 1 | 1 |
| Seat | 0 | 0 |
| CheckIn | 0 | 0 |
| User | 2 | 2 |

Status restore: PASS. Backup dan restore dilakukan pada database pengujian,
bukan database produksi.
