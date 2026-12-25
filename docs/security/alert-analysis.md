# Analisis Alert True Positive dan False Positive

| ID Alert | Skenario | Bukti | Klasifikasi | Alasan | Tindakan |
|---|---|---|---|---|---|
| A-1 | Brute force | Lima event gagal pada Vitest | True Positive sintetis | IP/threshold/time window terpenuhi | Alert, monitorkan, pertahankan rate limit |
| A-2 | Privilege | Tiga akses admin ditolak pada rule | True Positive sintetis | Actor/IP dan ulangi pelanggaran | Alert, inspeksi endpoint dan akun |
| A-3 | Suspicious input | Payload `UNION SELECT` terdeteksi | True Positive sintetis | Pola berbahaya terhadap input | Block/inspect request |
| A-4 | Aktivitas normal | `Belajar bersama`, `kursi-12` tidak terdeteksi | False Positive dihindari | Tidak ada pola ancaman | Tidak ada alert |

## Penyesuaian

Threshold awal brute force 5 dalam 60 detik dipertahankan karena aktivitas
normal tidak menghasilkan match pada test. Privilege violation dipertahankan
pada 3 percobaan dalam 300 detik untuk mengurangi alarm tunggal. Suspicious
input menggunakan pola khusus, bukan keyword single-character, untuk mengurangi
false positive.
