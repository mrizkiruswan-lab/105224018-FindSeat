# Aturan Deteksi

## Skenario 1: Brute Force Login

- Indikator: lima `AUTH_LOGIN_FAILED` dari IP yang sama dalam 60 detik.
- Alert: `AUTH_BRUTE_FORCE_SUSPECTED`.
- Test: 4 test Vitest pada detection suite.
- Hasil aktual: PASS untuk threshold.

## Skenario 2: Privilege Escalation

- Indikator: tiga `AUTHZ_PRIVILEGE_VIOLATION` dari actor/IP dalam 300 detik.
- Alert: `AUTHZ_PRIVILEGE_VIOLATION`.
- Hasil aktual: PASS untuk repeated violation.
- False positive normal: satu percobaan sah/akses ditolak tidak langsung
  menghasilkan alert.

## Skenario 3: Suspicious Input

- Indikator: quote, comment SQL, `UNION SELECT`, `DROP TABLE`, atau
  `<script>` pada data string.
- Alert: `WEB_SUSPICIOUS_INPUT`.
- Hasil aktual: payload sintetis terdeteksi; input normal tidak terdeteksi.

## Perintah

```bash
npm run security:detection
```

## Bukti

Test di `tests/security/detection.test.ts`.
