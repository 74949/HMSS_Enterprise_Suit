# HMSS Enterprise Suite — Phase 17

Phase 17 retains Phase 1–16 and adds federated identity, device-bound verification, fine-grained access control and JavaScript PSG analytics based on the supplied `HMSS_Clean` and `psg_pyqt6_dashboard_pro` references.

## Added

- Google account login for existing HMSS users.
- WebAuthn passkey verification using Windows Hello, fingerprint sensors, device PIN or platform authenticators.
- Mandatory passkey enrollment/verification for every role except `ADMIN`.
- No fingerprint image or biometric template is stored by HMSS.
- Admin page-permission matrix for roles.
- Per-user allow/deny overrides with role inheritance.
- Backend enforcement for protected page API families.
- Permission-change and access-denial audit events.
- Professional PSG analytics for Admin and Doctor:
  - study KPI cards;
  - sleep-stage hypnogram;
  - SpO₂ overnight trend;
  - sleep-stage distribution;
  - clinician stage editing demonstration;
  - existing EDF channels, waveform windows and annotations retained.

## Preserve before upgrading

- `backend/.env`
- `storage/`
- PostgreSQL backup
- the existing `FILE_ENCRYPTION_KEY`

## Install

```powershell
npm install
npm run install:all
npm run verify
npm run dev
```

Expected backend output:

```text
HMSS Phase 17 API running at http://localhost:5000
```

## Google login configuration

Create a Google OAuth 2.0 **Web application** client in Google Cloud Console. Add this JavaScript origin for local development:

```text
http://localhost:5173
```

Add the same client ID to `backend/.env`:

```text
GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
WEBAUTHN_RP_ID=localhost
WEBAUTHN_ORIGIN=http://localhost:5173
WEBAUTHN_RP_NAME=HMSS Enterprise Suite
```

Create `frontend/.env`:

```text
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=YOUR_CLIENT_ID.apps.googleusercontent.com
```

The Google email must already match an active HMSS user account. Google login does not automatically assign a healthcare role.

## Fingerprint/passkey test

1. Use a non-admin demonstration account.
2. Enter its email and password.
3. Select **Register this device** on first login.
4. Windows Hello or the device authenticator will open.
5. Complete fingerprint, face or PIN verification.
6. Log out and sign in again; HMSS will require the registered passkey.

WebAuthn works on `localhost` during development. For LAN or production deployment it requires HTTPS and the correct hostname in `WEBAUTHN_RP_ID` and `WEBAUTHN_ORIGIN`.

## Permission test

1. Sign in as Admin.
2. Open **Admin Console → Page Access**.
3. Select a role and deny a page.
4. Log in as that role and confirm the page is absent.
5. Direct API access will also return HTTP 403.
6. Use **Individual permissions** to override one specific user.

## Clinical limitation

The supplied Python reference used synthetic signals and rule-based sleep-stage demonstration logic. Phase 17 converts the dashboard concepts to JavaScript but does not claim clinical equivalence. Formal algorithm verification, reference-dataset testing, clinician validation and medical-device lifecycle controls remain mandatory before clinical use.
