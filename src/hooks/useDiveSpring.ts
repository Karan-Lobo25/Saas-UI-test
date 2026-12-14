export const DIVE_PHYSICS = {
  /** Rate per second at which target advances while user holds (1 / 0.55 ≈ 1.82s full dive) */
  HOLD_SPEED: 0.55,
  /** Rate per second at which target decays back toward rest on early release */
  RETURN_SPEED: 1.2,
  /** Critically damped spring stiffness (k) */
  SPRING_STIFFNESS: 120,
  /** Critically damped spring damping (c ≈ 2 * sqrt(120) = 21.91) */
  SPRING_DAMPING: 22,
  /** Maximum angular velocity multiplier at full dive: speed = base * (1 + MAX_RING_SPEED_MULT * p) */
  MAX_RING_SPEED_MULT: 6,
} as const;

export function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

export function remap(value: number, inMin: number, inMax: number): number {
  if (inMax <= inMin) return value >= inMax ? 1 : 0;
  return clamp01((value - inMin) / (inMax - inMin));
}

export function easeOutExpo(t: number): number {
  const x = clamp01(t);
  return x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
}

export function easeInCubic(t: number): number {
  const x = clamp01(t);
  return x * x * x;
}

export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export interface DiveSpringState {
  value: number;
  velocity: number;
  target: number;
}

/**
 * Advances a critically damped spring (`value`, `velocity`) toward `target` using delta time `dt` (seconds).
 * Substeps large deltas so behavior stays unconditionally stable and reversible at any refresh rate.
 */
export function stepDiveSpring(
  state: DiveSpringState,
  dtRaw: number,
  stiffness: number = DIVE_PHYSICS.SPRING_STIFFNESS,
  damping: number = DIVE_PHYSICS.SPRING_DAMPING,
): boolean {
  const dt = Math.min(Math.max(dtRaw, 0.001), 0.05);
  const substeps = dt > 0.02 ? 2 : 1;
  const h = dt / substeps;

  for (let i = 0; i < substeps; i++) {
    const displacement = state.value - state.target;
    const accel = -stiffness * displacement - damping * state.velocity;
    state.velocity += accel * h;
    state.value += state.velocity * h;
  }

  state.value = clamp01(state.value);

  if (
    Math.abs(state.value - state.target) < 0.0006 &&
    Math.abs(state.velocity) < 0.0025
  ) {
    state.value = clamp01(state.target);
    state.velocity = 0;
    return false;
  }

  return true;
}
