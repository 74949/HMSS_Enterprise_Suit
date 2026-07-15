# HMSS Enterprise Suite — Phase 20

Phase 20 retains Phase 1–19, fixes phone fingerprint/video failures through a local HTTPS workflow, and adds the healthcare-interoperability foundation.

## Phone and video fixes

- HTTPS-aware Vite development server.
- Same-origin proxy for `/api` and `/socket.io`.
- No hard-coded phone-to-port-5000 browser request.
- WebAuthn secure-context detection with a useful message.
- Camera/WebRTC capability detection before calling `getUserMedia`.
- Clear camera-permission errors instead of `Cannot read properties of undefined`.
- Queued ICE candidates to prevent WebRTC signaling race failures.
- Connection-state and TURN requirement messages.
- Improved responsive local/remote video layout.
- PowerShell certificate and firewall setup.

## Interoperability foundation

- FHIR R4-style `CapabilityStatement`.
- FHIR Patient search Bundle.
- FHIR DiagnosticReport search Bundle.
- HL7 v2 MSH/segment parser with event logging.
- DICOM-style PSG modality worklist.
- LIS/FHIR/HL7/DICOM connection registry.
- Admin connection configuration and test evidence.
- Interoperability event register.
- Dedicated **Interoperability** portal page.

These are foundation mappings, not conformance or certification claims.

## Install

Preserve `backend/.env`, `storage`, PostgreSQL and `FILE_ENCRYPTION_KEY`, then run:

```powershell
npm install
npm run install:all
npm run verify
```

## Configure HTTPS for laptop and phone

Open PowerShell **as Administrator** in the Phase 20 project folder:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\scripts\setup-lan-https.ps1 -IPv4Address 192.168.29.208
```

Use your current Wi-Fi IPv4 address if it changes. The script:

1. installs `mkcert` when needed;
2. creates a locally trusted certificate authority;
3. generates an HMSS certificate for localhost, the IP address and the `nip.io` LAN hostname;
4. updates `backend/.env` WebAuthn/CORS values;
5. creates the private-network firewall rule;
6. prints the correct HTTPS URL.

It will print an address similar to:

```text
https://192.168.29.208.nip.io:5173
```

## Trust the certificate on Android

Copy this generated file to the controlled test phone:

```text
certs\HMSS-rootCA.pem
```

On Android, the wording varies by manufacturer, but it is normally:

```text
Settings → Security → Encryption & credentials → Install a certificate → CA certificate
```

Select `HMSS-rootCA.pem`, confirm the warning, then completely close and reopen Chrome. Only install this development CA on controlled test devices. Remove it after testing.

Start HMSS:

```powershell
npm run dev
```

If your older `frontend/.env` contains `VITE_API_URL=http://localhost:5000`, remove that line. Phase 20 uses the secure same-origin proxy automatically.

Open the printed HTTPS `nip.io` address on both laptop and phone. Do not mix `localhost`, the raw HTTP IP and the HTTPS hostname during one call.

## WebAuthn and Google configuration

The setup script configures WebAuthn for the generated hostname. Add the same HTTPS origin to the Google OAuth Web Client’s authorised JavaScript origins and keep the same client ID in:

```text
backend/.env       GOOGLE_CLIENT_ID=...
frontend/.env      VITE_GOOGLE_CLIENT_ID=...
```

Restart after changing either file.

## Test a video call

1. Create a room as Admin or Doctor in **Secure Exchange → Video Rooms**.
2. Open the same HTTPS HMSS address on laptop and phone.
3. Log in with two different authorised accounts.
4. Open **Video Consultations** on both devices.
5. Select the same room and confirm consent.
6. Join on the first device, then the second.
7. Allow camera and microphone on both.

If the status becomes `failed` or `disconnected` across different networks, configure a TURN server in `frontend/.env`:

```text
VITE_TURN_URL=turn:your-turn-host:3478
VITE_TURN_USERNAME=...
VITE_TURN_CREDENTIAL=...
```

## Important

Installing a local CA is suitable only for controlled development devices. Production requires organisation-managed DNS, a properly issued TLS certificate, reverse proxy, hardened TURN service, secrets management, interoperability conformance testing and clinical/regulatory validation.
