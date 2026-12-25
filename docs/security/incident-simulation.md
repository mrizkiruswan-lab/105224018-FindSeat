# Simulasi Deteksi dan Respons Insiden

## Skenario

Brute force login sintetis terhadap akun pengujian, diikuti deteksi dan
containment dokumenter.

## Timeline Aktual

| Waktu | Tahap | Aktivitas | Bukti | Hasil |
|---|---|---|---|---|
| 2026-12-25 saat test run | Detection | Lima login gagal `192.0.2.10` | Test detection suite | `AUTH_BRUTE_FORCE_SUSPECTED` |
| Segera setelah alert | Analysis | Inspector memeriksa IP/redaksi/request ID | Output test JSON | True positive sintetis |
| Segera setelah analisis | Containment | Sumber IP direncanakan dibatasi dan akun dikunci | Playbook | Tidak mengeksekusi firewall pihak luar |
| 2026-12-25 10:03:30Z–10:03:33Z | Recovery | Restore database uji terpisah | Backup/restore output | 3.08 detik |
| Setelah restore | Validation | Count Venue/Seat/CheckIn/User dibandingkan | Query count | Identik antara sumber dan pemulihan |

## Evaluasi

- Alert detection: berhasil pada automated test.
- Containment: berfungsi sebagai prosedur playbook, belum live network block.
- RTO: pemulihan database uji 3.08 detik; layanan end-to-end belum diukur.
- RPO: snapshot uji konsisten, tetapi RPO produksi belum teruji.
- Perbaikan: jadwalkan backup, sentralisasi log, dan live Docker/Nginx test.
