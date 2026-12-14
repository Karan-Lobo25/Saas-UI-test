export type ParticleShape = 'dot' | 'square' | 'glyph';

export const PARTICLE_TOKENS = {
  shapes: {
    dot: 'dot' as ParticleShape,
    square: 'square' as ParticleShape,
    glyph: 'glyph' as ParticleShape,
  },
  sizesPx: {
    sm: 1.5,
    md: 2.5,
    lg: 4.0,
  },
  colors: {
    offWhite: '#EFECE6',
    nearBlack: '#141414',
    teal: '#2EF2C0',
  },
  motion: {
    easingCss: 'cubic-bezier(0.16, 1, 0.3, 1)',
    durationFastMs: 400,
    durationBaseMs: 600,
    durationAssembleMs: 900,
  },
  budget: {
    maxDesktop: 20_000,
    maxMobile: 6_000,
    maxDpr: 2,
    degradeFrameMs: 20,
    degradeWindowMs: 2000,
    maxOpacityBehindText: 0.15,
  },
} as const;

export const REDUCE_EFFECTS_STORAGE_KEY = 'drp_reduce_effects';

export function smootherstep(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function easeOutEditorial(t: number): number {
  const x = t < 0 ? 0 : t > 1 ? 1 : t;
  return 1 - Math.pow(1 - x, 3.6);
}

export function hash01(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453123;
  return x - Math.floor(x);
}
