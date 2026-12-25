# Tugas 3 — Keamanan Jaringan dan Data serta Deteksi dan Respons Insiden

## Informasi Repository

- Nama proyek: FindSeat
- Repository: https://github.com/mrizkiruswan-lab/105224018-FindSeat
- Tag: sec-0.3
- Commit hash implementation: bbe334e
- Status tag: sec-0.3 dibuat pada commit rilis ini; domain publik dan firewall produksi belum diverifikasi
- Tanggal pengujian: 2026-12-25

## Bagian A

- Firewall dan segmentasi: Compose live PASS; hanya Nginx mempublikasikan 80/443.
- Pengujian port: Compose app 3000 dan DB 5432 tidak dipublikasikan; port host
  5432 terbuka oleh PostgreSQL Windows terpisah.
- TLS: live localhost HTTPS PASS; TLS 1.2/1.3 dinegosiasikan dengan sertifikat
  self-signed.
- Secrets: Gitleaks 36 commits, no leaks found.
- Klasifikasi data: tersedia.
- Backup recovery: backup dan restore isolated database PASS.
- Risiko before/after: tersedia dengan status verified/tested/partial/not tested.

## Bagian B

- Centralized logging: JSONL, UTC, redaction, request ID.
- Waktu: UTC via ISO-8601; NTP production not verified.
- Skenario deteksi: brute force, privilege violation, suspicious input.
- True/false positive: tersedia.
- Incident response: playbook tersedia.
- Simulasi: automated detection and isolated restore recorded.
- RTO/RPO: target 60 minutes/15 minutes; actual DB restore 3.08 seconds,
  end-to-end RTO/RPO production NOT TESTED.

## Hasil Pengujian

| Pengujian | Status |
|---|---|
| Vitest baseline | PASS |
| Detection test | PASS |
| ESLint | PASS |
| Prisma validate | PASS |
| Gitleaks 36 commits | PASS |
| Backup/restore test | PASS |
| Docker Compose live + 8 migrations | PASS |
| Nmap direct host baseline | PASS, shows host ports open |
| Local HTTP redirect / HTTPS | PASS, self-signed certificate |
| Public domain / trusted TLS / production firewall | NOT TESTED |
