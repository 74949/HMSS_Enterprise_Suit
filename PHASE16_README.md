# HMSS Enterprise Suite — Phase 16

Phase 16 keeps all Phase 1–15 workflows and adds a reliability foundation.

## Added

- Central environment parsing and production safety validation.
- Request IDs returned in the `x-request-id` response header.
- Structured JSON request and error logs.
- Liveness endpoint: `GET /api/health/live`.
- Database readiness endpoint: `GET /api/health/ready`.
- Runtime/version endpoint: `GET /api/health`.
- Safer production errors with duplicate and foreign-key handling.
- Graceful shutdown for `Ctrl+C`, Docker stop and process termination.
- Database migration-version register (`schema_migrations`).
- Automated environment configuration tests.
- `npm test`, `npm run check`, and root `npm run verify` commands.

## Upgrade

Keep your current `backend/.env`, PostgreSQL database, storage folders and `FILE_ENCRYPTION_KEY`. Extract Phase 16 into a new folder and copy those items into it.

```powershell
npm install
npm run install:all
npm run verify
npm run dev
```

Expected backend output:

```text
HMSS Phase 16 API running at http://localhost:5000
```

Check health in PowerShell:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/health/ready
```

This is still a prototype. Do not use real patient data until security, privacy, clinical, operational and regulatory validation is complete.
