# Audit Secrets dan Git History

Tanggal: 2026-12-25.

## Alat

- Gitleaks container `zricethezav/gitleaks:v8.21.2`.
- Cakupan: seluruh 36 commit yang tersedia pada saat pemindaian.
- Output: `docs/security/evidence/secrets/gitleaks.json`.
- Redaksi: 100%.

## Perintah

```bash
docker run --rm -v "${PWD}:/repo" zricethezav/gitleaks:v8.21.2 \
  git -v --redact --no-banner \
  --report-format=json \
  --report-path=/repo/docs/security/evidence/secrets/gitleaks.json /repo
```

## Hasil Aktual

```text
36 commits scanned.
scan completed.
no leaks found
```

Status: PASS untuk cakupan saat ini.

## Kontrol Repository

Aturan `.gitignore` melindungi `.env*`, private key, backup, log, dan file
sertifikat. File contoh `.env.example` dan `.env.compose.example` tetap aman
untuk di-commit.

Gitleaks tidak membuktikan bahwa secret produksi akan aman di masa depan;
rotasi harus dilakukan apabila secret nyata pernah digunakan atau dicurigai
bocor.
