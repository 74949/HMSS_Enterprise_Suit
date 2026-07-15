$ErrorActionPreference = "Stop"

$health = Invoke-RestMethod "http://localhost:5000/api/health/live"
if ($health.version -ne "24.1.0") {
  throw "Expected Phase 24.1 API but received $($health.version). Stop the older backend and restart npm run dev."
}

npm run verify
if ($LASTEXITCODE -ne 0) { throw "HMSS verification failed." }

Write-Host "HMSS Phase 24 passed." -ForegroundColor Green
Write-Host "Available: PSG Studies, PSG Analytics, HFT Clinical Review and Sleep Disorder Analytics."
