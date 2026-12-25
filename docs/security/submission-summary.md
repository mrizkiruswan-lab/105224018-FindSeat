# Tugas 3 — Keamanan Jaringan dan Data serta Deteksi dan Respons Insiden

## Informasi Repository

- Nama proyek: FindSeat
- Repository: https://github.com/mrizkiruswan-lab/105224018-FindSeat
- Tag: sec-0.3
- Commit hash implementation: bbe334e
- Status tag: sec-0.3 BELUM DIBUAT; live Docker/TLS tidak terverifikasi
- Tanggal pengujian: 2026-12-25

## Bagian A

- Firewall dan segmentasi: Compose design tersedia dan valid, live verification PARTIAL.
- Pengujian port: direct host 3000/5432 open; Compose post-deployment NOT TESTED.
- TLS: TLS 1.2/1.3 configuration tersedia; live test PARTIAL.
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
| Docker Compose live | PARTIAL/NOT TESTED |
| Nmap direct host baseline | PASS, shows open ports |
| Live TLS | NOT TESTED |
