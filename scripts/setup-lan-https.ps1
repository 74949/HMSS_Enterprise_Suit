param([string]$IPv4Address = "")
$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$CertDir = Join-Path $ProjectRoot "certs"
New-Item -ItemType Directory -Force -Path $CertDir | Out-Null

if (-not (Get-Command mkcert -ErrorAction SilentlyContinue)) {
  Write-Host "Installing mkcert with Windows Package Manager..." -ForegroundColor Cyan
  winget install --id FiloSottile.mkcert --accept-package-agreements --accept-source-agreements
  $env:Path = [Environment]::GetEnvironmentVariable("Path","Machine") + ";" + [Environment]::GetEnvironmentVariable("Path","User")
}
if (-not (Get-Command mkcert -ErrorAction SilentlyContinue)) { throw "mkcert was installed but is not available yet. Close PowerShell, reopen it as Administrator, and run this script again." }

if (-not $IPv4Address) {
  $IPv4Address = Get-NetIPAddress -AddressFamily IPv4 -InterfaceAlias "Wi-Fi" -ErrorAction SilentlyContinue | Where-Object {$_.IPAddress -notlike "169.254*"} | Select-Object -ExpandProperty IPAddress -First 1
}
if (-not $IPv4Address) { throw "Wi-Fi IPv4 address was not detected. Run: .\scripts\setup-lan-https.ps1 -IPv4Address 192.168.x.x" }
$LanHost = "$IPv4Address.nip.io"

Write-Host "Installing the local HMSS certificate authority on this computer..." -ForegroundColor Cyan
mkcert -install
Push-Location $CertDir
mkcert -key-file "hmss-key.pem" -cert-file "hmss-cert.pem" "localhost" "127.0.0.1" $IPv4Address $LanHost
$CARoot = mkcert -CAROOT
Copy-Item (Join-Path $CARoot "rootCA.pem") (Join-Path $CertDir "HMSS-rootCA.pem") -Force
Pop-Location

function Set-EnvValue([string]$Path,[string]$Name,[string]$Value) {
  if (-not (Test-Path $Path)) { New-Item -ItemType File -Path $Path -Force | Out-Null }
  $lines = @(Get-Content $Path -ErrorAction SilentlyContinue)
  if ($lines -match "^$Name=") { $lines = $lines -replace "^$Name=.*$", "$Name=$Value" } else { $lines += "$Name=$Value" }
  $lines | Set-Content $Path -Encoding ascii
}
$BackendEnv = Join-Path $ProjectRoot "backend\.env"
Set-EnvValue $BackendEnv "CLIENT_URL" "https://localhost:5173,https://${LanHost}:5173"
Set-EnvValue $BackendEnv "WEBAUTHN_RP_ID" $LanHost
Set-EnvValue $BackendEnv "WEBAUTHN_ORIGIN" "https://${LanHost}:5173"

New-NetFirewallRule -DisplayName "HMSS HTTPS Frontend 5173" -Direction Inbound -Protocol TCP -LocalPort 5173 -Action Allow -Profile Private -ErrorAction SilentlyContinue | Out-Null
Write-Host "`nHTTPS setup complete." -ForegroundColor Green
Write-Host "Laptop: https://localhost:5173"
Write-Host "Phone/tablet: https://${LanHost}:5173"
Write-Host "Install certs\HMSS-rootCA.pem as a trusted CA certificate on the phone/tablet before opening HMSS." -ForegroundColor Yellow
Write-Host "Restart HMSS with: npm run dev"
