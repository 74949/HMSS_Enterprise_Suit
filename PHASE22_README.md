# HMSS Enterprise Suite — Phase 22

Phase 22 retains all Phase 1–21 modules and concentrates on video-call reliability and operational readiness.

## Video-call upgrades

- The page checks API availability before enabling Join.
- Room joining uses a 10-second backend acknowledgement; it can no longer remain indefinitely at “Joining room”.
- The server validates that both signalling peers belong to the same room.
- Consultation rooms are restricted to two active participants.
- Participant join/leave and reconnect events are handled explicitly.
- Camera and microphone counts are visible on the page.
- Remote tracks without a browser-supplied MediaStream are supported.
- Laptop meetings use two equal professional participant tiles with undistorted 16:9 framing.
- Phone meetings use a draggable self-view tile contained within the video stage so call controls remain accessible.
- ICE candidates arriving early are queued.
- Same-Wi-Fi direct calls use STUN; cross-network calls remain TURN-ready.
- Development CORS recognizes private-IP `nip.io` HTTPS addresses.
- Health endpoints expose API, database and signalling status.

## Start and verify

Open Docker Desktop, then run these commands without copying the PowerShell prompt:

```powershell
docker start hmss_postgres
npm install
npm run install:all
npm run verify
npm run dev
```

Keep that window open. In a second PowerShell window:

```powershell
.\scripts\check-phase22.ps1
```

Both devices must open the same address, select the same room, grant camera/microphone permission, confirm consent and click Join:

```text
https://YOUR-LAPTOP-IP.nip.io:5173
```

## Database backup

```powershell
.\scripts\backup-database.ps1
```

## TURN for different networks

Same-Wi-Fi testing normally works without TURN. For calls across mobile data, restrictive Wi-Fi or the public internet, add to `frontend/.env`:

```env
VITE_TURN_URL=turn:YOUR_SERVER:3478
VITE_TURN_USERNAME=YOUR_USERNAME
VITE_TURN_CREDENTIAL=YOUR_PASSWORD
```

A public deployment still requires a properly secured TURN server, a public TLS domain, clinical governance, security testing and regulatory validation.
