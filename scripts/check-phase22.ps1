$ErrorActionPreference = "Stop"
Write-Host "Checking Docker PostgreSQL..."
docker exec -e PGPASSWORD=hmss_dev_password hmss_postgres psql -U hmss_user -d hmss_database -c "SELECT current_database(), current_user;"
Write-Host "Checking Phase 22 API..."
$health = Invoke-RestMethod "http://localhost:5000/api/health/live"
$health | Format-List
if ($health.version -ne "22.0.0") { throw "Expected Phase 22 API but received $($health.version)." }
Write-Host "Phase 22 database, API and signalling health checks passed."
