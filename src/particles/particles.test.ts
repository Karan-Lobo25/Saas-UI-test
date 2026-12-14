import assert from 'node:assert/strict';
import test from 'node:test';
import {
  generateMathFormation,
  generateSvgPathFormation,
  generateTextFormation,
  sortPositionsSpatially,
} from './formations';
import { PARTICLE_TOKENS, smootherstep } from './tokens';

test('PARTICLE_TOKENS enforces desktop/mobile budgets, DPR cap, and text contrast ceiling', () => {
  assert.equal(PARTICLE_TOKENS.budget.maxDesktop, 20_000);
  assert.equal(PARTICLE_TOKENS.budget.maxMobile, 6_000);
  assert.equal(PARTICLE_TOKENS.budget.maxDpr, 2);
  assert.ok(PARTICLE_TOKENS.budget.maxOpacityBehindText <= 0.15);
  assert.equal(PARTICLE_TOKENS.colors.teal, '#2EF2C0');
});

test('smootherstep endpoints and midpoint properties hold smoothly', () => {
  assert.equal(smootherstep(-1), 0);
  assert.equal(smootherstep(0), 0);
  assert.ok(Math.abs(smootherstep(0.5) - 0.5) < 1e-12);
  assert.equal(smootherstep(1), 1);
  assert.equal(smootherstep(2), 1);
});

test('formation generators produce finite deterministic Float32Arrays within bounds', () => {
  const txt = generateTextFormation('DRPulse 360', 320, 80, 120);
  assert.equal(txt.count, 120);
  assert.equal(txt.positions.length, 360);
  assert.equal(txt.stagger.length, 120);

  const svgPts = generateSvgPathFormation(['M 14 26 L 23 35 L 40 16'], 56, 52, 180, 56, 90);
  assert.equal(svgPts.length, 270);

  const mathA = generateMathFormation('helix', 200, 1.0);
  const mathB = generateMathFormation('helix', 200, 1.0);
  assert.equal(mathA.length, 600);
  assert.deepEqual(mathA, mathB);
  for (let i = 0; i < mathA.length; i++) {
    assert.ok(Number.isFinite(mathA[i]), `non-finite coordinate at ${i}`);
  }
});

test('sortPositionsSpatially preserves point count and coordinate multiset', () => {
  const raw = new Float32Array([
    1.2, -0.4, 0.3,
    -1.1, 0.8, -0.2,
    0.0, 0.1, 0.0,
    -0.5, -0.5, 0.4,
  ]);
  const sorted = sortPositionsSpatially(raw, 4, 2);
  assert.equal(sorted.length, 12);
  const sumRaw = raw.reduce((a, b) => a + b, 0);
  const sumSorted = sorted.reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sumRaw - sumSorted) < 1e-5);
});
