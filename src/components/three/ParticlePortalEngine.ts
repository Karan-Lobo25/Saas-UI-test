import * as THREE from 'three';
import { DIVE_PHYSICS, clamp01, easeInCubic, easeInOutQuart, remap } from '../../hooks/useDiveSpring';
import { detectSoftwareWebGL, disposeObject3D } from './webglSupport';

export interface ParticlePortalFrameParams {
  width: number;
  height: number;
  cx: number;
  cy: number;
  baseUnitPx: number;
  progress: number;
  irisRadiusPx: number;
  angles: number[];
  clockSec: number;
  pointerNdcX: number;
  pointerNdcY: number;
  pointerActive: number | boolean;
  showProgressArc: boolean;
  reducedMotion: boolean;
  hairlineRgba: [number, number, number, number];
}

function hash01(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453123;
  return x - Math.floor(x);
}

const BACKDROP_VERTEX_SHADER = /* glsl */ `
  void main() {
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BACKDROP_FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uCenterPx;
  uniform float uIrisRadiusPx;
  uniform float uDpr;
  uniform vec4 uHairlineColor;
  uniform float uHairlineFade;

  void main() {
    float dist = distance(gl_FragCoord.xy, uCenterPx);
    if (uIrisRadiusPx > 0.5) {
      float halfW = max(0.75, uDpr * 0.65);
      if (dist < uIrisRadiusPx - halfW) {
        discard;
      }
      vec3 bg = vec3(0.078431, 0.078431, 0.078431); // #141414 exact sRGB match
      if (dist <= uIrisRadiusPx + halfW && uHairlineFade > 0.01) {
        float rim = 1.0 - smoothstep(0.0, halfW, abs(dist - uIrisRadiusPx));
        vec3 col = mix(bg, uHairlineColor.rgb, rim * uHairlineColor.a * uHairlineFade);
        gl_FragColor = vec4(col, 1.0);
        return;
      }
      gl_FragColor = vec4(bg, 1.0);
      return;
    }
    gl_FragColor = vec4(0.078431, 0.078431, 0.078431, 1.0);
  }
`;

const PORTAL_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform float uDiveP;
  uniform float uTailFade;
  uniform float uPortalScale;
  uniform float uDpr;
  uniform float uBasePointSize;
  uniform float uRingAngles[3];
  uniform vec2 uPointerWorld;
  uniform float uPointerActive;
  uniform float uShowArc;
  uniform float uReducedMotion;

  // aMeta:
  //   x = role (0: Earth globe + ground nodes, 1: Broadcast Relay Satellites + downlink cone,
  //             2: Inclined SRT signal orbits, 3: Outer geostationary halo, 4: Starfield, 5: Hold Progress Arc)
  //   y = seed [0..1]
  //   z = angle / phase / sub-flag
  //   w = tealWeight [0..1]
  attribute vec4 aMeta;
  // aExtras:
  //   x = radiusFactor / beam distance / sat part scale
  //   y = orbitIdx / satIdx (0 = primary, 1 = secondary CubeSat)
  //   z = sizeJitter
  //   w = radialJitter / pulseFlag
  attribute vec4 aExtras;

  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vTangent;
  varying float vStretch;

  vec3 rotX(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x, v.y * c - v.z * s, v.y * s + v.z * c);
  }

  vec3 rotY(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x * c + v.z * s, v.y, -v.x * s + v.z * c);
  }

  vec3 rotZ(vec3 v, float a) {
    float c = cos(a);
    float s = sin(a);
    return vec3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
  }

  vec3 curl3(vec3 p, float t) {
    float x = p.x * 1.9 + t * 0.28;
    float y = p.y * 1.9 - t * 0.22;
    float z = p.z * 1.9 + t * 0.19;
    return vec3(
      cos(y * 2.1) * sin(z * 1.8) - cos(z * 2.3) * sin(x * 1.7),
      cos(z * 2.1) * sin(x * 1.8) - cos(x * 2.3) * sin(y * 1.7),
      cos(x * 2.1) * sin(y * 1.8) - cos(y * 2.3) * sin(z * 1.7)
    );
  }

  // Shared 3D constellation inclination + pointer hover tilt
  vec3 applyConstellationTilt(vec3 p3, float hoverWeight) {
    vec3 v = rotX(p3, 0.36 + uPointerWorld.y * 0.14 * hoverWeight);
    v = rotY(v, -0.22 - uPointerWorld.x * 0.16 * hoverWeight);
    return v;
  }

  void main() {
    float role = aMeta.x;
    float seed = aMeta.y;
    float baseAngle = aMeta.z;
    float tealWeight = aMeta.w;

    float extraX = aExtras.x;
    float extraY = aExtras.y;
    float sizeJitter = aExtras.z;
    float extraW = aExtras.w;

    float motionScale = 1.0 - uReducedMotion;
    float p = uProgress;
    float diveP = uDiveP;
    float diveEase = diveP * diveP * diveP;
    float hoverWeight = uPointerActive * (1.0 - smoothstep(0.15, 0.65, p)) * motionScale;

    vec3 pos = position;
    vec3 colBone = vec3(0.937, 0.925, 0.902);
    vec3 colWhite = vec3(1.0, 1.0, 1.0);
    vec3 colTeal = vec3(0.180, 0.949, 0.753);
    vec3 colSteel = vec3(0.76, 0.84, 0.90);

    vec3 color = mix(colBone, colTeal, tealWeight);
    float alpha = 0.85;
    float sizeMult = sizeJitter;
    vec3 tangWorld = vec3(1.0, 0.0, 0.0);
    float stretch = 1.0;

    if (role < 0.5) {
      // 0. EARTH GLOBE + EBOX / INPRINTING GROUND NODES
      float corePre = clamp(p / 0.35, 0.0, 1.0);
      float coreGrow = 1.0 + (corePre * corePre * corePre) * 0.65 + diveEase * 1.55;
      float spin = uTime * 0.16 * motionScale + p * 2.4;

      vec3 spun = rotY(pos, spin);
      // Axial Earth tilt (~23.4 deg)
      spun = rotZ(spun, 0.38);
      spun = applyConstellationTilt(spun, hoverWeight);

      // Subtle dive curl turbulence when plunging inward
      vec3 disp = curl3(spun * 1.5, uTime) * (0.065 * diveP) * motionScale;
      pos = (spun + disp) * coreGrow;

      // Ground node beacon pulse (extraW > 0.5 marks broadcast hub beacons)
      float isNode = step(0.5, extraW);
      float beaconPulse = 0.65 + 0.35 * sin(uTime * 3.1 + seed * 12.56);
      float depthDim = smoothstep(-0.62, 0.45, spun.z);

      color = mix(colBone, colTeal, tealWeight);
      if (isNode > 0.5) {
        color = mix(colTeal, colWhite, 0.25 * beaconPulse);
      }
      alpha = mix(0.24, 0.86, depthDim) * (isNode > 0.5 ? (0.85 + 0.15 * beaconPulse) : 1.0);
      alpha *= uTailFade * (1.0 - smoothstep(0.32, 0.52, p));
      sizeMult *= (isNode > 0.5 ? (1.28 + 0.32 * beaconPulse) : (0.78 + 0.38 * depthDim)) * (1.0 + 0.3 * diveP);
    } else if (role < 1.5) {
      // 1. 3D BROADCAST RELAY SATELLITES (bus + solar array wings + parabolic dish + downlink beam)
      float isSecondary = step(0.5, extraY);
      float isBeam = step(0.5, baseAngle); // baseAngle == 1 for downlink telemetry cone

      // Orbit in an inclined foreground-facing ring so satellite is always prominent
      float orbitR = isSecondary > 0.5 ? 1.30 : 1.02;
      float orbitSpeed = 0.16 * motionScale;
      float satTheta = (isSecondary > 0.5 ? 3.85 : 0.72) + uTime * orbitSpeed + uRingAngles[0] * 0.38;
      satTheta += diveEase * (isSecondary > 0.5 ? 2.4 : 2.9);

      vec3 radial = vec3(cos(satTheta), sin(satTheta), 0.0);
      vec3 tang = vec3(-sin(satTheta), cos(satTheta), 0.0);
      vec3 normal = vec3(0.0, 0.0, 1.0);

      // Rotate local satellite around radial axis (+Y) so solar wing planes catch a crisp 3/4 view
      float bankAngle = (isSecondary > 0.5 ? -0.62 : 0.56) + sin(uTime * 0.6 + isSecondary * 2.0) * 0.06 * motionScale;
      vec3 localPos = rotY(pos, bankAngle);
      // Slight pitch of solar panels toward viewer
      localPos = rotX(localPos, 0.24);

      float satScale = 1.0 + diveEase * 1.45;
      float rExpanded = orbitR * (1.0 + 2.85 * diveEase);

      vec3 pOrbit = radial * rExpanded + (tang * localPos.x + radial * localPos.y + normal * localPos.z) * satScale;
      vec3 tilted = applyConstellationTilt(pOrbit, hoverWeight);
      tilted.z += diveEase * (1.6 + seed * 0.9);
      pos = tilted;

      vec3 tOrbit = applyConstellationTilt(tang, hoverWeight);
      tangWorld = normalize(tOrbit + vec3(0.0001));

      if (isBeam > 0.5) {
        // Animated telemetry wave packets streaming down from dish toward Earth
        float pulsePos = fract(seed - uTime * 1.15 * motionScale);
        float beamGate = smoothstep(0.0, 0.18, pulsePos) * smoothstep(1.0, 0.65, pulsePos);
        color = mix(colTeal, colWhite, 0.25 * beamGate);
        alpha = (0.16 + 0.78 * beamGate) * uTailFade * (1.0 - smoothstep(0.55, 0.85, p));
        sizeMult *= 0.85 + 0.55 * beamGate;
      } else {
        float shimmer = 0.86 + 0.14 * sin(uTime * 2.4 + seed * 18.0);
        // Subtle metallic solar panel tint vs crisp bone-white bus vs teal telemetry beacons
        color = tealWeight > 0.7
          ? colTeal
          : mix(colWhite, colSteel, tealWeight * 1.4);
        alpha = (isSecondary > 0.5 ? 0.72 : 0.92) * shimmer * uTailFade;
        sizeMult *= (1.0 + 0.25 * diveP);
      }
      stretch = 1.0 + diveP * 1.65;
    } else if (role < 3.5) {
      // 2 & 3. INCLINED SRT SIGNAL ORBITS + HIGH-SPEED TELEMETRY PACKETS
      int rIdx = role < 2.5 ? (extraY < 0.5 ? 0 : 1) : 2;
      float rAngle = rIdx == 0 ? uRingAngles[0] : (rIdx == 1 ? uRingAngles[1] : uRingAngles[2]);
      float normR = float(rIdx + 1) / 3.0;
      float dir = rIdx == 1 ? -1.0 : 1.0;

      float spiralTwist = normR * diveP * 2.4 * dir;
      float theta = baseAngle + rAngle + spiralTwist;
      float diveScale = 1.0 + 3.0 * diveEase;
      float r = extraX * diveScale + extraW * (1.0 + diveP * 1.3);

      vec3 orbitPt = vec3(cos(theta) * r, sin(theta) * r, 0.0);
      vec3 orbitTan = vec3(-sin(theta) * dir, cos(theta) * dir, 0.0);

      // Give each orbital track its own 3D inclination plane
      if (rIdx == 0) {
        // Primary satellite orbital ring (matches role 1 plane)
        orbitPt = applyConstellationTilt(orbitPt, hoverWeight);
        orbitTan = applyConstellationTilt(orbitTan, hoverWeight);
      } else if (rIdx == 1) {
        // Polar / Sun-Synchronous SRT relay track
        orbitPt = rotY(rotX(orbitPt, 0.78), 1.12);
        orbitPt = applyConstellationTilt(orbitPt, hoverWeight);
        orbitTan = rotY(rotX(orbitTan, 0.78), 1.12);
        orbitTan = applyConstellationTilt(orbitTan, hoverWeight);
      } else {
        // Outer Geostationary broadcast horizon ring
        orbitPt = rotX(rotY(orbitPt, 0.18), -0.46);
        orbitPt = applyConstellationTilt(orbitPt, hoverWeight);
        orbitTan = rotX(rotY(orbitTan, 0.18), -0.46);
        orbitTan = applyConstellationTilt(orbitTan, hoverWeight);
      }

      orbitPt.z += diveEase * (1.2 + seed * 1.7) * (0.4 + normR * 0.6);
      pos = orbitPt;
      tangWorld = normalize(orbitTan + vec3(0.0001));

      // Traveling signal packet highlights
      float packet = pow(max(0.0, sin(theta * 5.0 - uTime * 2.6 * dir)), 6.0);
      float isNode = step(0.75, tealWeight);
      stretch = 1.0 + diveP * 2.1 + packet * 1.35;

      color = mix(colBone, colTeal, max(tealWeight, packet * 0.85));
      alpha = (0.34 + 0.42 * packet + 0.24 * isNode) * (1.0 - normR * 0.12) * uTailFade;
      sizeMult *= 0.86 + 0.35 * packet + 0.3 * diveP;
    } else if (role < 4.5) {
      // 4. DEEP SPACE STARFIELD & TELEMETRY COORDINATE GRID
      float dotScale = 1.0 + diveEase * 2.25;
      vec3 drift = curl3(pos, uTime * 0.65) * (0.03 + 0.2 * diveP) * motionScale;
      pos = applyConstellationTilt(pos * dotScale + drift, hoverWeight * 0.6);
      pos.z += diveEase * (0.9 + seed * 1.7);

      color = mix(colBone, colTeal, tealWeight * 0.8);
      alpha = (0.24 + 0.44 * diveP) * uTailFade;
      sizeMult *= 0.78 + 0.52 * diveP;
    } else {
      // 5. CIRCULAR HOLD PROGRESS ARC AROUND EXPANDING IRIS
      float arcU = seed;
      float visible = uShowArc * step(0.005, p) * step(arcU, p) * (1.0 - step(0.995, p));
      float theta = arcU * 6.2831853;
      float corePre = clamp(p / 0.35, 0.0, 1.0);
      float arcR = 0.58 * (1.0 + (corePre * corePre * corePre) * 0.65) + 0.06;
      pos = vec3(sin(theta) * arcR, cos(theta) * arcR, 0.25);
      tangWorld = normalize(vec3(cos(theta), -sin(theta), 0.0));
      stretch = 1.65;
      color = colTeal;
      alpha = 0.96 * visible * uTailFade;
      sizeMult = 1.15 * visible;
    }

    // Localized magnetic cursor signal ripple (subtle, enhances without distorting satellite silhouette)
    if (hoverWeight > 0.01 && role > 1.5 && role < 4.5) {
      vec2 dVec = pos.xy - uPointerWorld;
      float dist = length(dVec);
      float influence = exp(-dist * dist * 2.2) * hoverWeight;
      vec2 swirl = vec2(-dVec.y, dVec.x) * 0.14 + normalize(dVec + vec2(0.001)) * 0.07;
      pos.xy += swirl * influence * (0.45 + seed * 0.45);
      color = mix(color, colTeal, influence * 0.7);
      alpha = min(1.0, alpha + influence * 0.28);
    }

    pos *= uPortalScale;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    // Project 3D world tangent accurately into screen-space 2D tangent for streak alignment
    vec4 mvTang = modelViewMatrix * vec4(pos + tangWorld * 0.025, 1.0);
    vec4 clipTang = projectionMatrix * mvTang;
    vec2 ndcPos = gl_Position.xy / max(0.0001, gl_Position.w);
    vec2 ndcTang = clipTang.xy / max(0.0001, clipTang.w);
    vec2 screenTang = ndcTang - ndcPos;
    vTangent = length(screenTang) > 0.00001 ? normalize(screenTang) : vec2(1.0, 0.0);

    float depthScale = 4.2 / max(-mvPos.z, 0.8);
    gl_PointSize = clamp(uBasePointSize * sizeMult * stretch * depthScale * uDpr, 1.25 * uDpr, 10.5 * uDpr);

    vColor = color;
    vAlpha = alpha;
    vStretch = stretch;
  }
`;

const PORTAL_FRAGMENT_SHADER = /* glsl */ `
  uniform vec2 uCenterPx;
  uniform float uIrisRadiusPx;

  varying vec3 vColor;
  varying float vAlpha;
  varying vec2 vTangent;
  varying float vStretch;

  void main() {
    if (vAlpha <= 0.008) discard;

    // Mask out particles cleanly inside the expanding iris cutout
    if (uIrisRadiusPx > 0.5) {
      if (distance(gl_FragCoord.xy, uCenterPx) < uIrisRadiusPx) {
        discard;
      }
    }

    vec2 uv = gl_PointCoord - 0.5;
    vec2 p = vec2(uv.x, -uv.y);
    vec2 t = normalize(vTangent + vec2(0.0001));
    vec2 n = vec2(-t.y, t.x);
    float along = dot(p, t) / max(1.0, vStretch);
    float across = dot(p, n);
    float d = length(vec2(along, across));
    if (d > 0.5) discard;

    float disc = smoothstep(0.5, 0.08, d);
    gl_FragColor = vec4(vColor, disc * vAlpha);
  }
`;

interface PortalBuffers {
  positions: Float32Array;
  meta: Float32Array;
  extras: Float32Array;
  count: number;
}

function pushParticle(
  positions: number[],
  meta: number[],
  extras: number[],
  x: number,
  y: number,
  z: number,
  role: number,
  seed: number,
  metaZ: number,
  tealWeight: number,
  extraX: number,
  extraY: number,
  sizeJitter: number,
  extraW: number,
) {
  positions.push(x, y, z);
  meta.push(role, seed, metaZ, tealWeight);
  extras.push(extraX, extraY, sizeJitter, extraW);
}

function addSatelliteAssembly(
  positions: number[],
  meta: number[],
  extras: number[],
  satIdx: number,
  scale: number,
  dense: boolean,
) {
  const pushSat = (
    lx: number,
    ly: number,
    lz: number,
    seed: number,
    isBeam: number,
    teal: number,
    size: number,
  ) => {
    pushParticle(
      positions,
      meta,
      extras,
      lx * scale,
      ly * scale,
      lz * scale,
      1, // role = satellite
      seed,
      isBeam,
      teal,
      scale,
      satIdx,
      size,
      0,
    );
  };

  let pIdx = satIdx * 10000;

  // A. Central Octagonal/Box Bus Hull (crisp edges + structural ribs)
  const bw = 0.085;
  const bh = 0.082;
  const bd = 0.085;
  const corners = [
    [-bw, -bh, -bd],
    [bw, -bh, -bd],
    [bw, bh, -bd],
    [-bw, bh, -bd],
    [-bw, -bh, bd],
    [bw, -bh, bd],
    [bw, bh, bd],
    [-bw, bh, bd],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];
  const edgePts = dense ? 22 : 12;
  for (const [a, b] of edges) {
    for (let s = 0; s <= edgePts; s++) {
      const t = s / edgePts;
      const x = corners[a][0] + (corners[b][0] - corners[a][0]) * t;
      const y = corners[a][1] + (corners[b][1] - corners[a][1]) * t;
      const z = corners[a][2] + (corners[b][2] - corners[a][2]) * t;
      pushSat(x, y, z, hash01(pIdx++, 1.1), 0, 0.05, 1.08);
    }
  }
  // Bus face telemetry cluster & active transponder core
  const busFill = dense ? 240 : 110;
  for (let i = 0; i < busFill; i++) {
    const u = (hash01(i, 2.3) - 0.5) * 2;
    const v = (hash01(i, 3.7) - 0.5) * 2;
    const w = (hash01(i, 4.9) - 0.5) * 2;
    const isCoreSensor = Math.abs(u) < 0.45 && Math.abs(v) < 0.45 && w > 0.35;
    pushSat(
      u * bw * 0.92,
      v * bh * 0.92,
      w * bd * 0.92,
      hash01(pIdx++, 1.3),
      0,
      isCoreSensor ? 1.0 : 0.14,
      isCoreSensor ? 1.35 : 0.82,
    );
  }

  // B. Dual Solar Array Wings (left -X and right +X with outer frame, yoke truss, and cell grid)
  const wingInner = 0.135;
  const wingOuter = 0.42;
  const wingHalfDepth = 0.095;
  const cols = 6;
  const rows = 3;

  for (const side of [-1, 1]) {
    // Yoke truss struts connecting bus to wing frame
    const strutPts = dense ? 14 : 8;
    for (const zOff of [-0.045, 0.045]) {
      for (let s = 0; s <= strutPts; s++) {
        const t = s / strutPts;
        const x = side * (bw + (wingInner - bw) * t);
        const z = zOff * (0.4 + 0.6 * t);
        pushSat(x, 0, z, hash01(pIdx++, 2.1), 0, 0.15, 0.95);
      }
    }

    // Horizontal grid lines (rows + 1)
    const wingLinePtsX = dense ? 34 : 18;
    for (let r = 0; r <= rows; r++) {
      const z = -wingHalfDepth + (r / rows) * (wingHalfDepth * 2);
      const isOuterBorder = r === 0 || r === rows;
      for (let s = 0; s <= wingLinePtsX; s++) {
        const t = s / wingLinePtsX;
        const x = side * (wingInner + (wingOuter - wingInner) * t);
        pushSat(
          x,
          0,
          z,
          hash01(pIdx++, 2.5),
          0,
          isOuterBorder ? 0.08 : 0.35,
          isOuterBorder ? 1.05 : 0.78,
        );
      }
    }

    // Vertical cell dividers (cols + 1)
    const wingLinePtsZ = dense ? 16 : 9;
    for (let c = 0; c <= cols; c++) {
      const x = side * (wingInner + (c / cols) * (wingOuter - wingInner));
      const isOuterBorder = c === 0 || c === cols;
      for (let s = 0; s <= wingLinePtsZ; s++) {
        const t = s / wingLinePtsZ;
        const z = -wingHalfDepth + t * (wingHalfDepth * 2);
        pushSat(
          x,
          0,
          z,
          hash01(pIdx++, 2.9),
          0,
          isOuterBorder ? 0.08 : 0.35,
          isOuterBorder ? 1.05 : 0.78,
        );
      }
    }

    // Fine interior photovoltaic cell dots
    const cellFill = dense ? 190 : 80;
    for (let i = 0; i < cellFill; i++) {
      const x = side * (wingInner + hash01(i + side * 99, 5.1) * (wingOuter - wingInner));
      const z = (hash01(i + side * 99, 6.3) - 0.5) * wingHalfDepth * 1.9;
      pushSat(x, 0, z, hash01(pIdx++, 3.3), 0, 0.42, 0.62);
    }
  }

  // C. Parabolic High-Gain Dish Antenna (pointing toward -Y = radially inward to Earth)
  const dishMaxR = 0.115;
  const dishNeckY = -0.105;
  const dishDepth = 0.048;
  const dishRings = [0.38, 0.7, 1.0];
  for (let rIdx = 0; rIdx < dishRings.length; rIdx++) {
    const rNorm = dishRings[rIdx];
    const r = dishMaxR * rNorm;
    const y = dishNeckY - dishDepth * (rNorm * rNorm);
    const ringPts = dense ? Math.round(18 + rIdx * 16) : Math.round(10 + rIdx * 8);
    for (let s = 0; s < ringPts; s++) {
      const a = (s / ringPts) * Math.PI * 2;
      pushSat(
        Math.cos(a) * r,
        y,
        Math.sin(a) * r,
        hash01(pIdx++, 4.1),
        0,
        rIdx === 2 ? 0.12 : 0.55,
        rIdx === 2 ? 1.04 : 0.85,
      );
    }
  }
  // 8 radial dish ribs + tripod feed horn pointing to focal emitter
  const ribPts = dense ? 11 : 6;
  for (let rib = 0; rib < 8; rib++) {
    const a = (rib / 8) * Math.PI * 2;
    for (let s = 1; s <= ribPts; s++) {
      const rn = s / ribPts;
      const r = dishMaxR * rn;
      const y = dishNeckY - dishDepth * (rn * rn);
      pushSat(Math.cos(a) * r, y, Math.sin(a) * r, hash01(pIdx++, 4.5), 0, 0.2, 0.82);
    }
  }
  // Feed horn spire & bright #2EF2C0 focal transmitter node
  const spirePts = dense ? 14 : 8;
  for (let s = 0; s <= spirePts; s++) {
    const t = s / spirePts;
    pushSat(0, dishNeckY - 0.095 * t, 0, hash01(pIdx++, 4.9), 0, t > 0.65 ? 1.0 : 0.3, t > 0.7 ? 1.45 : 0.9);
  }

  // D. Top Telemetry Omni-Mast (+Y)
  const mastPts = dense ? 14 : 8;
  for (let s = 0; s <= mastPts; s++) {
    const t = s / mastPts;
    pushSat(
      0,
      bh + t * 0.11,
      0,
      hash01(pIdx++, 5.3),
      0,
      t > 0.78 ? 1.0 : 0.25,
      t > 0.8 ? 1.35 : 0.88,
    );
  }

  // E. Animated #2EF2C0 Downlink Signal Cone (streaming from dish feed horn toward Earth surface)
  const rays = dense ? 10 : 6;
  const ptsPerRay = dense ? 28 : 15;
  const beamStart = -0.20;
  const beamEnd = -0.50;
  for (let ray = 0; ray < rays; ray++) {
    const a = (ray / rays) * Math.PI * 2;
    const coneSpread = ray === 0 ? 0.0 : 0.11;
    for (let s = 0; s < ptsPerRay; s++) {
      const t = s / Math.max(1, ptsPerRay - 1);
      const y = beamStart + (beamEnd - beamStart) * t;
      const spread = coneSpread * t;
      pushSat(
        Math.cos(a) * spread,
        y,
        Math.sin(a) * spread,
        t, // seed = normalized distance along beam for traveling pulse wave!
        1, // isBeam = 1
        1.0,
        0.92,
      );
    }
  }
}

function buildPortalBuffers(isMobile: boolean): PortalBuffers {
  const positions: number[] = [];
  const meta: number[] = [];
  const extras: number[] = [];

  // 0. EARTH GLOBE (lat/lon orbital wireframe + dense globe shell + 24 Ground Broadcast Nodes)
  const earthR = 0.49;
  const latBands = isMobile ? 5 : 9;
  for (let b = 1; b < latBands; b++) {
    const phi = (b / latBands) * Math.PI;
    const rRing = Math.sin(phi) * earthR;
    const y = Math.cos(phi) * earthR;
    const pts = isMobile ? Math.round(14 + Math.sin(phi) * 20) : Math.round(24 + Math.sin(phi) * 40);
    const isEquator = b === Math.floor(latBands / 2);
    for (let i = 0; i < pts; i++) {
      const theta = (i / pts) * Math.PI * 2;
      pushParticle(
        positions,
        meta,
        extras,
        Math.cos(theta) * rRing,
        y,
        Math.sin(theta) * rRing,
        0, // role = Earth
        hash01(i + b * 31, 1.1),
        theta,
        isEquator ? 0.85 : 0.1,
        earthR,
        0,
        isEquator ? 1.05 : 0.78,
        0,
      );
    }
  }

  // Longitude meridians
  const lonCount = isMobile ? 6 : 12;
  const lonPts = isMobile ? 22 : 42;
  for (let m = 0; m < lonCount; m++) {
    const lon = (m / lonCount) * Math.PI;
    for (let i = 0; i < lonPts; i++) {
      const a = (i / lonPts) * Math.PI * 2;
      const x = Math.cos(a) * Math.cos(lon) * earthR;
      const y = Math.sin(a) * earthR;
      const z = Math.cos(a) * Math.sin(lon) * earthR;
      pushParticle(
        positions,
        meta,
        extras,
        x,
        y,
        z,
        0,
        hash01(i + m * 47, 1.7),
        a,
        0.12,
        earthR,
        0,
        0.74,
        0,
      );
    }
  }

  // Fibonacci surface fill + 24 Global Inprinting / EBox Node Beacons
  const surfacePts = isMobile ? 680 : 1850;
  for (let i = 0; i < surfacePts; i++) {
    const u = (i + 0.5) / surfacePts;
    const phi = Math.acos(1 - 2 * u);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;
    // Cluster slightly along continental-style bands via deterministic harmonic mask
    const patch =
      Math.sin(phi * 3.1 + 0.4) * Math.cos(theta * 2.3 - 0.8) +
      0.5 * Math.cos(phi * 5.2 - theta * 3.1);
    const isLand = patch > 0.15;
    const isBeacon = i % Math.max(1, Math.floor(surfacePts / 24)) === 0;
    const r = earthR * (isBeacon ? 1.02 : 0.985 + hash01(i, 2.9) * 0.02);

    pushParticle(
      positions,
      meta,
      extras,
      Math.sin(phi) * Math.cos(theta) * r,
      Math.cos(phi) * r,
      Math.sin(phi) * Math.sin(theta) * r,
      0,
      hash01(i, 3.1),
      theta,
      isBeacon ? 1.0 : isLand ? 0.36 : 0.04,
      r,
      0,
      isBeacon ? 1.35 : isLand ? 0.92 : 0.56,
      isBeacon ? 1.0 : 0.0,
    );
  }

  // 1. PRIMARY & SECONDARY 3D BROADCAST RELAY SATELLITES
  addSatelliteAssembly(positions, meta, extras, 0, 1.0, !isMobile);
  addSatelliteAssembly(positions, meta, extras, 1, 0.52, false);

  // 2 & 3. THREE 3D SRT ORBITAL TRACKS (Primary inclined, Polar SSO, Outer Geostationary)
  const orbitConfigs = [
    { role: 2, orbitIdx: 0, radius: 1.02, count: isMobile ? 480 : 1150, segments: 16 },
    { role: 2, orbitIdx: 1, radius: 0.84, count: isMobile ? 380 : 900, segments: 14 },
    { role: 3, orbitIdx: 2, radius: 1.34, count: isMobile ? 420 : 1020, segments: 20 },
  ];

  for (const cfg of orbitConfigs) {
    for (let i = 0; i < cfg.count; i++) {
      const seg = i % cfg.segments;
      const withinSeg = hash01(i, 5.3 + cfg.orbitIdx);
      const segStart = (seg / cfg.segments) * Math.PI * 2;
      const segSpan = ((Math.PI * 2) / cfg.segments) * 0.72;
      const angle = segStart + withinSeg * segSpan;
      const isTelemetryNode = hash01(i, 8.9 + cfg.orbitIdx) > 0.84;

      pushParticle(
        positions,
        meta,
        extras,
        Math.cos(angle) * cfg.radius,
        Math.sin(angle) * cfg.radius,
        0,
        cfg.role,
        hash01(i, 3.7 + cfg.orbitIdx),
        angle,
        isTelemetryNode ? 1.0 : hash01(i, 11.7) * 0.22,
        cfg.radius,
        cfg.orbitIdx,
        isTelemetryNode ? 1.24 : 0.72 + hash01(i, 6.7) * 0.4,
        (hash01(i, 9.5 + cfg.orbitIdx) - 0.5) * 0.06,
      );
    }
  }

  // 4. DEEP SPACE STARFIELD & TELEMETRY RETICLE FIELD
  const starCount = isMobile ? 540 : 1300;
  for (let i = 0; i < starCount; i++) {
    const r = 0.72 + Math.pow(hash01(i, 13.1), 0.8) * 1.65;
    const angle = hash01(i, 15.7) * Math.PI * 2;
    const z = (hash01(i, 17.3) - 0.5) * 0.7;
    pushParticle(
      positions,
      meta,
      extras,
      Math.cos(angle) * r,
      Math.sin(angle) * r,
      z,
      4,
      hash01(i, 19.1),
      angle,
      hash01(i, 21.3) > 0.8 ? 1.0 : 0.1,
      r,
      0,
      0.64 + hash01(i, 23.7) * 0.52,
      0,
    );
  }

  // 5. HOLD PROGRESS SWEEP ARC AROUND CORE
  const arcCount = isMobile ? 160 : 320;
  for (let i = 0; i < arcCount; i++) {
    const u = i / Math.max(1, arcCount - 1);
    pushParticle(
      positions,
      meta,
      extras,
      0,
      0,
      0,
      5,
      u,
      u * Math.PI * 2,
      1.0,
      0.58,
      0,
      1.1,
      0,
    );
  }

  return {
    positions: new Float32Array(positions),
    meta: new Float32Array(meta),
    extras: new Float32Array(extras),
    count: positions.length / 3,
  };
}

export class ParticlePortalEngine {
  readonly isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private backdropMat: THREE.ShaderMaterial;
  private portalMat: THREE.ShaderMaterial;
  private points: THREE.Points;
  private dpr: number;
  private currentW = 0;
  private currentH = 0;
  private disposed = false;
  private busy = false;
  private syncTimerId = 0;
  private contextLost = false;
  private onContextLostCb?: () => void;
  private onContextLostHandler: (e: Event) => void;

  constructor(canvas: HTMLCanvasElement, onContextLost?: () => void) {
    this.isSoftwareGl = detectSoftwareWebGL();
    this.onContextLostCb = onContextLost;
    this.dpr = this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setClearColor(0x141414, 0);

    this.onContextLostHandler = (e: Event) => {
      e.preventDefault();
      this.contextLost = true;
      this.onContextLostCb?.();
    };
    canvas.addEventListener('webglcontextlost', this.onContextLostHandler);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 1, 0.1, 40);
    this.camera.position.set(0, 0, 4.2);

    // 1. Fullscreen backdrop quad with clean transparent iris punch-out
    const backdropGeo = new THREE.PlaneGeometry(2, 2);
    this.backdropMat = new THREE.ShaderMaterial({
      uniforms: {
        uCenterPx: { value: new THREE.Vector2(320, 320) },
        uIrisRadiusPx: { value: 0 },
        uDpr: { value: this.dpr },
        uHairlineColor: { value: new THREE.Vector4(0.937, 0.925, 0.902, 0.2) },
        uHairlineFade: { value: 1 },
      },
      vertexShader: BACKDROP_VERTEX_SHADER,
      fragmentShader: BACKDROP_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const backdropMesh = new THREE.Mesh(backdropGeo, this.backdropMat);
    backdropMesh.frustumCulled = false;
    backdropMesh.renderOrder = 0;
    this.scene.add(backdropMesh);

    // 2. GPU Particle Broadcast Satellite & Earth Field
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    const buffers = buildPortalBuffers(isMobile);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(buffers.positions, 3));
    geo.setAttribute('aMeta', new THREE.BufferAttribute(buffers.meta, 4));
    geo.setAttribute('aExtras', new THREE.BufferAttribute(buffers.extras, 4));

    this.portalMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uDiveP: { value: 0 },
        uTailFade: { value: 1 },
        uPortalScale: { value: 1 },
        uDpr: { value: this.dpr },
        uBasePointSize: { value: isMobile ? 2.45 : 2.25 },
        uRingAngles: { value: [0, 0.8, 1.9] },
        uPointerWorld: { value: new THREE.Vector2(0, 0) },
        uPointerActive: { value: 0 },
        uShowArc: { value: 0 },
        uReducedMotion: { value: 0 },
        uCenterPx: { value: new THREE.Vector2(320, 320) },
        uIrisRadiusPx: { value: 0 },
      },
      vertexShader: PORTAL_VERTEX_SHADER,
      fragmentShader: PORTAL_FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.points = new THREE.Points(geo, this.portalMat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 1;
    this.scene.add(this.points);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  render(params: ParticlePortalFrameParams): void {
    if (this.disposed || this.contextLost) return;
    if (params.width <= 0 || params.height <= 0) return;

    if (this.isSoftwareGl && this.busy) {
      return;
    }

    if (this.currentW !== params.width || this.currentH !== params.height) {
      this.currentW = params.width;
      this.currentH = params.height;
      this.camera.aspect = params.width / params.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(params.width, params.height, false);
    }

    const p = clamp01(params.progress);
    const diveP = remap(p, 0.15, 0.85);
    const tailFade = 1 - remap(p, 0.85, 1.0);

    const fragCenterX = params.cx * this.dpr;
    const fragCenterY = (params.height - params.cy) * this.dpr;
    const irisRadiusPhysical = params.irisRadiusPx * this.dpr;

    this.backdropMat.uniforms.uCenterPx.value.set(fragCenterX, fragCenterY);
    this.backdropMat.uniforms.uIrisRadiusPx.value = irisRadiusPhysical;
    this.backdropMat.uniforms.uHairlineColor.value.set(
      params.hairlineRgba[0],
      params.hairlineRgba[1],
      params.hairlineRgba[2],
      params.hairlineRgba[3],
    );
    this.backdropMat.uniforms.uHairlineFade.value = tailFade;

    const worldH = 2 * Math.tan(THREE.MathUtils.degToRad(42 * 0.5)) * this.camera.position.z;
    const pxToWorld = worldH / Math.max(1, params.height);
    const worldCenterX = (params.cx - params.width * 0.5) * pxToWorld;
    const worldCenterY = -(params.cy - params.height * 0.5) * pxToWorld;

    this.points.position.set(worldCenterX, worldCenterY, 0);

    const portalScale = Math.max(0.55, (params.baseUnitPx * pxToWorld) / 3.15);

    this.portalMat.uniforms.uTime.value = params.clockSec;
    this.portalMat.uniforms.uProgress.value = p;
    this.portalMat.uniforms.uDiveP.value = diveP;
    this.portalMat.uniforms.uTailFade.value = tailFade;
    this.portalMat.uniforms.uPortalScale.value = portalScale;
    this.portalMat.uniforms.uRingAngles.value[0] = params.angles[0] ?? 0;
    this.portalMat.uniforms.uRingAngles.value[1] = params.angles[1] ?? 0.8;
    this.portalMat.uniforms.uRingAngles.value[2] = params.angles[2] ?? 1.9;
    this.portalMat.uniforms.uPointerWorld.value.set(
      (params.pointerNdcX * params.width * 0.5 * pxToWorld - worldCenterX) / portalScale,
      (params.pointerNdcY * params.height * 0.5 * pxToWorld - worldCenterY) / portalScale,
    );
    this.portalMat.uniforms.uPointerActive.value =
      typeof params.pointerActive === 'number'
        ? clamp01(params.pointerActive)
        : params.pointerActive
          ? 1
          : 0;
    this.portalMat.uniforms.uShowArc.value = params.showProgressArc ? 1 : 0;
    this.portalMat.uniforms.uReducedMotion.value = params.reducedMotion ? 1 : 0;
    this.portalMat.uniforms.uCenterPx.value.set(fragCenterX, fragCenterY);
    this.portalMat.uniforms.uIrisRadiusPx.value = irisRadiusPhysical;

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.busy = true;
      this.afterDraw(() => {
        this.busy = false;
      });
    }
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.syncTimerId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.syncTimerId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.syncTimerId = window.setTimeout(cb, 80);
      }
    };
    this.syncTimerId = window.setTimeout(poll, 5);
  }

  dispose(): void {
    this.disposed = true;
    clearTimeout(this.syncTimerId);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLostHandler);
    disposeObject3D(this.scene);
    this.renderer.dispose();
  }
}

export function getHeroPortalIrisRadius(p: number, width: number, height: number): number {
  const irisP = remap(p, 0.35, 1.0);
  if (irisP <= 0.001) return 0;
  return easeInOutQuart(irisP) * (Math.hypot(width, height) * 0.55);
}

export function getCoreGlowSample(p: number): number {
  return easeInCubic(remap(p, 0, 0.35));
}
