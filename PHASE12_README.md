# HMSS Enterprise Suite Phase 12

## Added
- Insurer settlement statement CSV import
- Automated claim matching and variance detection
- Reconciliation command centre
- FHIR R4-style Claim and ClaimResponse bundle export
- SLA alert generation and in-app notifications
- Turnaround-time, settlement and deduction analytics
- Organisation-restricted statement visibility
- Phase 12 audit events

## Statement CSV columns
Required: `claim_number`, `amount`
Optional: `settlement_reference`, `status`

Example:
```csv
claim_number,settlement_reference,amount,status
CLM-2026-ABC12345,UTR001,25000,Paid
```

## Run
```powershell
npm install
npm run install:all
npm run build
npm run dev
```
Expected backend message: `HMSS Phase 12 API running at http://localhost:5000`

This remains a prototype and requires formal security, privacy, financial and clinical validation before production use.
