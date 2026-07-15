# HMSS Enterprise Suite — Phase 10

This is the complete Phase 9 project upgraded to Phase 10.

## New Phase 10 features

- Animated `Hospital Management Software Solution` brand introduction.
- Professional public HMSS home page before login.
- Flow: animation → home page → secure login → dashboard.
- Dedicated Claims & TPA sidebar workspace.
- Payer organisation management.
- Pre-authorisation, cashless claim and reimbursement workflows.
- Claim review, information requests, approval, partial approval and rejection.
- Settlement amount and settlement-reference tracking.
- Claim status history and Phase 10 audit events.
- Insurance and TPA role-specific navigation.

## Existing Phase 9 data and secrets

Before replacing your current folder, keep a copy of:

- `backend/.env`
- `storage/psg-files`
- `storage/secure-files`
- `FILE_ENCRYPTION_KEY`
- your PostgreSQL database backup

The ZIP does not include a real `.env` or uploaded patient files.

## Upgrade your working folder

1. Stop the Phase 9 backend and frontend with `Ctrl + C`.
2. Back up the files and folders listed above.
3. Extract this ZIP.
4. Copy your existing `backend/.env` into the extracted Phase 10 `backend` folder.
5. Copy your existing storage folders into the extracted project.
6. Keep the same `FILE_ENCRYPTION_KEY`.

The Phase 10 database tables are created automatically when the backend starts because they are included in `database/schema.sql`.

## Install and run

```powershell
cd "C:\Users\hp\OneDrive\Desktop\randamized\HMSS_Enterprise_Suite"
npm install
npm run install:all
npm run build
npm run dev
```

Expected output:

```text
[API] HMSS Phase 10 API running at http://localhost:5000
[WEB] Local: http://localhost:5173/
```

## Accounts

Administrator:

```text
admin@hmss.local
Admin@123
```

Billing:

```text
billing@hmss.local
Billing@123
```

Insurance reviewer:

```text
insurance@hmss.local
Insurance@123
```

TPA reviewer:

```text
tpa@hmss.local
Tpa@123
```

## Test Phase 10

1. Open `http://localhost:5173`.
2. Confirm the HMSS brand animation appears.
3. Confirm the public home page appears.
4. Click **Secure login**.
5. Sign in as Admin or Billing.
6. Open **Claims & TPA**.
7. Create a pre-authorisation or claim.
8. Sign in as Insurance or TPA.
9. Review the claim and update its status.
10. Sign in as Insurance or Admin to record settlement after approval.

To replay the intro animation in the same tab, open the browser console and run:

```javascript
sessionStorage.removeItem('hmss_intro_seen');
location.reload();
```

## Important

This remains a research and operational prototype. Clinical, insurance and financial use requires formal validation, access-control testing, security assessment, insurer-specific rules and regulatory review.
