# HMSS Enterprise Suite Phase 11

Phase 11 upgrades the working Phase 10 project with advanced insurer and TPA operations.

## New capabilities
- AES-256-GCM encrypted claim document upload and protected download
- Claim-specific document checklists and verification states
- Insurer/TPA medical query and clinical response workflow
- Consent and disclosure register
- SLA due dates and overdue dashboard metrics
- Approved amount, deduction amount and deduction reason management
- Claims reconciliation CSV export
- Role and payer-organisation access restrictions
- Phase 11 audit events

## Run
```powershell
npm install
npm run install:all
npm run build
npm run dev
```

Expected backend message:
`HMSS Phase 11 API running at http://localhost:5000`

Keep the existing `backend/.env`, storage directories and `FILE_ENCRYPTION_KEY`. The database schema is applied automatically during backend startup.

## Test
1. Login as billing/admin and create a claim.
2. Open Claims & TPA.
3. Upload a checklist document.
4. Login as insurer/TPA and raise a medical query.
5. Login as doctor/billing and respond.
6. Record consent, SLA and deductions.
7. Export reconciliation CSV.

This remains a prototype and requires security, clinical, financial and regulatory validation before production use.
