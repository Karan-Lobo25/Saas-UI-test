import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DIVE_PHYSICS,
  clamp01,
  easeInCubic,
  easeInOutQuart,
  easeOutExpo,
  remap,
  stepDiveSpring,
} from './useDiveSpring.ts';

test('easing and remap helpers stay strictly bounded in [0, 1]', () => {
  assert.equal(clamp01(-0.5), 0);
  assert.equal(clamp01(1.8), 1);
  assert.equal(remap(0.1, 0.35, 1.0), 0);
  assert.ok(Math.abs(remap(0.675, 0.35, 1.0) - 0.5) < 1e-12);
  assert.equal(remap(1.2, 0.35, 1.0), 1);

  assert.equal(easeOutExpo(0), 0);
  assert.equal(easeOutExpo(1), 1);
  assert.equal(easeInCubic(0), 0);
  assert.equal(easeInCubic(1), 1);
  assert.equal(easeInOutQuart(0), 0);
  assert.equal(easeInOutQuart(1), 1);
});

test('critically damped spring approaches 1 on hold and cleanly reverses to 0 on release', () => {
  const state = { value: 0, velocity: 0, target: 0 };

  // Simulate 1.0s hold (target += dt * HOLD_SPEED)
  const dt = 1 / 60;
  for (let i = 0; i < 60; i++) {
    state.target = clamp01(state.target + dt * DIVE_PHYSICS.HOLD_SPEED);
    stepDiveSpring(state, dt);
  }
  assert.ok(state.value > 0.35 && state.value < 0.7, `Mid-hold value was ${state.value}`);

  // Simulate release before completion: target decays toward 0 and spring settles cleanly to 0
  for (let i = 0; i < 180; i++) {
    state.target = Math.max(0, state.target - dt * DIVE_PHYSICS.RETURN_SPEED);
    stepDiveSpring(state, dt);
  }
  assert.equal(state.target, 0);
  assert.ok(state.value < 0.002, `Expected spring to settle near 0, got ${state.value}`);
});

test('critically damped spring settles cleanly at 1.0 after full ~1.82s hold', () => {
  const state = { value: 0, velocity: 0, target: 0 };
  const dt = 1 / 60;
  for (let i = 0; i < 150; i++) {
    state.target = clamp01(state.target + dt * DIVE_PHYSICS.HOLD_SPEED);
    stepDiveSpring(state, dt);
  }
  assert.equal(state.target, 1);
  assert.ok(state.value > 0.996, `Expected full dive settlement, got ${state.value}`);
});
