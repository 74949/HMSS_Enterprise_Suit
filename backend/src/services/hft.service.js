import crypto from 'crypto';

export const HFT_RULE_VERSION = 'HFT-RULE-1.1.0';
export const HFT_RULES = Object.freeze({
  allowedStages: ['N1', 'N2'],
  minimumBurstCount: 4,
  minimumFrequencyHz: 0.3,
  maximumFrequencyHz: 4.0,
  usualMinimumDurationMs: 250,
  usualMaximumDurationMs: 1000,
});

const round = (value, digits = 3) => Number(Number(value).toFixed(digits));

export function validateHftInput(input) {
  const problems = [];
  if (!input || typeof input !== 'object') return ['A JSON request body is required.'];
  if (!String(input.studyId || '').trim()) problems.push('Study reference is required.');
  if (!String(input.patientId || '').trim()) problems.push('Patient reference is required.');
  if (!String(input.channel || '').trim()) problems.push('Foot EMG channel is required.');
  if (!['W', 'N1', 'N2', 'N3', 'REM', 'UNKNOWN'].includes(input.sleepStage)) problems.push('Sleep stage is invalid.');
  if (!['acceptable', 'poor', 'unusable'].includes(input.signalQuality)) problems.push('Signal quality is invalid.');
  if (!String(input.scoringManualVersion || '').trim()) problems.push('Controlled scoring-manual version is required.');
  if (!Array.isArray(input.bursts) || input.bursts.length < 1 || input.bursts.length > 500) problems.push('Provide between 1 and 500 bursts.');
  for (const [index, burst] of (input.bursts || []).entries()) {
    const start = Number(burst.startTimeSeconds), end = Number(burst.endTimeSeconds);
    if (!Number.isFinite(start) || start < 0 || !Number.isFinite(end) || end <= start) problems.push(`Burst ${index + 1} requires a valid start and later end time.`);
  }
  if (input.frequencyHz !== undefined && (!Number.isFinite(Number(input.frequencyHz)) || Number(input.frequencyHz) < 0)) problems.push('Frequency override must be zero or greater.');
  return problems;
}

export function calculateFrequencyHz(bursts) {
  if (bursts.length < 2) return 0;
  const sorted = [...bursts].sort((a, b) => Number(a.startTimeSeconds) - Number(b.startTimeSeconds));
  const elapsed = Number(sorted.at(-1).startTimeSeconds) - Number(sorted[0].startTimeSeconds);
  return elapsed > 0 ? round((sorted.length - 1) / elapsed) : 0;
}

export function evaluateHftSeries(input) {
  const bursts = [...input.bursts].map(x => ({startTimeSeconds:Number(x.startTimeSeconds),endTimeSeconds:Number(x.endTimeSeconds)})).sort((a,b)=>a.startTimeSeconds-b.startTimeSeconds);
  const frequencyHz = input.frequencyHz === undefined ? calculateFrequencyHz(bursts) : Number(input.frequencyHz);
  const durationsMs = bursts.map(b => round((b.endTimeSeconds - b.startTimeSeconds) * 1000, 1));
  const explanation = {
    stageRule: HFT_RULES.allowedStages.includes(input.sleepStage),
    minimumBurstCountRule: bursts.length >= HFT_RULES.minimumBurstCount,
    minimumFrequencyRule: frequencyHz >= HFT_RULES.minimumFrequencyHz,
    maximumFrequencyRule: frequencyHz <= HFT_RULES.maximumFrequencyHz,
    signalQualityRule: input.signalQuality === 'acceptable',
    usualDurationRangeObservation: durationsMs.every(d => d >= HFT_RULES.usualMinimumDurationMs && d <= HFT_RULES.usualMaximumDurationMs),
  };
  const qualified = explanation.stageRule && explanation.minimumBurstCountRule && explanation.minimumFrequencyRule && explanation.maximumFrequencyRule && explanation.signalQualityRule;
  return {
    id: crypto.randomUUID(), studyId:String(input.studyId).trim(), patientId:String(input.patientId).trim(), channel:String(input.channel).trim(),
    startTimeSeconds:bursts[0]?.startTimeSeconds ?? null, endTimeSeconds:bursts.at(-1)?.endTimeSeconds ?? null,
    sleepStage:input.sleepStage, burstCount:bursts.length, burstFrequencyHz:round(frequencyHz), burstDurationsMs:durationsMs,
    bursts, signalQuality:input.signalQuality, ruleVersion:HFT_RULE_VERSION, scoringManualVersion:String(input.scoringManualVersion).trim(),
    candidateStatus:qualified ? 'machine-proposed' : 'not-qualified', explanation, reviewStatus:'pending',
    limitations:[
      'Assistive output only; a qualified clinician must review every candidate.',
      'The 250-1000 ms duration range is displayed as an observation and is not an automatic exclusion rule.',
      'HFT may be benign; this result does not establish diagnosis or clinical significance.',
    ],
  };
}
