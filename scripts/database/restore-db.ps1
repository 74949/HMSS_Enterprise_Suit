param([Parameter(Mandatory=$true)][string]$BackupFile)
$ErrorActionPreference = "Stop"
$Resolved = Resolve-Path $BackupFile
$Name = Split-Path $Resolved -Leaf
$ExpectedFile = "$Resolved.sha256"
if (Test-Path $ExpectedFile) {
  $Expected = (Get-Content $ExpectedFile).Split(' ')[0].Trim()
  $Actual = (Get-FileHash $Resolved -Algorithm SHA256).Hash
  if ($Expected -ne $Actual) { throw "Backup checksum verification failed." }
}
$Confirm = Read-Host "This will replace HMSS database objects. Type RESTORE to continue"
if ($Confirm -ne "RESTORE") { Write-Host "Restore cancelled."; exit 0 }
$ContainerPath = "/tmp/$Name"
docker cp $Resolved "hmss_postgres`:$ContainerPath"
docker exec hmss_postgres sh -c "PGPASSWORD=hmss_dev_password pg_restore -U hmss_user -d hmss_database --clean --if-exists '$ContainerPath'"
if ($LASTEXITCODE -ne 0) { throw "pg_restore failed" }
docker exec hmss_postgres rm -f $ContainerPath | Out-Null
Write-Host "Restore completed successfully." -ForegroundColor Green
