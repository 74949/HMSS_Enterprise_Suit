# HMSS Phase 23 - HFT Clinical Review

Phase 23 integrates the Hypnagogic Foot Tremor (HFT) reference module into the HMSS Enterprise Suite as a persistent, role-controlled clinical decision-support workflow.

## Included

- Professional responsive HFT workspace inside the existing HMSS navigation.
- Configurable study, patient, foot-EMG channel, sleep stage, signal quality and burst timing input.
- Transparent candidate rules for N1/N2, minimum four bursts, 0.3-4.0 Hz and acceptable signal quality.
- 250-1000 ms duration display as a non-exclusion observation.
- PostgreSQL persistence for candidates, evidence, explanations and clinician decisions.
- Admin/Doctor review with mandatory reason and standard HMSS audit logging.
- Admin role-level and person-level page permission support through **Access Control**.
- Lab users can evaluate and inspect; Admin/Doctor can accept or reject.
- Automated rule-engine tests and API input validation.

## Run on Windows PowerShell

From the `HMSS_Enterprise_Suite` folder:

```powershell
docker start hmss_postgres
npm run install:all
npm run verify
npm run dev
```

Open `http://localhost:5173`, sign in as Admin, Doctor or Lab, open the three-line menu, and select **HFT Clinical Review**.

The backend automatically creates the `hft_events` table and registers the new page permission when it starts successfully against PostgreSQL.

## Clinical safety

This feature is assistive output only. It does not diagnose a disorder. Before clinical use, the organisation must approve the exact rule interpretation against its licensed scoring manual, clinical protocol, software risk-management file and validation evidence.
