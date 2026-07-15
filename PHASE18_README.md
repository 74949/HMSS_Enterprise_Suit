# HMSS Enterprise Suite — Phase 18

## Phase 18.1 interface update

- Professional PSG Analytics is now a separate full navigation page instead of being embedded inside PSG Studies.
- Access Control is now a separate Admin page for role permissions and individual-person overrides.
- An always-visible three-line **All modules** button opens the complete module menu.
- The sidebar scrolls when the module list is taller than the screen.
- Google sign-in is always visible. When OAuth credentials are missing, HMSS shows the required configuration instead of hiding the option.

Phase 18 consolidates the useful capabilities from all seven projects in the supplied **HMSS Enterprise Source** ZIP into the JavaScript-only HMSS Enterprise Suite.

## New Phase 18 module: Secure Exchange

- AES-256-GCM encrypted `.hmss` transfer packages.
- Multi-file ZIP packaging with a machine-readable integrity manifest.
- SHA-256 verification before packaging and before extraction.
- Online recipient delivery or encrypted offline-drive export.
- Receiver-side verification and extraction to a standard ZIP.
- Sender, recipient, status and package audit records.
- Tamper-evident chained integrity hashes.
- Device registration and Admin trust status.
- Security-event and threat-monitoring workspace.
- Secure consultation room codes and browser camera/microphone preview.
- Twelve-step secure transfer workflow converted from the PyQt dashboard.

## Source integration matrix

| Supplied project | Phase 18 handling |
| --- | --- |
| `HMSS_Clean` | Page permissions, role dashboards, masked identity concepts and Admin controls are implemented through PostgreSQL-backed permissions and backend enforcement. |
| `psg_pyqt6_dashboard_pro` | Converted to React/JavaScript PSG KPI cards, EDF channel viewer, waveform graph, hypnogram, SpO₂ trend, sleep-stage distribution and clinician annotations. |
| `psg_pyqt_gui` | Its duplicate EDF loading, signal classification and rule-based stage concepts are represented by the Phase 9/17 JavaScript PSG services and dashboard. |
| `hmss_pyqt_dashboard` | Secure export workflow, device state, masking/encryption stages, online/offline transfer and monitoring are implemented in Secure Exchange. |
| `hmss_transfer_dashboard` | `.hmss` packaging, sender/receiver workflow, upload/download, integrity verification and extraction are implemented in Node/React. |
| `hmss_transfrer_server` | The unauthenticated Flask upload server is replaced by authenticated, permission-controlled Express endpoints. |
| `hmss-secure-mvp-updated` | Admin/Doctor features, encrypted files, messages, audit logs, integrity hashes and video-room signaling concepts are integrated into the unified portal. |

## Deliberately not copied

- Python runtime and `.py` files, because HMSS is JavaScript-only.
- `node_modules`, Git history, caches and compiled files.
- `.env` files, passwords, tokens and private configuration.
- Previously transferred `.hmss` patient packages.
- Supabase-specific prototype code; PostgreSQL remains the authoritative database.
- The Solidity mock contract. Phase 18 uses an auditable local SHA-256 hash chain without claiming blockchain immutability.
- Fake “infrared” video conversion. The reference only displayed this as text and did not implement a validated privacy algorithm.

## Upgrade

Keep your existing `backend/.env`, `storage` folder, PostgreSQL backup and `FILE_ENCRYPTION_KEY`.

```powershell
npm install
npm run install:all
npm run verify
npm run dev
```

Expected backend output:

```text
HMSS Phase 18 API running at http://localhost:5000
```

## Test Secure Exchange

1. Sign in as Doctor and complete passkey verification.
2. Upload one or more files in **Secure Files**.
3. Open **Secure Exchange → Packages**.
4. Select files, a recipient and Online or Offline mode.
5. Create the encrypted package.
6. Download `.hmss` for offline transfer, or log in as the recipient.
7. Select **Verify and extract** to download the verified ZIP.
8. As Admin, open **Devices & Security** and inspect integrity-chain status.
9. Open **Video Rooms**, create a room and test camera/microphone permission.

## Important limitations

This is a consolidated research prototype—not a clinically validated, production-certified medical system. Video rooms currently match the supplied MVP’s signaling/preview scope; full remote WebRTC calls require a deployed signaling server, TURN server, HTTPS, consent controls and network testing. Video de-identification, diagnostic PSG algorithms and medical-device claims require separate specifications and formal validation.
