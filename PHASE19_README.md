# HMSS Enterprise Suite — Phase 19

Phase 19 retains Phase 1–18 and adds responsive multi-device operation and real-time clinical communication.

## Responsive interface

The portal now has tested CSS breakpoints for:

- large desktop displays;
- laptops;
- landscape and portrait tablets;
- standard phones;
- narrow phones down to 320 px.

The sidebar becomes a touch drawer, tables scroll without moving the entire page, forms collapse into one column, charts resize, video changes layout, buttons remain touch-sized, and cards avoid horizontal overflow. Vite listens on `0.0.0.0` so other devices on the same LAN can open the development portal.

## Communication features

- authenticated Socket.IO connection;
- online/offline presence foundation;
- WebRTC offer, answer and ICE signaling;
- secure video-room selection;
- consultation consent confirmation;
- local and remote video;
- microphone mute and camera disable controls;
- call join/leave audit events;
- STUN support and configurable TURN credentials.

## Install and verify

```powershell
npm install
npm run install:all
npm run verify
npm run dev
```

Expected:

```text
HMSS Phase 19 API running at http://localhost:5000
Local:   http://localhost:5173/
Network: http://YOUR_IP:5173/
```

## Open HMSS on another device

Both devices must be on the same trusted Wi-Fi/LAN. On the HMSS computer run:

```powershell
ipconfig
```

Find the Wi-Fi/Ethernet IPv4 address, for example `192.168.1.100`. On the phone/tablet open:

```text
http://192.168.1.100:5173
```

Add your real address to `backend/.env`:

```text
CLIENT_URL=http://localhost:5173,http://192.168.1.100:5173
```

The frontend automatically calls the API using the hostname through which it was opened. Allow private-network access when Windows Firewall asks. If necessary, create inbound firewall rules for TCP ports `5173` and `5000` only on the Private profile.

## Fingerprint, Google login, camera and HTTPS

Browsers allow WebAuthn/fingerprint and camera access on `localhost`, but an HTTP LAN IP may not count as a secure context. For full functionality on phones/tablets, deploy HMSS with HTTPS and use a hostname. Then update:

```text
WEBAUTHN_RP_ID=hmss.your-hospital.local
WEBAUTHN_ORIGIN=https://hmss.your-hospital.local
CLIENT_URL=https://hmss.your-hospital.local
```

Also add the HTTPS origin to the Google OAuth Web Client configuration. Do not publish the Vite development server directly to the internet.

## Video-call test

1. Admin or Doctor creates a room under **Secure Exchange → Video Rooms**.
2. Open **Video Consultations** on two authorised devices.
3. Select the same room.
4. Confirm consent on both devices.
5. Press **Join** on both devices.
6. Approve camera and microphone access.

STUN may be sufficient on the same LAN. Reliable calls across different networks require a TURN server and HTTPS.

## Production limitation

This is a research and controlled-pilot foundation. Production video consultations require consent governance, TURN hardening, call-quality monitoring, retention rules, incident response, penetration testing and clinical workflow validation.
