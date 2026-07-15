# HMSS Enterprise Suite — Phase 21

Phase 21 retains every Phase 1–20 module and repairs cross-device video consultation negotiation.

## Video consultation fixes

- Uses the Vite same-origin Socket.IO proxy so the phone never attempts to contact its own `localhost`.
- Starts signalling only after the camera and microphone stream is available.
- Queues ICE candidates that arrive before the remote session description.
- Supports browsers that deliver remote tracks without `event.streams[0]`.
- Requests both remote audio and video and explicitly starts mobile video playback.
- Adds reconnect, permission, missing-device, busy-camera and TURN diagnostics.
- Prevents duplicate Join clicks and locks the room while a call is active.
- Uses two public STUN endpoints and supports a comma-separated TURN URL list.

## Required test procedure

1. Start HMSS with `npm run dev`.
2. Open **the same URL** on both devices: `https://YOUR-IP.nip.io:5173`.
3. Sign in with a different account on each device.
4. Open **Video Consultations** on both devices.
5. Select the same room, enable consent and press **Join** on the first device.
6. Press **Join** on the second device.
7. Allow camera and microphone access on both devices.

Do not use `localhost` on one device and `nip.io` on the other. If the devices are on different Wi-Fi/mobile networks, configure a TURN server in `frontend/.env`:

```env
VITE_TURN_URL=turn:YOUR_SERVER:3478
VITE_TURN_USERNAME=YOUR_USERNAME
VITE_TURN_CREDENTIAL=YOUR_PASSWORD
```

For local same-Wi-Fi testing, TURN normally is not required. Never commit real TURN credentials or certificate private keys.

## Verification

```powershell
npm run install:all
npm run verify
npm run dev
```

The backend should print `HMSS Phase 21 API running at http://localhost:5000`.
