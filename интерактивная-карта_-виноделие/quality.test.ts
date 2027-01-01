import test from 'node:test';
import assert from 'node:assert/strict';
import type { AppState } from './types.ts';
import { evaluateQuality } from './quality.ts';
import { getAcidityProfile, getFermentationRate, getPotentialAlcohol, getTemperatureProfile } from './simulation.ts';

const goodState = (mode: 'STILL' | 'SPARKLING' = 'STILL'): AppState => ({
  currentStep: 'RESULTS', wineMode: mode, grapeSugar: 22, grapeAcidity: 7, grapeHealth: 90,
  isWashed: true, isWashing: false, isCrushed: true, crushGranularity: 45, isYeastAdded: true,
  isFermenting: true, fermentationTemp: 22, fermentationProgress: 100, fermentationStatus: 'done',
  isPressed: true, isPressing: false, isFiltered: true, isCleaning: false, agingWeeks: 2,
  riddlingProgress: 100, isFrozen: true, isDisgorged: true, isTirageBottled: true,
  isBottled: true, isHermetic: true, qualityLogs: [], finalScore: 100,
} as unknown as AppState);

test('potential alcohol uses the documented educational approximation', () => {
  assert.ok(Math.abs(getPotentialAlcohol(22) - 12.1) < 1e-9);
});

test('acidity profile classifies values around the balanced range', () => {
  assert.equal(getAcidityProfile(5).status, 'low');
  assert.equal(getAcidityProfile(7).status, 'balanced');
  assert.equal(getAcidityProfile(9).status, 'high');
});

test('temperature profile and fermentation rate agree at key boundaries', () => {
  assert.equal(getTemperatureProfile(17).status, 'cold');
  assert.equal(getTemperatureProfile(20).status, 'optimal');
  assert.equal(getTemperatureProfile(26).status, 'warm');
  assert.equal(getTemperatureProfile(29).status, 'hot');
  assert.ok(getFermentationRate(20, 22) > getFermentationRate(26, 22));
  assert.ok(getFermentationRate(26, 22) > getFermentationRate(29, 22));
});

test('a fully compliant still-wine batch receives 100 points', () => {
  const result = evaluateQuality(goodState());
  assert.equal(result.finalScore, 100);
  assert.deepEqual(result.qualityLogs, []);
});

test('short still-wine aging produces the expected single penalty', () => {
  const result = evaluateQuality({ ...goodState(), agingWeeks: 1 });
  assert.equal(result.finalScore, 95);
  assert.equal(result.qualityLogs.length, 1);
});

test('sparkling-wine audit penalizes each missing bottle-process stage', () => {
  const result = evaluateQuality({ ...goodState('SPARKLING'), isTirageBottled: false, riddlingProgress: 0, isFrozen: false, isDisgorged: false });
  assert.equal(result.finalScore, 30);
  assert.equal(result.qualityLogs.length, 4);
});

test('an unsealed bottle incurs an oxidation-risk penalty', () => {
  const result = evaluateQuality({ ...goodState(), isHermetic: false });
  assert.equal(result.finalScore, 70);
  assert.match(result.qualityLogs[0], /Негерметичная укупорка/);
});
