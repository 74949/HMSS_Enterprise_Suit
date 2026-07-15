# HMSS Phase 24 - Sleep Analytics Workspaces

Phase 24 keeps the sleep-lab workflow in four clear, separately permissioned HMSS pages:

1. **PSG Studies** - upload, patient linkage, study workflow, EDF channel viewer and source integrity.
2. **PSG Analytics** - sleep-stage hypnogram, oxygen trend, stage distribution and key PSG metrics.
3. **HFT Clinical Review** - transparent N1/N2 foot-EMG HFT candidate rules and clinician review.
4. **Sleep Disorder Analytics** - graphical screening indicators and data-readiness checks for respiratory, movement and sleep-architecture conditions.

The new Sleep Disorder Analytics page covers obstructive sleep apnoea, nocturnal hypoxaemia, sleep-continuity/insomnia patterns, central sleep apnoea, PLMS, REM sleep behaviour indicators, sleep bruxism, arousal burden and narcolepsy-related workflow requirements.

## Important interpretation boundary

The page deliberately shows **Needs data** when a condition cannot be inferred from summary AHI/ODI/SpO2 values. Central apnoea requires effort-channel classification; PLMS requires bilateral leg EMG and timing rules; RBD requires REM without atonia plus clinical/video evidence; narcolepsy requires a controlled MSLT pathway. No card is a diagnosis.

## Access

Admin, Doctor and Laboratory roles receive the page by default. Admin can change role and individual access from **Access Control**.

## Run

```powershell
npm run install:all
npm run verify
npm run dev
```

Open the HMSS three-line menu and select any of the four sleep-lab pages.
