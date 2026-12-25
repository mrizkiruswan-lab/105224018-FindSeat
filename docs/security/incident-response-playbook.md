# Incident Response Playbook

## Peran

| Peran | Tanggung Jawab |
|---|---|
| Incident Commander | Mengklasifikasikan insiden dan mengambil keputusan |
| Security Analyst | Memvalidasi log, alert, dampak, dan bukti |
| Developer | Menghapus penyebab dan memperbaiki aplikasi |
| Database Administrator | Backup, restore, dan validasi integritas |
| Communicator | Mencatat timeline dan status |

Pada tim kecil, satu orang dapat menjalankan beberapa peran.

## Tahapan

1. Preparation: secret, backup, alert, dan kontak tersedia.
2. Detection and Analysis: korelasikan request ID dan UTC timestamp.
3. Containment: block IP, cabut sesi, disable akun, atau matikan endpoint.
4. Eradication: hapus akses/patch root cause.
5. Recovery: restore backup, rotate secret, jalankan regression test.
6. Post-Incident: analisis akar, aturan baru, dan pembaruan dokumentasi.

## Decision Point

- `critical`/beberapa sumber: klasifikasikan sebagai insiden.
- Pelanggaran berulang: batasi IP dan akhiri session.
- Bukti kompromi akun: disable dan reset credential.
- Kerusakan data: isolate database dan restore snapshot tervalidasi.
- Reopening hanya setelah regression test dan monitoring sehat.

## Target RTO/RPO

- RTO target: 60 menit.
- RPO target: 15 menit.
- Hasil aktual restore database uji: 3.08 detik untuk restore.
- RTO target tidak dapat dinilai penuh sampai layanan end-to-end diuji.
- RPO tidak dapat dinilai penuh karena belum ada backup berjadwal dan
  pengukuran kehilangan data produksi.
