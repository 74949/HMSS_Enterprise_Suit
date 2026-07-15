# HMSS local HTTPS certificates

Run `scripts/setup-lan-https.ps1` in Administrator PowerShell. Generated private keys and certificates are ignored by Git and must not be committed or shared publicly.

Install `HMSS-rootCA.pem` on each controlled test phone/tablet as a trusted CA certificate. Remove it when the testing environment is retired.
