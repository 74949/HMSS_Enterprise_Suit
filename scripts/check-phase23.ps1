$ErrorActionPreference = "Stop"

Write-Host "Checking HMSS Phase 23 API..." -ForegroundColor Cyan
$health = Invoke-RestMethod "http://localhost:5000/api/health/live"
if ($health.version -ne "23.0.0") {
  throw "Expected Phase 23 API but received $($health.version). Stop older backend processes and restart npm run dev."
}

Write-Host "Checking frontend production build..." -ForegroundColor Cyan
npm run build --prefix frontend
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }

Write-Host "Checking backend tests..." -ForegroundColor Cyan
npm test --prefix backend
if ($LASTEXITCODE -ne 0) { throw "Backend tests failed." }

Write-Host "Phase 23 verification passed." -ForegroundColor Green
Write-Host "Open HFT Clinical Review from the HMSS three-line module menu."
