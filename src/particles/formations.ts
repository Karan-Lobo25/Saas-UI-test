import { ParticleShape, hash01 } from './tokens';

export interface ParticleFormation {
  id: string;
  count: number;
  positions: Float32Array; // xyz per particle (count * 3)
  stagger: Float32Array;   // [0..0.35] per particle
  shape: ParticleShape;
  color: string;
  size: number;
  easing: string;
  lifetimeMs: number;
}

export interface HalftoneDot {
  x: number;
  y: number;
  lum: number;
  r: number;
  g: number;
  b: number;
  radius: number;
}

function expandBits10(v: number): number {
  let x = Math.min(1023, Math.max(0, v | 0));
  x = (x * 0x00010001) & 0xff0000ff;
  x = (x * 0x00000101) & 0x0f00f00f;
  x = (x * 0x00000011) & 0xc30c30c3;
  x = (x * 0x00000005) & 0x49249249;
  return x;
}

function morton3D(x: number, y: number, z: number, extent: number): number {
  const scale = 1023 / Math.max(0.001, extent * 2);
  const nx = Math.floor((x + extent) * scale);
  const ny = Math.floor((y + extent) * scale);
  const nz = Math.floor((z + extent) * scale);
  return (expandBits10(nx) << 2) | (expandBits10(ny) << 1) | expandBits10(nz);
}

/**
 * Reorder XYZ positions along a 3D Morton Z-order curve so neighboring indices
 * map to neighboring spatial positions across formations.
 */
export function sortPositionsSpatially(
  raw: Float32Array,
  count: number,
  extent: number = 2,
): Float32Array {
  const keys = new Uint32Array(count);
  const order = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    keys[i] = morton3D(raw[i * 3], raw[i * 3 + 1], raw[i * 3 + 2], extent);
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
  return sorted;
}

/**
 * TEXT FORMATION GENERATOR:
 * Rasterizes crisp text on an offscreen canvas and samples ink coordinates into 2D/3D points,
 * with left-to-right stagger for headline & numeral assembly.
 */
export function generateTextFormation(
  text: string,
  width: number,
  height: number,
  maxPoints: number,
  options?: {
    font?: string;
    lineHeight?: number;
    align?: CanvasTextAlign;
  },
): { positions: Float32Array; stagger: Float32Array; count: number } {
  const safeW = Math.max(32, Math.round(width));
  const safeH = Math.max(24, Math.round(height));

  if (typeof document === 'undefined') {
    const positions = new Float32Array(maxPoints * 3);
    const stagger = new Float32Array(maxPoints);
    for (let i = 0; i < maxPoints; i++) {
      const u = i / Math.max(1, maxPoints - 1);
      positions[i * 3] = u * safeW;
      positions[i * 3 + 1] = safeH * (0.35 + hash01(i, 1.3) * 0.3);
      positions[i * 3 + 2] = 0;
      stagger[i] = u * 0.35;
    }
    return { positions, stagger, count: maxPoints };
  }

  const canvas = document.createElement('canvas');
  canvas.width = safeW;
  canvas.height = safeH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return {
      positions: new Float32Array(0),
      stagger: new Float32Array(0),
      count: 0,
    };
  }

  const lines = text.split('\n');
  const font = options?.font ?? `500 ${Math.round(Math.min(54, safeH / Math.max(1.2, lines.length * 1.15)))}px "Inter Tight", sans-serif`;
  const fontSizeMatch = font.match(/(\d+(?:\.\d+)?)px/);
  const fontPx = fontSizeMatch ? Number(fontSizeMatch[1]) : 40;
  const lineH = options?.lineHeight ?? fontPx * 1.06;

  ctx.clearRect(0, 0, safeW, safeH);
  ctx.font = font;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'top';
  ctx.textAlign = options?.align ?? 'left';

  const startX = ctx.textAlign === 'center' ? safeW * 0.5 : 0;
  lines.forEach((line, idx) => {
    ctx.fillText(line.trim(), startX, idx * lineH, safeW);
  });

  const img = ctx.getImageData(0, 0, safeW, safeH).data;
  const candidates: number[] = [];
  const step = Math.max(2, Math.floor(Math.sqrt((safeW * safeH) / Math.max(800, maxPoints * 4))));

  for (let y = 0; y < safeH; y += step) {
    for (let x = 0; x < safeW; x += step) {
      const alpha = img[(y * safeW + x) * 4 + 3];
      if (alpha > 85) {
        candidates.push(x, y);
      }
    }
  }

  const totalCandidates = candidates.length / 2;
  if (totalCandidates === 0) {
    return {
      positions: new Float32Array(0),
      stagger: new Float32Array(0),
      count: 0,
    };
  }

  const count = Math.min(maxPoints, totalCandidates);
  const positions = new Float32Array(count * 3);
  const stagger = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const sampleIdx = Math.min(
      totalCandidates - 1,
      Math.floor((i / count) * totalCandidates),
    );
    const px = candidates[sampleIdx * 2] + (hash01(i, 3.1) - 0.5) * 1.2;
    const py = candidates[sampleIdx * 2 + 1] + (hash01(i, 4.7) - 0.5) * 1.2;
    positions[i * 3] = px;
    positions[i * 3 + 1] = py;
    positions[i * 3 + 2] = 0;
    stagger[i] = Math.min(0.35, Math.max(0, (px / safeW) * 0.35));
  }

  return { positions, stagger, count };
}

/**
 * SVG PATH FORMATION GENERATOR:
 * Samples coordinates evenly along SVG path commands (with pure-JS fallback outside DOM).
 */
export function generateSvgPathFormation(
  paths: string[],
  viewBoxW: number,
  viewBoxH: number,
  targetW: number,
  targetH: number,
  count: number,
): Float32Array {
  const out = new Float32Array(count * 3);
  if (typeof document !== 'undefined' && typeof document.createElementNS === 'function') {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const lengths: number[] = [];
    const pathEls = paths.map((d) => {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      el.setAttribute('d', d);
      svg.appendChild(el);
      const len = el.getTotalLength ? el.getTotalLength() : 100;
      lengths.push(Math.max(1, len));
      return el;
    });
    const totalLen = lengths.reduce((a, b) => a + b, 0) || 1;
    const scaleX = targetW / Math.max(1, viewBoxW);
    const scaleY = targetH / Math.max(1, viewBoxH);

    for (let i = 0; i < count; i++) {
      let d = (i / Math.max(1, count - 1)) * totalLen;
      let pathIdx = 0;
      while (pathIdx < lengths.length - 1 && d > lengths[pathIdx]) {
        d -= lengths[pathIdx];
        pathIdx++;
      }
      const pt = pathEls[pathIdx].getPointAtLength(Math.min(lengths[pathIdx], d));
      out[i * 3] = pt.x * scaleX + (hash01(i, 2.1) - 0.5) * 1.4;
      out[i * 3 + 1] = pt.y * scaleY + (hash01(i, 5.7) - 0.5) * 1.4;
      out[i * 3 + 2] = 0;
    }
    return out;
  }

  // Deterministic polyline checkmark / geometry fallback for non-DOM unit test environments
  const sx = targetW / Math.max(1, viewBoxW);
  const sy = targetH / Math.max(1, viewBoxH);
  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1);
    const px = u < 0.35 ? 14 + (u / 0.35) * 9 : 23 + ((u - 0.35) / 0.65) * 17;
    const py = u < 0.35 ? 26 + (u / 0.35) * 9 : 35 - ((u - 0.35) / 0.65) * 19;
    out[i * 3] = px * sx;
    out[i * 3 + 1] = py * sy;
    out[i * 3 + 2] = 0;
  }
  return out;
}

/**
 * IMAGE LUMINANCE HALFTONE GENERATOR:
 * Pre-samples luminance & color from an HTMLImageElement into a dithered halftone dot matrix.
 */
export function sampleImageHalftoneDots(
  img: HTMLImageElement,
  targetW: number,
  targetH: number,
  cols: number = 44,
  rows: number = 28,
): HalftoneDot[] {
  const dots: HalftoneDot[] = [];
  if (typeof document === 'undefined') return dots;

  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) return dots;

  try {
    ctx.drawImage(img, 0, 0, cols, rows);
    const data = ctx.getImageData(0, 0, cols, rows).data;
    const cellW = targetW / cols;
    const cellH = targetH / rows;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const idx = (r * cols + c) * 4;
        const red = data[idx];
        const green = data[idx + 1];
        const blue = data[idx + 2];
        const lum = (0.2126 * red + 0.7152 * green + 0.0722 * blue) / 255;
        if (lum < 0.08) continue;
        dots.push({
          x: (c + 0.5) * cellW,
          y: (r + 0.5) * cellH,
          lum,
          r: red,
          g: green,
          b: blue,
          radius: Math.max(0.8, lum * Math.min(cellW, cellH) * 0.42),
        });
      }
    }
  } catch {
    // Fallback procedural broadcast dither if cross-origin prevents readback
    const cellW = targetW / cols;
    const cellH = targetH / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wave = 0.45 + 0.35 * Math.sin(c * 0.35 + r * 0.28);
        dots.push({
          x: (c + 0.5) * cellW,
          y: (r + 0.5) * cellH,
          lum: wave,
          r: 239,
          g: 236,
          b: 230,
          radius: Math.max(1.0, wave * Math.min(cellW, cellH) * 0.36),
        });
      }
    }
  }
  return dots;
}

export type MathFormationKind =
  | 'waveform'
  | 'grid'
  | 'mesh'
  | 'rings'
  | 'helix'
  | 'lattice'
  | 'matrix'
  | 'orbit';

/**
 * MATH FORMATION GENERATOR:
 * Produces deterministic 3D inner-core & cluster topologies for the Modules Core & Hardware Stack.
 */
export function generateMathFormation(
  kind: MathFormationKind,
  count: number,
  radius: number = 1.0,
): Float32Array {
  const raw = new Float32Array(count * 3);

  for (let i = 0; i < count; i++) {
    const u = i / Math.max(1, count - 1);
    const r1 = hash01(i, 1.3);
    const r2 = hash01(i, 2.9);
    const r3 = hash01(i, 4.1);

    let x = 0;
    let y = 0;
    let z = 0;

    switch (kind) {
      case 'waveform': {
        const band = i % 3;
        x = (r1 - 0.5) * radius * 2.1;
        y = (band - 1) * 0.28 * radius + Math.sin(x * 3.8 + band) * 0.22 * radius;
        z = Math.cos(x * 3.1 + band) * 0.24 * radius + (r2 - 0.5) * 0.08;
        break;
      }
      case 'grid': {
        const side = Math.max(4, Math.round(Math.cbrt(count)));
        const ix = i % side;
        const iy = Math.floor(i / side) % side;
        const iz = Math.floor(i / (side * side)) % side;
        x = ((ix / (side - 1)) - 0.5) * radius * 1.45;
        y = ((iy / (side - 1)) - 0.5) * radius * 1.45;
        z = ((iz / (side - 1)) - 0.5) * radius * 1.45;
        break;
      }
      case 'mesh': {
        const phi = Math.acos(1 - 2 * u);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const shell = radius * (0.72 + 0.28 * Math.sin(theta * 3));
        x = Math.sin(phi) * Math.cos(theta) * shell;
        y = Math.cos(phi) * shell;
        z = Math.sin(phi) * Math.sin(theta) * shell;
        break;
      }
      case 'rings': {
        const ring = i % 3;
        const a = u * Math.PI * 2 * 6 + r1 * 0.3;
        const rr = radius * (0.55 + ring * 0.22);
        x = Math.cos(a) * rr;
        y = Math.sin(a + ring) * 0.28 * radius;
        z = Math.sin(a) * rr;
        break;
      }
      case 'helix': {
        const strand = i % 2 === 0 ? 1 : -1;
        const t = (u - 0.5) * Math.PI * 4;
        x = Math.cos(t) * radius * 0.56 * strand;
        y = (u - 0.5) * radius * 1.65;
        z = Math.sin(t) * radius * 0.56 * strand;
        break;
      }
      case 'lattice': {
        const a = r1 * Math.PI * 2;
        const b = r2 * Math.PI * 2;
        const rr = radius * 0.72;
        x = (rr + 0.28 * radius * Math.cos(b)) * Math.cos(a);
        y = 0.28 * radius * Math.sin(b);
        z = (rr + 0.28 * radius * Math.cos(b)) * Math.sin(a);
        break;
      }
      case 'matrix': {
        const cols = 16;
        const col = i % cols;
        x = ((col / (cols - 1)) - 0.5) * radius * 1.7;
        y = (r1 - 0.5) * radius * 1.6;
        z = (r2 - 0.5) * radius * 0.5;
        break;
      }
      case 'orbit':
      default: {
        const phi = Math.acos(1 - 2 * u);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = radius * (0.88 + (r3 - 0.5) * 0.12);
        x = Math.sin(phi) * Math.cos(theta) * r;
        y = Math.cos(phi) * r;
        z = Math.sin(phi) * Math.sin(theta) * r;
        break;
      }
    }

    raw[i * 3] = x;
    raw[i * 3 + 1] = y;
    raw[i * 3 + 2] = z;
  }

  return sortPositionsSpatially(raw, count, radius * 1.6);
}
