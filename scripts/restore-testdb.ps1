param(
  [Parameter(Mandatory=$true)][string]$BackupFile,
  [string]$AdminUrl = $env:TEST_DATABASE_URL
)

if (-not $AdminUrl) {
  $AdminUrl = (Get-Content ".env.test" | Where-Object { $_ -match '^DATABASE_URL=' } |
    Select-Object -First 1) -replace '^DATABASE_URL=', ''
  $AdminUrl = $AdminUrl.Trim('"')
}
if (-not (Test-Path $BackupFile)) { throw "File backup tidak ditemukan." }

$uri = [Uri]$AdminUrl
$hostName = $uri.Host
$port = $uri.Port
$userInfo = $uri.UserInfo.Split(":")
$user = $userInfo[0]
$password = $userInfo[1]
$containerHost = $hostName -replace 'localhost|127\.0\.0\.1', 'host.docker.internal'
$restoreDb = "produk_restore_$([DateTime]::UtcNow.ToString('yyyyMMddHHmmss'))"

$started = Get-Date
docker run --rm --network host -e PGPASSWORD=$password postgres:18-alpine sh -c "psql 'postgresql://${user}@${containerHost}:${port}/postgres' -c 'CREATE DATABASE ${restoreDb};'"
if ($LASTEXITCODE -ne 0) { throw "Pembuatan database restore gagal." }

$backupPath = (Resolve-Path $BackupFile).Path
docker run --rm --network host -v "${backupPath}:/backup.dump" -e PGPASSWORD=$password postgres:18-alpine sh -c "pg_restore --clean --if-exists --no-owner --no-acl --dbname='postgresql://${user}@${containerHost}:${port}/${restoreDb}' /backup.dump"
if ($LASTEXITCODE -ne 0) { throw "Restore PostgreSQL gagal." }

$finished = Get-Date
Write-Output "Database restore: $restoreDb"
Write-Output "Mulai=$($started.ToUniversalTime().ToString('o'))"
Write-Output "Selesai=$($finished.ToUniversalTime().ToString('o'))"
Write-Output "DurasiDetik=$([math]::Round(($finished-$started).TotalSeconds,2))"
