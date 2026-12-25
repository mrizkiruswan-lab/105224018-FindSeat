param([string]$DatabaseUrl = $env:TEST_DATABASE_URL)

if (-not $DatabaseUrl) {
  $DatabaseUrl = (Get-Content ".env.test" | Where-Object { $_ -match '^DATABASE_URL=' } |
    Select-Object -First 1) -replace '^DATABASE_URL=', ''
  $DatabaseUrl = $DatabaseUrl.Trim('"')
}
if (-not $DatabaseUrl) { throw "TEST_DATABASE_URL atau DATABASE_URL pada .env.test diperlukan." }

New-Item -ItemType Directory -Force -Path "backups" | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$file = "backups/findseat-test-$stamp.dump"
$uri = [Uri]$DatabaseUrl
$containerHost = $uri.Host -replace 'localhost|127\.0\.0\.1', 'host.docker.internal'
$userInfo = $uri.UserInfo
$port = $uri.Port
$databasePath = $uri.AbsolutePath
$containerUrl = "postgresql://${userInfo}@${containerHost}:${port}${databasePath}"
$passwordParts = $uri.UserInfo.Split(":")
$password = $passwordParts[1]
$started = Get-Date
$outputPath = (Resolve-Path "backups").Path
$outputName = "findseat-test-$stamp.dump"
docker run --rm --network host -v "${outputPath}:/backup" -e PGPASSWORD=$password postgres:18-alpine sh -c "pg_dump '$containerUrl' --format=custom --no-owner --no-acl --file=/backup/$outputName"
if ($LASTEXITCODE -ne 0) { throw "Backup PostgreSQL gagal." }

$finished = Get-Date
Write-Output "Backup selesai: $file"
Write-Output "Mulai=$($started.ToUniversalTime().ToString('o'))"
Write-Output "Selesai=$($finished.ToUniversalTime().ToString('o'))"
Write-Output "DurasiDetik=$([math]::Round(($finished-$started).TotalSeconds,2))"
