import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

interface ParticleMorph3DProps {
  /** Continuous scroll-driven progress in [0, 5] where 0..4 are Pipeline stages 1..5 and 5 is the Core */
  progressRef: React.MutableRefObject<number>;
  stageIndex: number;
  stageTitle: string;
  stageProtocol: string;
}

const MORPH_VERTEX_SHADER = /* glsl */ `
  uniform float uFrom;
  uniform float uTo;
  uniform float uBlend;
  uniform float uTime;
  uniform float uPointSize;
  uniform float uReducedMotion;

  attribute vec3 aShape1;
  attribute vec3 aShape2;
  attribute vec3 aShape3;
  attribute vec3 aShape4;
  attribute vec3 aShape5;
  attribute vec4 aMeta; // x: stagger [0..0.35], y: seed [0..1], z: tint [0..1], w: scaleJitter [0.8..1.25]
  attribute vec4 aStageAnim; // x: srtStreamFlag, y: srtEdgeT, z: eboxSignalFlag, w: eboxSignalSeed

  varying vec3 vColor;
  varying float vAlpha;

  vec3 getShapePos(float idx) {
    vec3 p = position;
    p = mix(p, aShape1, 1.0 - step(0.5, abs(idx - 1.0)));
    p = mix(p, aShape2, 1.0 - step(0.5, abs(idx - 2.0)));
    p = mix(p, aShape3, 1.0 - step(0.5, abs(idx - 3.0)));
    p = mix(p, aShape4, 1.0 - step(0.5, abs(idx - 4.0)));
    p = mix(p, aShape5, 1.0 - step(0.5, abs(idx - 5.0)));
    return p;
  }

  // Per-stage OKLCH (L, C, hue_deg) primary (white/bone) and accent (soft/bright teal)
  void getStageOklch(float idx, out vec3 primaryLch, out vec3 accentLch) {
    // Stage 0: Stacked cue lines -> warm bone white & soft mint
    primaryLch = vec3(0.94, 0.014, 165.0);
    accentLch  = vec3(0.84, 0.145, 168.0);

    // Stage 1: AI Audio Stems -> soft teal ribbons & bright signal accent
    float m1 = 1.0 - step(0.5, abs(idx - 1.0));
    primaryLch = mix(primaryLch, vec3(0.88, 0.110, 170.0), m1);
    accentLch  = mix(accentLch,  vec3(0.87, 0.165, 166.0), m1);

    // Stage 2: Vision & OCR -> crisp studio white & soft teal reticles
    float m2 = 1.0 - step(0.5, abs(idx - 2.0));
    primaryLch = mix(primaryLch, vec3(0.95, 0.010, 172.0), m2);
    accentLch  = mix(accentLch,  vec3(0.85, 0.155, 168.0), m2);

    // Stage 3: SRT Distribution -> telemetry aqua & pure white hubs
    float m3 = 1.0 - step(0.5, abs(idx - 3.0));
    primaryLch = mix(primaryLch, vec3(0.86, 0.125, 172.0), m3);
    accentLch  = mix(accentLch,  vec3(0.96, 0.018, 165.0), m3);

    // Stage 4: EBox Edge Device -> studio white chassis & signal teal screen
    float m4 = 1.0 - step(0.5, abs(idx - 4.0));
    primaryLch = mix(primaryLch, vec3(0.94, 0.015, 168.0), m4);
    accentLch  = mix(accentLch,  vec3(0.87, 0.168, 166.0), m4);

    // Stage 5: Modules Core -> luminous white sphere & teal orbital ring
    float m5 = 1.0 - step(0.5, abs(idx - 5.0));
    primaryLch = mix(primaryLch, vec3(0.97, 0.008, 168.0), m5);
    accentLch  = mix(accentLch,  vec3(0.87, 0.165, 166.0), m5);
  }

  vec3 mixOklch(vec3 a, vec3 b, float t) {
    float L = mix(a.x, b.x, t);
    float C = mix(a.y, b.y, t);
    float dh = mod(b.z - a.z + 540.0, 360.0) - 180.0;
    float h = mod(a.z + dh * t + 360.0, 360.0);
    return vec3(L, C, h);
  }

  vec3 oklchToSrgb(vec3 lch) {
    float hRad = radians(lch.z);
    float a = lch.y * cos(hRad);
    float b = lch.y * sin(hRad);

    float l_ = lch.x + 0.3963377774 * a + 0.2158037573 * b;
    float m_ = lch.x - 0.1055613458 * a - 0.0638541728 * b;
    float s_ = lch.x - 0.0894841775 * a - 1.2914855480 * b;

    float l = l_ * l_ * l_;
    float m = m_ * m_ * m_;
    float s = s_ * s_ * s_;

    vec3 rgbLin = vec3(
      +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
    );
    rgbLin = clamp(rgbLin, 0.0, 1.0);
    return pow(rgbLin, vec3(1.0 / 2.2));
  }

  // Smooth divergence-free 3D curl-like flow field
  vec3 curlField(vec3 p, float time) {
    float x = p.x * 1.45 + time * 0.22;
    float y = p.y * 1.45 - time * 0.18;
    float z = p.z * 1.45 + time * 0.16;

    float cx = cos(y * 2.1) * sin(z * 1.9) - cos(z * 2.3) * sin(x * 1.7);
    float cy = cos(z * 2.1) * sin(x * 1.9) - cos(x * 2.3) * sin(y * 1.7);
    float cz = cos(x * 2.1) * sin(y * 1.9) - cos(y * 2.3) * sin(z * 1.7);
    return vec3(cx, cy, cz);
  }

  void main() {
    vec3 fromPos = getShapePos(uFrom);
    vec3 toPos   = getShapePos(uTo);

    // 1. Hold plateau: first 20% and last 20% dwell cleanly on endpoints; middle 60% morphs
    float activeT = clamp((uBlend - 0.20) / 0.60, 0.0, 1.0);

    // 2. Per-particle radial/wave stagger in [0.0 .. 0.35] so shapes ripple organically
    float delay = aMeta.x;
    float localT = clamp((activeT - delay) / (1.0 - 0.35), 0.0, 1.0);

    // 3. Smootherstep ease: t^3 * (t * (6t - 15) + 10)
    float t = localT * localT * localT * (localT * (localT * 6.0 - 15.0) + 10.0);
    t = mix(t, step(0.5, uBlend), uReducedMotion);

    vec3 pos = mix(fromPos, toPos, t);

    // 4. Mid-morph curved curl/spiral path (zero at t=0 and t=1, peaks at t=0.5)
    float mid = sin(t * 3.14159265) * (1.0 - uReducedMotion);
    vec3 flow = curlField(pos, uTime);
    vec3 swirl = cross(vec3(0.15, 0.92, 0.22), pos);
    pos += (flow * 0.34 + swirl * 0.28) * mid;

    // Subtle harmonic alive breath when motion is enabled
    float breath = (1.0 - uReducedMotion);
    pos.y += sin(uTime * 1.15 + aMeta.y * 12.566) * 0.012 * breath;
    pos.x += cos(uTime * 0.92 + aMeta.y * 9.424) * 0.008 * breath;

    // Stage 3 (SRT Distribution): animated link packet pulses streaming along edges
    float s3Weight = (1.0 - step(0.5, abs(uFrom - 3.0))) * (1.0 - t)
                   + (1.0 - step(0.5, abs(uTo - 3.0))) * t;
    float srtPulse = 0.0;
    if (aStageAnim.x > 0.5 && s3Weight > 0.02) {
      float wave = sin((aStageAnim.y - uTime * 0.62) * 6.2831853);
      srtPulse = pow(max(0.0, wave), 8.0) * s3Weight * breath;
    }

    // Stage 4 (EBox Edge Playout): upward broadcast signal emission particles
    float s4Weight = (1.0 - step(0.5, abs(uFrom - 4.0))) * (1.0 - t)
                   + (1.0 - step(0.5, abs(uTo - 4.0))) * t;
    float eboxRise = 0.0;
    float eboxFade = 1.0;
    if (aStageAnim.z > 0.5 && s4Weight > 0.02 && uReducedMotion < 0.5) {
      eboxRise = fract(aStageAnim.w + uTime * 0.32);
      pos.y += eboxRise * 0.65 * s4Weight;
      pos.x += sin(eboxRise * 6.2831853 + aMeta.y * 6.283) * 0.03 * s4Weight;
      eboxFade = 1.0 - eboxRise * 0.85 * s4Weight;
    }

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // 5. Mid-morph size & brightness pulse
    float sizePulse = 1.0 + 0.52 * mid + srtPulse * 0.65;
    float depthScale = 4.0 / max(-mvPos.z, 1.0);
    gl_PointSize = clamp(uPointSize * aMeta.w * sizePulse * depthScale, 1.4, 6.2);

    // 6. Perceptually uniform OKLCH color transition across stages (white <-> soft teal)
    vec3 pFrom, aFrom, pTo, aTo;
    getStageOklch(uFrom, pFrom, aFrom);
    getStageOklch(uTo, pTo, aTo);

    vec3 primaryLch = mixOklch(pFrom, pTo, t);
    vec3 accentLch  = mixOklch(aFrom, aTo, t);
    vec3 finalLch   = mixOklch(primaryLch, accentLch, max(aMeta.z, srtPulse * 0.85));
    // Boost lightness smoothly during mid-morph wave
    finalLch.x = clamp(finalLch.x + 0.07 * mid + 0.06 * srtPulse, 0.0, 1.0);

    vColor = oklchToSrgb(finalLch);
    vAlpha = ((0.68 + 0.24 * sin(uTime * 1.4 + aMeta.y * 16.0) * breath) + 0.22 * mid + 0.25 * srtPulse) * eboxFade;
  }
`;

const MORPH_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacityScale;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float disc = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(vColor, disc * vAlpha * uOpacityScale);
  }
`;

/** Deterministic PRNG for reproducible shapes across visits/re-renders */
function hash01(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

/** Expand 10-bit integer to 30-bit Morton interleaved bits */
function expandBits10(v: number): number {
  let x = Math.min(1023, Math.max(0, v | 0));
  x = (x * 0x00010001) & 0xff0000ff;
  x = (x * 0x00000101) & 0x0f00f00f;
  x = (x * 0x00000011) & 0xc30c30c3;
  x = (x * 0x00000005) & 0x49249249;
  return x;
}

function morton3D(x: number, y: number, z: number): number {
  const nx = Math.floor(((x + 1.8) / 3.6) * 1023);
  const ny = Math.floor(((y + 1.8) / 3.6) * 1023);
  const nz = Math.floor(((z + 1.8) / 3.6) * 1023);
  return (expandBits10(nx) << 2) | (expandBits10(ny) << 1) | expandBits10(nz);
}

/**
 * Reorder a Float32Array of XYZ coordinates by 3D Morton Z-order curve so neighboring
 * indices `i` sit close together in space across every formation (flowing vs scattering).
 */
function sortPointsSpatially(
  raw: Float32Array,
  count: number,
): { sorted: Float32Array; order: Int32Array } {
  const keys = new Uint32Array(count);
  const order = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    keys[i] = morton3D(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2]);
    order[i] = i;
  }
  order.sort((a, b) => keys[a] - keys[b]);

  const sorted = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const src = order[i] * 3;
    sorted[i * 3] = raw[src];
    sorted[i * 3 + 1] = raw[src + 1];
    sorted[i * 3 + 2] = raw[src + 2];
  }
  return { sorted, order };
}

function buildAllShapeBuffers(count: number): {
  shapes: Float32Array[];
  meta: Float32Array;
  stageAnim: Float32Array;
} {
  const rawShapes: Float32Array[] = Array.from({ length: 6 }, () => new Float32Array(count * 3));
  const rawSrtStream = new Float32Array(count);
  const rawSrtEdgeT = new Float32Array(count);
  const rawEboxSignal = new Float32Array(count);
  const rawEboxSeed = new Float32Array(count);

  // Pre-generate network hubs for Stage 3 (SRT Distribution)
  const srtNodes: Array<[number, number, number]> = [
    [0.0, 0.06, 0.18], // Central ingest hub
    [-1.25, 0.72, -0.25],
    [-0.55, 0.92, 0.32],
    [0.45, 0.88, -0.2],
    [1.28, 0.58, 0.28],
    [1.32, -0.42, -0.26],
    [0.65, -0.88, 0.3],
    [-0.25, -0.92, -0.28],
    [-1.18, -0.62, 0.25],
    [-0.78, 0.12, -0.48],
  ];
  const srtEdges: Array<[number, number]> = [
    [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [0, 8], [0, 9],
    [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 1], [9, 1],
  ];

  // Stacked cue line definitions for Stage 0 (Multi-Language Intake & QC)
  const cueLines = [
    { y: 0.92, x0: -1.32, x1: 0.95 },
    { y: 0.74, x0: -1.32, x1: 1.28 },
    { y: 0.56, x0: -1.32, x1: 0.62 },
    { y: 0.38, x0: -1.32, x1: 1.18 },
    { y: 0.20, x0: -1.32, x1: 0.84 },
    { y: 0.02, x0: -1.32, x1: 1.24 },
  ];

  for (let i = 0; i < count; i++) {
    const u = i / count;
    const r1 = hash01(i, 1.1);
    const r2 = hash01(i, 2.3);
    const r3 = hash01(i, 3.7);
    const r4 = hash01(i, 5.1);

    // ------------------------------------------------------------------
    // SHAPE 0 (Stage 1): Multi-Language Intake & QC -> Stacked Text Lines + Waveform Bars
    // ------------------------------------------------------------------
    if (i % 5 !== 0 && i % 5 !== 1) {
      // Stacked cue lines (60% of particles)
      const lineIdx = i % cueLines.length;
      const line = cueLines[lineIdx];
      // Split into 2 phrase segments with a subtle gap to read as subtitle cue text blocks
      const segT = r1 < 0.52 ? r1 * 1.65 : 0.56 + (r1 - 0.52) * 0.92;
      const clampedT = Math.min(1, segT);
      rawShapes[0][i * 3] = line.x0 + (line.x1 - line.x0) * clampedT;
      rawShapes[0][i * 3 + 1] = line.y + (r2 - 0.5) * 0.055;
      rawShapes[0][i * 3 + 2] = (r3 - 0.5) * 0.14 + Math.sin(clampedT * Math.PI) * 0.06;
    } else {
      // Lower waveform amplitude bars (40% of particles)
      const barCount = 26;
      const bar = i % barCount;
      const barFrac = bar / (barCount - 1);
      const bx = (barFrac - 0.5) * 2.68;
      const amp = 0.22 + Math.abs(Math.sin(bar * 0.78) * Math.cos(bar * 0.35)) * 0.54;
      rawShapes[0][i * 3] = bx + (r1 - 0.5) * 0.036;
      rawShapes[0][i * 3 + 1] = -0.56 + (r2 - 0.5) * amp * 1.25;
      rawShapes[0][i * 3 + 2] = (r3 - 0.5) * 0.18;
    }

    // ------------------------------------------------------------------
    // SHAPE 1 (Stage 2): AI Audio Stems -> 4 Separated Sine-Wave Bands
    // ------------------------------------------------------------------
    {
      const stem = i % 4;
      const baseY = (1.5 - stem) * 0.48; // +0.72, +0.24, -0.24, -0.72
      const x1 = (r1 - 0.5) * 2.86;
      const freq = 2.2 + stem * 0.85;
      const amp = 0.18 - stem * 0.015;
      const ribbon = (r2 - 0.5) * 0.075;
      const y1 =
        baseY +
        Math.sin(x1 * freq + stem * 1.1) * amp +
        Math.cos(x1 * (freq * 1.8)) * 0.045 +
        ribbon;
      const z1 = Math.cos(x1 * freq * 0.9 + stem * 0.7) * 0.28 + (r3 - 0.5) * 0.08;
      rawShapes[1][i * 3] = x1;
      rawShapes[1][i * 3 + 1] = y1;
      rawShapes[1][i * 3 + 2] = z1;
    }

    // ------------------------------------------------------------------
    // SHAPE 2 (Stage 3): Vision & OCR Indexing -> Scanning Grid + Bounding Box
    // ------------------------------------------------------------------
    if (r4 < 0.48) {
      // Structured perspective dot grid matrix
      const cols = 30;
      const rows = 18;
      const cell = i % (cols * rows);
      const cx = cell % cols;
      const cy = Math.floor(cell / cols);
      const gx = (cx / (cols - 1) - 0.5) * 2.74 + (r1 - 0.5) * 0.018;
      const gy = (cy / (rows - 1) - 0.5) * 1.88 + (r2 - 0.5) * 0.018;
      rawShapes[2][i * 3] = gx;
      rawShapes[2][i * 3 + 1] = gy;
      rawShapes[2][i * 3 + 2] = -0.18 + (r3 - 0.5) * 0.04;
    } else if (r4 < 0.84) {
      // Prominent target bounding box with corner reticles + OCR laser bar
      const bw = 1.24;
      const bh = 1.24;
      const ox = -0.15;
      const oy = 0.0;
      const edge = i % 5;
      let bx = 0;
      let by = 0;
      if (edge === 0) {
        bx = ox + (r1 - 0.5) * bw;
        by = oy + bh * 0.5 + (r2 - 0.5) * 0.03;
      } else if (edge === 1) {
        bx = ox + (r1 - 0.5) * bw;
        by = oy - bh * 0.5 + (r2 - 0.5) * 0.03;
      } else if (edge === 2) {
        bx = ox - bw * 0.5 + (r1 - 0.5) * 0.03;
        by = oy + (r2 - 0.5) * bh;
      } else if (edge === 3) {
        bx = ox + bw * 0.5 + (r1 - 0.5) * 0.03;
        by = oy + (r2 - 0.5) * bh;
      } else {
        // Active horizontal OCR scan beam inside box
        bx = ox + (r1 - 0.5) * (bw * 0.92);
        by = oy + 0.16 + (r2 - 0.5) * 0.035;
      }
      rawShapes[2][i * 3] = bx;
      rawShapes[2][i * 3 + 1] = by;
      rawShapes[2][i * 3 + 2] = 0.22 + (r3 - 0.5) * 0.08;
    } else {
      // Recognized character silhouette cluster inside bounding box
      const angle = r1 * Math.PI * 2;
      const rad = Math.sqrt(r2) * 0.34;
      rawShapes[2][i * 3] = -0.15 + Math.cos(angle) * rad * 0.85;
      rawShapes[2][i * 3 + 1] = (r3 - 0.5) * 0.72 + Math.sin(angle) * rad * 0.35;
      rawShapes[2][i * 3 + 2] = 0.12 + (r1 - 0.5) * 0.16;
    }

    // ------------------------------------------------------------------
    // SHAPE 3 (Stage 4): SRT Distribution -> Network Nodes Connected by Streams
    // ------------------------------------------------------------------
    if (r4 < 0.44) {
      // Dense spherical affiliate/ingest node clusters
      const node = srtNodes[i % srtNodes.length];
      const phi = Math.acos(1 - 2 * r1);
      const theta = r2 * Math.PI * 2;
      const radius = (i % srtNodes.length === 0 ? 0.28 : 0.19) * Math.cbrt(r3);
      rawShapes[3][i * 3] = node[0] + Math.sin(phi) * Math.cos(theta) * radius;
      rawShapes[3][i * 3 + 1] = node[1] + Math.cos(phi) * radius;
      rawShapes[3][i * 3 + 2] = node[2] + Math.sin(phi) * Math.sin(theta) * radius;
    } else {
      // Arched directional packet stream filaments between nodes
      const [aIdx, bIdx] = srtEdges[i % srtEdges.length];
      const a = srtNodes[aIdx];
      const b = srtNodes[bIdx];
      const tEdge = r1;
      const arcLift = Math.sin(tEdge * Math.PI) * 0.18;
      rawShapes[3][i * 3] = a[0] + (b[0] - a[0]) * tEdge + (r2 - 0.5) * 0.025;
      rawShapes[3][i * 3 + 1] = a[1] + (b[1] - a[1]) * tEdge + arcLift + (r3 - 0.5) * 0.025;
      rawShapes[3][i * 3 + 2] = a[2] + (b[2] - a[2]) * tEdge + arcLift * 0.65;
      rawSrtStream[i] = 1.0;
      rawSrtEdgeT[i] = tEdge;
    }

    // ------------------------------------------------------------------
    // SHAPE 4 (Stage 5): EBox Edge Playout -> Device Outline / Rounded Rectangle
    // ------------------------------------------------------------------
    {
      const drawRoundedRect = (w: number, h: number, cr: number, tAlong: number): [number, number] => {
        const sx = w * 0.5 - cr;
        const sy = h * 0.5 - cr;
        const segLenH = sx * 2;
        const segLenV = sy * 2;
        const cornerArc = (Math.PI * 0.5) * cr;
        const perim = 2 * segLenH + 2 * segLenV + 4 * cornerArc;
        let d = (tAlong % 1) * perim;

        if (d < segLenH) return [-sx + d, h * 0.5];
        d -= segLenH;
        if (d < cornerArc) {
          const a = Math.PI * 0.5 - (d / cornerArc) * (Math.PI * 0.5);
          return [sx + Math.cos(a) * cr, sy + Math.sin(a) * cr];
        }
        d -= cornerArc;
        if (d < segLenV) return [w * 0.5, sy - d];
        d -= segLenV;
        if (d < cornerArc) {
          const a = -(d / cornerArc) * (Math.PI * 0.5);
          return [sx + Math.cos(a) * cr, -sy + Math.sin(a) * cr];
        }
        d -= cornerArc;
        if (d < segLenH) return [sx - d, -h * 0.5];
        d -= segLenH;
        if (d < cornerArc) {
          const a = -Math.PI * 0.5 - (d / cornerArc) * (Math.PI * 0.5);
          return [-sx + Math.cos(a) * cr, -sy + Math.sin(a) * cr];
        }
        d -= cornerArc;
        if (d < segLenV) return [-w * 0.5, -sy + d];
        d -= segLenV;
        const a = Math.PI - (d / cornerArc) * (Math.PI * 0.5);
        return [-sx + Math.cos(a) * cr, sy + Math.sin(a) * cr];
      };

      if (r4 < 0.48) {
        // Outer EBox / E-Note rounded chassis perimeter
        const [px, py] = drawRoundedRect(2.38, 1.58, 0.22, r1);
        rawShapes[4][i * 3] = px + (r2 - 0.5) * 0.032;
        rawShapes[4][i * 3 + 1] = py + (r3 - 0.5) * 0.032;
        rawShapes[4][i * 3 + 2] = (r3 - 0.5) * 0.16;
      } else if (r4 < 0.80) {
        // Inner active screen display rounded frame
        const [px, py] = drawRoundedRect(1.86, 1.12, 0.12, r1);
        rawShapes[4][i * 3] = px - 0.08 + (r2 - 0.5) * 0.024;
        rawShapes[4][i * 3 + 1] = py + (r3 - 0.5) * 0.024;
        rawShapes[4][i * 3 + 2] = 0.08 + (r3 - 0.5) * 0.08;
      } else if (r4 < 0.92) {
        // Internal playout slate waveform inside the screen
        const sx = -0.08 + (r1 - 0.5) * 1.48;
        const sy = Math.sin(sx * 4.5) * 0.18 + (r2 - 0.5) * 0.04;
        rawShapes[4][i * 3] = sx;
        rawShapes[4][i * 3 + 1] = sy;
        rawShapes[4][i * 3 + 2] = 0.1 + (r3 - 0.5) * 0.06;
      } else {
        // Right bezel telemetry indicators & upward broadcast signal emitter
        const ledIdx = i % 4;
        const lx = 0.98 + (r1 - 0.5) * 0.07;
        const ly = (1.5 - ledIdx) * 0.22 + (r2 - 0.5) * 0.05;
        rawShapes[4][i * 3] = lx;
        rawShapes[4][i * 3 + 1] = ly;
        rawShapes[4][i * 3 + 2] = 0.06 + (r3 - 0.5) * 0.08;
        rawEboxSignal[i] = 1.0;
        rawEboxSeed[i] = r1;
      }
    }

    // ------------------------------------------------------------------
    // SHAPE 5 (Exit / Modules Core): Cohesive Core Sphere + Equatorial Ring
    // ------------------------------------------------------------------
    if (r4 < 0.74) {
      // Fibonacci core sphere
      const phi = Math.acos(1 - 2 * ((i + 0.5) / count));
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const shell = r1 < 0.75 ? 0.94 : 0.62;
      const r5 = shell + (r2 - 0.5) * 0.04;
      rawShapes[5][i * 3] = Math.sin(phi) * Math.cos(theta) * r5;
      rawShapes[5][i * 3 + 1] = Math.cos(phi) * r5;
      rawShapes[5][i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * r5;
    } else {
      // Tilted equatorial telemetry ring
      const a = u * Math.PI * 2 * 5.0 + r1 * 0.4;
      const rr = 1.44 + (r2 - 0.5) * 0.08;
      const rx = Math.cos(a) * rr;
      const ry = Math.sin(a) * 0.34 + (r3 - 0.5) * 0.03;
      const rz = Math.sin(a) * rr;
      rawShapes[5][i * 3] = rx;
      rawShapes[5][i * 3 + 1] = ry;
      rawShapes[5][i * 3 + 2] = rz;
    }
  }

  // Sort every formation spatially by 3D Morton code so neighboring particles map consistently
  const sortResults = rawShapes.map((arr) => sortPointsSpatially(arr, count));
  const sortedShapes = sortResults.map((r) => r.sorted);
  const order3 = sortResults[3].order;
  const order4 = sortResults[4].order;

  // Build per-particle metadata AFTER spatial coherence mapping
  const meta = new Float32Array(count * 4);
  const stageAnim = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    // Use particle position in Shape 0 + organic wave so dissolution ripples radially outward
    const sx = sortedShapes[0][i * 3];
    const sy = sortedShapes[0][i * 3 + 1];
    const distNorm = Math.min(1, Math.hypot(sx, sy) / 1.7);
    const organicWave = distNorm * 0.7 + hash01(i, 9.7) * 0.3;
    const stagger = Math.min(0.35, Math.max(0, organicWave * 0.35));

    const seed = hash01(i, 13.3);
    const tint = hash01(i, 17.9) > 0.72 ? 1.0 : hash01(i, 21.1) * 0.35;
    const scaleJitter = 0.82 + hash01(i, 29.3) * 0.44;

    meta[i * 4] = stagger;
    meta[i * 4 + 1] = seed;
    meta[i * 4 + 2] = tint;
    meta[i * 4 + 3] = scaleJitter;

    const src3 = order3[i];
    const src4 = order4[i];
    stageAnim[i * 4] = rawSrtStream[src3];
    stageAnim[i * 4 + 1] = rawSrtEdgeT[src3];
    stageAnim[i * 4 + 2] = rawEboxSignal[src4];
    stageAnim[i * 4 + 3] = rawEboxSeed[src4];
  }

  return { shapes: sortedShapes, meta, stageAnim };
}

const SHAPE_NAMES = [
  'Cue Lines & Waveform',
  'Separated Stem Bands',
  'OCR Scan Grid & Box',
  'SRT Mesh Topology',
  'EBox Edge Chassis',
  'DRPulse Signal Core',
];

export function ParticleMorph3D({
  progressRef,
  stageIndex,
  stageTitle,
  stageProtocol,
}: ParticleMorph3DProps) {
  const { effectsDisabled, degradeTier, registerFormation, unregisterFormation } =
    useParticleDirector();
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const safeStage = ((stageIndex % 6) + 6) % 6;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isMobile = window.innerWidth < 768;
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches || effectsDisabled;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    const width = container.clientWidth || 440;
    const height = container.clientHeight || 360;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141414);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0, 3.85);

    // Budgeted persistent GPU geometry (12,000 desktop / 3,500 mobile, halved in degradeTier 1)
    const baseCount = isMobile ? 3500 : 12000;
    const count = Math.round(baseCount * (degradeTier === 1 ? 0.5 : 1));
    registerFormation('ParticleMorph3D:pipeline', count);
    const { shapes, meta, stageAnim } = buildAllShapeBuffers(count);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    geo.setAttribute('aShape1', new THREE.BufferAttribute(shapes[1], 3));
    geo.setAttribute('aShape2', new THREE.BufferAttribute(shapes[2], 3));
    geo.setAttribute('aShape3', new THREE.BufferAttribute(shapes[3], 3));
    geo.setAttribute('aShape4', new THREE.BufferAttribute(shapes[4], 3));
    geo.setAttribute('aShape5', new THREE.BufferAttribute(shapes[5], 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));
    geo.setAttribute('aStageAnim', new THREE.BufferAttribute(stageAnim, 4));

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uFrom: { value: 0 },
        uTo: { value: 1 },
        uBlend: { value: 0 },
        uTime: { value: 0 },
        uPointSize: { value: isMobile ? 2.6 : 2.35 },
        uReducedMotion: { value: reducedMotion ? 1.0 : 0.0 },
        uOpacityScale: { value: 1.0 },
      },
      vertexShader: MORPH_VERTEX_SHADER,
      fragmentShader: MORPH_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    points.position.y = -0.05;
    scene.add(points);

    let isVisible = true;
    let disposed = false;
    let frameId = 0;
    let loopRunning = false;
    let lastTime = performance.now();
    let clock = 0;

    // Critically damped spring state for continuous scroll progress [0..5]
    let smoothedProgress = Math.min(5, Math.max(0, progressRef.current));
    let velocityProgress = 0;

    // Reduced-motion static cross-fade state
    let reducedDisplayedStage = Math.min(5, Math.max(0, Math.round(smoothedProgress)));
    let reducedFadeTimer = 1.0;

    const onReducedMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches || effectsDisabled;
      mat.uniforms.uReducedMotion.value = reducedMotion ? 1.0 : 0.0;
      if (reducedMotion) {
        smoothedProgress = Math.min(5, Math.max(0, Math.round(progressRef.current)));
        velocityProgress = 0;
        reducedDisplayedStage = Math.round(smoothedProgress);
      }
      renderer.render(scene, camera);
    };
    motionQuery.addEventListener?.('change', onReducedMotionChange);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 85);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (now: number) => {
      if (disposed || !isVisible || document.hidden) {
        loopRunning = false;
        return;
      }
      loopRunning = true;

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      const target = Math.min(5, Math.max(0, progressRef.current));

      if (reducedMotion) {
        const nextDiscrete = Math.min(5, Math.max(0, Math.round(target)));
        if (nextDiscrete !== reducedDisplayedStage) {
          reducedDisplayedStage = nextDiscrete;
          reducedFadeTimer = 0.0;
        }
        if (reducedFadeTimer < 1.0) {
          reducedFadeTimer = Math.min(1.0, reducedFadeTimer + dt * 4.5);
        }
        mat.uniforms.uFrom.value = reducedDisplayedStage;
        mat.uniforms.uTo.value = reducedDisplayedStage;
        mat.uniforms.uBlend.value = 0.0;
        mat.uniforms.uOpacityScale.value = 0.25 + 0.75 * reducedFadeTimer;
        points.rotation.y = 0;
        renderer.render(scene, camera);
      } else {
        // Critically damped spring toward continuous scroll progress
        // Stiffness k = 72, critical damping c = 2 * sqrt(72) = 16.97 (~0.07 initial step per frame)
        const stiffness = 72;
        const damping = 16.97056;
        const displacement = smoothedProgress - target;
        const accel = -stiffness * displacement - damping * velocityProgress;
        velocityProgress += accel * dt;
        smoothedProgress += velocityProgress * dt;

        if (Math.abs(smoothedProgress - target) < 0.0005 && Math.abs(velocityProgress) < 0.002) {
          smoothedProgress = target;
          velocityProgress = 0;
        }
        smoothedProgress = Math.min(5, Math.max(0, smoothedProgress));

        const seg = Math.min(4, Math.floor(smoothedProgress));
        const frac = Math.min(1, Math.max(0, smoothedProgress - seg));

        clock += dt;
        mat.uniforms.uTime.value = clock;
        mat.uniforms.uFrom.value = seg;
        mat.uniforms.uTo.value = seg + 1;
        mat.uniforms.uBlend.value = frac;
        mat.uniforms.uOpacityScale.value = 1.0;

        points.rotation.y = Math.sin(clock * 0.3) * 0.18;
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(() => {
          if (!disposed && isVisible && !document.hidden) {
            frameId = requestAnimationFrame(tick);
          } else {
            loopRunning = false;
          }
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const ensureLoop = () => {
      if (disposed || loopRunning || !isVisible || document.hidden) return;
      lastTime = performance.now();
      loopRunning = true;
      frameId = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) ensureLoop();
      },
      { threshold: 0.02 },
    );
    io.observe(container);

    const onVisibilityChange = () => {
      if (!document.hidden && isVisible) {
        ensureLoop();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    if (!isSoftwareGl) renderer.compile(scene, camera);
    renderer.render(scene, camera);
    ensureLoop();

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || 440;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      io.disconnect();
      motionQuery.removeEventListener?.('change', onReducedMotionChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      unregisterFormation('ParticleMorph3D:pipeline');
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [degradeTier, effectsDisabled, progressRef, registerFormation, unregisterFormation]);

  const displayStageNum = Math.min(5, safeStage + 1);
  const stageLabel = `STAGE ${String(displayStageNum).padStart(2, '0')} / 05`;

  if (webglFailed) {
    return (
      <div className="type-mono flex h-full min-h-[340px] items-center justify-center rounded-[var(--radius-card)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-24)] text-center text-[var(--text-on-dark-muted)]">
        {stageLabel} · {SHAPE_NAMES[safeStage]} · {stageTitle}
      </div>
    );
  }

  return (
    <div
      data-testid="particle-morph-3d"
      className="relative h-full min-h-[340px] w-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-dark)] bg-[var(--ink)]"
    >
      <div ref={mountRef} className="h-full min-h-[340px] w-full" />

      <div className="pointer-events-none absolute left-[var(--space-16)] top-[var(--space-16)] w-fit max-w-[calc(100%-32px)] rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink-nav)] px-[var(--space-12)] py-[var(--space-8)]">
        <div className="type-mono truncate text-[var(--accent)]">
          {safeStage === 5 ? 'CORE · MODULES' : stageLabel} · {SHAPE_NAMES[safeStage]}
        </div>
        <div className="type-small mt-[var(--space-4)] truncate text-[var(--text-on-dark)]">
          {stageTitle} · {stageProtocol}
        </div>
      </div>
    </div>
  );
}
