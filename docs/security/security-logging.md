# Security Logging Terpusat

## Implementasi

`lib/security/logging.ts` menghasilkan JSONL dengan:

- Timestamp ISO-8601 UTC.
- Level.
- Event name.
- Source.
- Actor ID.
- Redacted IP.
- Request/correlation ID.
- Detail tanpa password/cookie/token.

Event ditulis ke stdout dan `logs/security-events.jsonl`. Direktori log
diabaikan Git.

## Event Utama

- `AUTH_LOGIN_FAILED`
- `AUTH_LOGIN_SUCCEEDED`
- `AUTH_BRUTE_FORCE_SUSPECTED`
- `AUTHZ_PRIVILEGE_VIOLATION`
- `WEB_SUSPICIOUS_INPUT`
- `ACCESS_DENIED`

## Sinkronisasi Waktu

Aplikasi menggunakan `new Date().toISOString()`, yang menghasilkan UTC.
Database PostgreSQL dan Docker Compose tidak mempunyai bukti sinkronisasi NTP
yang dijalankan dalam tugas ini. Deployment produksi harus memakai jam OS/NTP
yang sama untuk aplikasi, reverse proxy, dan database.
