$ErrorActionPreference = "Stop"
$ProjectRoot = Resolve-Path (Join-Path $PSScriptRoot "..\..")
$BackupDir = Join-Path $ProjectRoot "backups"
New-Item -ItemType Directory -Force -Path $BackupDir | Out-Null
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$FileName = "hmss_database_$Timestamp.dump"
$ContainerPath = "/tmp/$FileName"
$LocalPath = Join-Path $BackupDir $FileName
Write-Host "Creating PostgreSQL backup..." -ForegroundColor Cyan
docker exec hmss_postgres sh -c "PGPASSWORD=hmss_dev_password pg_dump -U hmss_user -d hmss_database -Fc -f '$ContainerPath'"
if ($LASTEXITCODE -ne 0) { throw "pg_dump failed" }
docker cp "hmss_postgres`:$ContainerPath" $LocalPath
docker exec hmss_postgres rm -f $ContainerPath | Out-Null
$Hash = (Get-FileHash $LocalPath -Algorithm SHA256).Hash
$Size = (Get-Item $LocalPath).Length
"$Hash  $FileName" | Set-Content "$LocalPath.sha256"
Write-Host "Backup complete: $LocalPath" -ForegroundColor Green
Write-Host "Size: $Size bytes"
Write-Host "SHA-256: $Hash"
