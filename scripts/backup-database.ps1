param([string]$OutputDirectory = ".\backups")
$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force -Path $OutputDirectory | Out-Null
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$output = Join-Path $OutputDirectory "hmss-$stamp.sql"
docker exec -e PGPASSWORD=hmss_dev_password hmss_postgres pg_dump -U hmss_user -d hmss_database --clean --if-exists | Set-Content -Path $output -Encoding utf8
Write-Host "HMSS database backup created: $output"
