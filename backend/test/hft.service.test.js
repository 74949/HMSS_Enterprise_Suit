import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateHftSeries, validateHftInput } from '../src/services/hft.service.js';

const burst=(start,duration=.4)=>({startTimeSeconds:start,endTimeSeconds:start+duration});
const base={studyId:'S-1',patientId:'P-1',channel:'R_FOOT_EMG',sleepStage:'N1',signalQuality:'acceptable',scoringManualVersion:'controlled',bursts:[burst(0),burst(1),burst(2),burst(3)]};

test('qualifies four acceptable N1 bursts',()=>assert.equal(evaluateHftSeries(base).candidateStatus,'machine-proposed'));
test('does not qualify fewer than four bursts',()=>assert.equal(evaluateHftSeries({...base,bursts:base.bursts.slice(0,3)}).candidateStatus,'not-qualified'));
test('does not qualify REM',()=>assert.equal(evaluateHftSeries({...base,sleepStage:'REM'}).candidateStatus,'not-qualified'));
test('includes frequency boundaries',()=>{assert.equal(evaluateHftSeries({...base,frequencyHz:.3}).candidateStatus,'machine-proposed');assert.equal(evaluateHftSeries({...base,frequencyHz:4}).candidateStatus,'machine-proposed')});
test('validates malformed burst timing',()=>assert.ok(validateHftInput({...base,bursts:[burst(3,-1)]}).length));
