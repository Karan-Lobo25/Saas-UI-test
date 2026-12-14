import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as THREE from 'three';
import { detectSoftwareWebGL, disposeObject3D } from '../components/three/webglSupport';
import { isTouchDevice, prefersReducedMotion } from '../utils/motion';
import { PARTICLE_TOKENS, REDUCE_EFFECTS_STORAGE_KEY, hash01 } from './tokens';

export type DegradeTier = 0 | 1 | 2;

export interface FormationRegistration {
  id: string;
  count: number;
}

export interface BurstSpec {
  x: number;
  y: number;
  count: number;
  spreadSpeed: number;
  dirX?: number;
  dirY?: number;
  lifeMs: number;
  sizePx?: number;
  color?: 'offWhite' | 'nearBlack' | 'teal';
  opacity?: number;
  gravityY?: number;
}

export interface ParticleDirectorApi {
  effectsDisabled: boolean;
  userReduceEffects: boolean;
  toggleReduceEffects: () => void;
  degradeTier: DegradeTier;
  budgetLimit: number;
  totalActiveParticles: number;
  webglSupported: boolean;
  activeFormations: string[];
  /** Register/unregister a local canvas or formation against the global 20k/6k budget */
  registerFormation: (id: string, count: number) => void;
  unregisterFormation: (id: string) => void;
  /** Request particle burst (button hover/click, FAQ +, section wipe) */
  emitBurst: (spec: BurstSpec) => void;
  /** Short horizontal sweep wipe across a section boundary */
  emitSectionWipe: (yViewport: number, isDarkBoundary: boolean) => void;
  /** Request headline particle assembly (e.g. after Hero dive completion) */
  triggerHeadline: (targetId: string) => void;
  subscribeHeadlineTrigger: (targetId: string, cb: () => void) => () => void;
}

const NOOP_API: ParticleDirectorApi = {
  effectsDisabled: true,
  userReduceEffects: false,
  toggleReduceEffects: () => {},
  degradeTier: 0,
  budgetLimit: PARTICLE_TOKENS.budget.maxDesktop,
  totalActiveParticles: 0,
  webglSupported: false,
  activeFormations: [],
  registerFormation: () => {},
  unregisterFormation: () => {},
  emitBurst: () => {},
  emitSectionWipe: () => {},
  triggerHeadline: () => {},
  subscribeHeadlineTrigger: () => () => {},
};

const ParticleDirectorContext = createContext<ParticleDirectorApi>(NOOP_API);

export function useParticleDirector(): ParticleDirectorApi {
  return useContext(ParticleDirectorContext);
}

/**
 * Reusable GLSL morph interpolation block shared across formations:
 * - 20% / 20% dwell plateau + middle 60% morph
 * - per-particle stagger [0..0.35]
 * - smootherstep t^3(t(6t-15)+10)
 * - curl-noise mid-flight arc
 */
export const SHARED_MORPH_GLSL = /* glsl */ `
  float particleSmootherstep(float t) {
    float x = clamp(t, 0.0, 1.0);
    return x * x * x * (x * (x * 6.0 - 15.0) + 10.0);
  }

  float particleMorphProgress(float rawBlend, float stagger) {
    float activeT = clamp((rawBlend - 0.20) / 0.60, 0.0, 1.0);
    float localT = clamp((activeT - stagger) / 0.65, 0.0, 1.0);
    return particleSmootherstep(localT);
  }

  vec3 particleCurl3(vec3 p, float time) {
    float x = p.x * 1.45 + time * 0.22;
    float y = p.y * 1.45 - time * 0.18;
    float z = p.z * 1.45 + time * 0.16;
    return vec3(
      cos(y * 2.1) * sin(z * 1.9) - cos(z * 2.3) * sin(x * 1.7),
      cos(z * 2.1) * sin(x * 1.9) - cos(x * 2.3) * sin(y * 1.7),
      cos(x * 2.1) * sin(y * 1.9) - cos(y * 2.3) * sin(z * 1.7)
    );
  }
`;

const OVERLAY_VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  uniform float uDpr;
  uniform vec2 uViewport;
  uniform vec2 uPointer;
  uniform float uScrollY;
  uniform float uReducedMotion;
  uniform vec4 uDarkBands[4]; // (top, bottom, active, 0) in viewport px
  uniform vec4 uFooterBand;   // (top, bottom, active, 0) in viewport px

  attribute vec3 aTarget;     // destination / velocity
  attribute vec4 aMeta;       // x: mode (0=trail,1=ambient,2=footerWave,3=transient), y: startTime, z: lifeSec, w: seed
  attribute vec4 aStyle;      // x: sizePx, y: opacity, z: gravityY, w: colorIdx (0=offWhite, 1=nearBlack, 2=teal)

  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    float mode = aMeta.x;
    float seed = aMeta.w;
    vec2 posPx = position.xy;
    float alpha = aStyle.y;
    float sizePx = aStyle.x;

    // Color lookup from shared design tokens
    vec3 colOffWhite  = vec3(0.937, 0.925, 0.902); // #EFECE6
    vec3 colNearBlack = vec3(0.078, 0.078, 0.078); // #141414
    vec3 colTeal      = vec3(0.180, 0.949, 0.753); // #2EF2C0
    vec3 c = colOffWhite;
    if (aStyle.w > 0.5 && aStyle.w < 1.5) c = colNearBlack;
    else if (aStyle.w >= 1.5) c = colTeal;

    if (mode < 0.5) {
      // 0: Cursor trail (400ms life, 8% max opacity)
      float age = uTime - aMeta.y;
      float life = max(0.001, aMeta.z);
      float k = clamp(age / life, 0.0, 1.0);
      if (age < 0.0 || age > life || uReducedMotion > 0.5) {
        alpha = 0.0;
      } else {
        posPx += aTarget.xy * age;
        alpha *= (1.0 - k) * (1.0 - k);
        sizePx *= mix(1.0, 0.55, k);
      }
    } else if (mode < 1.5) {
      // 1: Dark-section ambient parallax field (~300 pts, 6-8% opacity, invisible on light sections)
      float x = mod(position.x * uViewport.x + sin(uTime * 0.14 + seed * 6.283) * 18.0, max(1.0, uViewport.x));
      float yParallax = mod(position.y * uViewport.y - uScrollY * (0.08 + 0.08 * seed) + cos(uTime * 0.11 + seed * 9.1) * 14.0, max(1.0, uViewport.y));
      posPx = vec2(x, yParallax);

      float insideDark = 0.0;
      for (int i = 0; i < 4; i++) {
        if (uDarkBands[i].z > 0.5 && posPx.y >= uDarkBands[i].x && posPx.y <= uDarkBands[i].y) {
          insideDark = 1.0;
        }
      }
      alpha *= insideDark * (1.0 - uReducedMotion);
    } else if (mode < 2.5) {
      // 2: Footer bottom edge subtle particle wave (<= 5% visual weight)
      if (uFooterBand.z < 0.5 || uReducedMotion > 0.5) {
        alpha = 0.0;
      } else {
        float u = position.x;
        float px = u * uViewport.x;
        float distPtr = abs(px - uPointer.x);
        float ptrLift = exp(-distPtr / 140.0) * 6.0 * (uPointer.y > uFooterBand.x - 120.0 ? 1.0 : 0.2);
        float wave = sin(u * 18.0 + uTime * 0.9) * 4.5 + cos(u * 9.0 - uTime * 0.6) * 3.0;
        float py = uFooterBand.y - 14.0 - abs(wave) - ptrLift - seed * 10.0;
        if (py < uFooterBand.x) alpha = 0.0;
        posPx = vec2(px, py);
      }
    } else {
      // 3: Transient bursts (button hover drift, click burst, FAQ + rise, section wipe)
      float age = uTime - aMeta.y;
      float life = max(0.001, aMeta.z);
      float k = clamp(age / life, 0.0, 1.0);
      if (age < 0.0 || age > life || uReducedMotion > 0.5) {
        alpha = 0.0;
      } else {
        float easeK = 1.0 - pow(1.0 - k, 3.0);
        posPx += aTarget.xy * easeK + vec2(0.0, aStyle.z * age * age);
        alpha *= (1.0 - k);
      }
    }

    // Map viewport pixel coordinates [0..W, 0..H] to NDC [-1..1, 1..-1]
    vec2 ndc = vec2(
      (posPx.x / max(1.0, uViewport.x)) * 2.0 - 1.0,
      1.0 - (posPx.y / max(1.0, uViewport.y)) * 2.0
    );

    gl_Position = vec4(ndc, 0.0, 1.0);
    gl_PointSize = alpha > 0.002 ? sizePx * uDpr : 0.0;
    vAlpha = alpha;
    vColor = c;
  }
`;

const OVERLAY_FRAGMENT_SHADER = /* glsl */ `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    if (vAlpha <= 0.002) discard;
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.12, d);
    gl_FragColor = vec4(vColor, vAlpha * soft);
  }
`;

const DARK_SECTION_IDS = ['stats', 'architecture', 'terminal', 'contact'];

export function ParticleDirectorProvider({ children }: { children: React.ReactNode }) {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [userReduceEffects, setUserReduceEffects] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.localStorage.getItem(REDUCE_EFFECTS_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [systemReducedMotion, setSystemReducedMotion] = useState<boolean>(() =>
    prefersReducedMotion(),
  );
  const [degradeTier, setDegradeTier] = useState<DegradeTier>(0);
  const [webglSupported, setWebglSupported] = useState(true);
  const [debugOpen, setDebugOpen] = useState(false);
  const [debugMetrics, setDebugMetrics] = useState({
    fps: 60,
    avgMs: 16.6,
    totalParticles: 0,
    formations: [] as string[],
  });

  const formationsRef = useRef<Map<string, number>>(new Map());
  const [formationSnapshot, setFormationSnapshot] = useState<{
    total: number;
    names: string[];
  }>({ total: 0, names: [] });

  const headlineListenersRef = useRef<Map<string, Set<() => void>>>(new Map());

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const budgetLimit = isMobile
    ? PARTICLE_TOKENS.budget.maxMobile
    : PARTICLE_TOKENS.budget.maxDesktop;
  const effectsDisabled = systemReducedMotion || userReduceEffects || degradeTier === 2;

  const syncFormationsSnapshot = useCallback(() => {
    let total = 0;
    const names: string[] = [];
    formationsRef.current.forEach((count, id) => {
      total += count;
      names.push(`${id} (${count})`);
    });
    setFormationSnapshot({ total, names });
  }, []);

  const registerFormation = useCallback(
    (id: string, count: number) => {
      const prev = formationsRef.current.get(id);
      if (prev === count) return;
      formationsRef.current.set(id, count);
      syncFormationsSnapshot();
    },
    [syncFormationsSnapshot],
  );

  const unregisterFormation = useCallback(
    (id: string) => {
      if (!formationsRef.current.has(id)) return;
      formationsRef.current.delete(id);
      syncFormationsSnapshot();
    },
    [syncFormationsSnapshot],
  );

  const toggleReduceEffects = useCallback(() => {
    setUserReduceEffects((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(REDUCE_EFFECTS_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const triggerHeadline = useCallback((targetId: string) => {
    const set = headlineListenersRef.current.get(targetId);
    if (set) {
      set.forEach((cb) => cb());
    }
  }, []);

  const subscribeHeadlineTrigger = useCallback((targetId: string, cb: () => void) => {
    let set = headlineListenersRef.current.get(targetId);
    if (!set) {
      set = new Set();
      headlineListenersRef.current.set(targetId, set);
    }
    set.add(cb);
    return () => {
      set?.delete(cb);
    };
  }, []);

  // Slot layout inside the shared fixed viewport overlay buffer
  const TRAIL_SLOTS = 12;
  const AMBIENT_SLOTS = isMobile ? 140 : 300;
  const FOOTER_SLOTS = isMobile ? 36 : 80;
  const TRANSIENT_SLOTS = isMobile ? 96 : 180;
  const TOTAL_OVERLAY_SLOTS = TRAIL_SLOTS + AMBIENT_SLOTS + FOOTER_SLOTS + TRANSIENT_SLOTS;

  const gpuBuffersRef = useRef<{
    posAttr: THREE.BufferAttribute | null;
    targetAttr: THREE.BufferAttribute | null;
    metaAttr: THREE.BufferAttribute | null;
    styleAttr: THREE.BufferAttribute | null;
    trailCursor: number;
    transientCursor: number;
    clock: number;
  }>({
    posAttr: null,
    targetAttr: null,
    metaAttr: null,
    styleAttr: null,
    trailCursor: 0,
    transientCursor: 0,
    clock: 0,
  });

  const emitBurst = useCallback(
    (spec: BurstSpec) => {
      if (effectsDisabled || !gpuBuffersRef.current.posAttr) return;
      const g = gpuBuffersRef.current;
      const { posAttr, targetAttr, metaAttr, styleAttr, clock } = g;
      if (!posAttr || !targetAttr || !metaAttr || !styleAttr) return;

      const baseOffset = TRAIL_SLOTS + AMBIENT_SLOTS + FOOTER_SLOTS;
      const colorIdx =
        spec.color === 'nearBlack' ? 1 : spec.color === 'teal' ? 2 : 0;
      const sizePx = spec.sizePx ?? PARTICLE_TOKENS.sizesPx.md;
      const opacity = spec.opacity ?? 0.58;
      const gravityY = spec.gravityY ?? 0;
      const lifeSec = Math.max(0.08, spec.lifeMs / 1000);

      for (let i = 0; i < spec.count; i++) {
        const slot = baseOffset + (g.transientCursor % TRANSIENT_SLOTS);
        g.transientCursor++;

        const angle =
          spec.dirX !== undefined && spec.dirY !== undefined
            ? Math.atan2(spec.dirY, spec.dirX) + (hash01(slot + i, 1.7) - 0.5) * 1.05
            : (i / Math.max(1, spec.count)) * Math.PI * 2 + hash01(slot, 3.1) * 0.4;
        const speed = spec.spreadSpeed * (0.55 + hash01(slot + i, 7.3) * 0.8);

        posAttr.setXYZ(slot, spec.x, spec.y, 0);
        targetAttr.setXYZ(slot, Math.cos(angle) * speed, Math.sin(angle) * speed, 0);
        metaAttr.setXYZW(slot, 3, clock, lifeSec, hash01(slot, 9.1));
        styleAttr.setXYZW(slot, sizePx, opacity, gravityY, colorIdx);
      }

      posAttr.needsUpdate = true;
      targetAttr.needsUpdate = true;
      metaAttr.needsUpdate = true;
      styleAttr.needsUpdate = true;
    },
    [AMBIENT_SLOTS, FOOTER_SLOTS, TRANSIENT_SLOTS, effectsDisabled],
  );

  const emitSectionWipe = useCallback(
    (yViewport: number, isDarkBoundary: boolean) => {
      if (effectsDisabled || !gpuBuffersRef.current.posAttr) return;
      const g = gpuBuffersRef.current;
      const { posAttr, targetAttr, metaAttr, styleAttr, clock } = g;
      if (!posAttr || !targetAttr || !metaAttr || !styleAttr) return;

      const baseOffset = TRAIL_SLOTS + AMBIENT_SLOTS + FOOTER_SLOTS;
      const vw = window.innerWidth || 1280;
      const count = isMobile ? 22 : 42;

      for (let i = 0; i < count; i++) {
        const slot = baseOffset + (g.transientCursor % TRANSIENT_SLOTS);
        g.transientCursor++;
        const u = i / Math.max(1, count - 1);
        const startX = u * vw * 0.35;
        const travelX = vw * 0.65;
        posAttr.setXYZ(slot, startX, yViewport + (hash01(i, 2.7) - 0.5) * 6, 0);
        targetAttr.setXYZ(slot, travelX, 0, 0);
        metaAttr.setXYZW(slot, 3, clock + u * 0.08, 0.52, u);
        styleAttr.setXYZW(
          slot,
          PARTICLE_TOKENS.sizesPx.sm,
          0.32,
          0,
          isDarkBoundary ? 2 : 1,
        );
      }

      posAttr.needsUpdate = true;
      targetAttr.needsUpdate = true;
      metaAttr.needsUpdate = true;
      styleAttr.needsUpdate = true;
    },
    [AMBIENT_SLOTS, FOOTER_SLOTS, TRANSIENT_SLOTS, effectsDisabled, isMobile],
  );

  // Sync system prefers-reduced-motion live
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setSystemReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Toggle Debug HUD with 'P' key
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'p' || e.key === 'P') {
        setDebugOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Single Global Three.js WebGLRenderer + Viewport Overlay Points Loop + Performance Auto-Degrade
  useEffect(() => {
    const container = canvasHostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const isTouch = isTouchDevice();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: false,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglSupported(false);
      return;
    }

    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr),
    );
    const vw0 = window.innerWidth || 1280;
    const vh0 = window.innerHeight || 720;
    renderer.setSize(vw0, vh0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglSupported(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const positions = new Float32Array(TOTAL_OVERLAY_SLOTS * 3);
    const targets = new Float32Array(TOTAL_OVERLAY_SLOTS * 3);
    const meta = new Float32Array(TOTAL_OVERLAY_SLOTS * 4);
    const style = new Float32Array(TOTAL_OVERLAY_SLOTS * 4);

    // Initialize Ambient Dark Section Slots (slots TRAIL_SLOTS .. TRAIL_SLOTS + AMBIENT_SLOTS)
    for (let i = 0; i < AMBIENT_SLOTS; i++) {
      const slot = TRAIL_SLOTS + i;
      const seed = hash01(i, 4.3);
      positions[slot * 3] = hash01(i, 1.1);
      positions[slot * 3 + 1] = hash01(i, 2.2);
      meta[slot * 4] = 1; // mode=ambient
      meta[slot * 4 + 3] = seed;
      style[slot * 4] = PARTICLE_TOKENS.sizesPx.sm; // 1.5px
      style[slot * 4 + 1] = 0.06 + seed * 0.02;    // 6-8% opacity
      style[slot * 4 + 3] = i % 9 === 0 ? 2 : 0;    // mostly off-white, rare teal accent
    }

    // Initialize Footer Wave Slots
    const footerOffset = TRAIL_SLOTS + AMBIENT_SLOTS;
    for (let i = 0; i < FOOTER_SLOTS; i++) {
      const slot = footerOffset + i;
      const seed = hash01(i, 8.9);
      positions[slot * 3] = i / Math.max(1, FOOTER_SLOTS - 1);
      meta[slot * 4] = 2; // mode=footerWave
      meta[slot * 4 + 3] = seed;
      style[slot * 4] = PARTICLE_TOKENS.sizesPx.sm;
      style[slot * 4 + 1] = 0.045; // <= 5% visual weight
      style[slot * 4 + 3] = i % 10 === 0 ? 2 : 0;
    }

    const geo = new THREE.BufferGeometry();
    const posAttr = new THREE.BufferAttribute(positions, 3);
    const targetAttr = new THREE.BufferAttribute(targets, 3);
    const metaAttr = new THREE.BufferAttribute(meta, 4);
    const styleAttr = new THREE.BufferAttribute(style, 4);

    geo.setAttribute('position', posAttr);
    geo.setAttribute('aTarget', targetAttr);
    geo.setAttribute('aMeta', metaAttr);
    geo.setAttribute('aStyle', styleAttr);

    gpuBuffersRef.current.posAttr = posAttr;
    gpuBuffersRef.current.targetAttr = targetAttr;
    gpuBuffersRef.current.metaAttr = metaAttr;
    gpuBuffersRef.current.styleAttr = styleAttr;

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uDpr: {
          value: isSoftwareGl
            ? 1
            : Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr),
        },
        uViewport: { value: new THREE.Vector2(vw0, vh0) },
        uPointer: { value: new THREE.Vector2(-500, -500) },
        uScrollY: { value: window.scrollY },
        uReducedMotion: { value: effectsDisabled ? 1 : 0 },
        uDarkBands: {
          value: [
            new THREE.Vector4(0, 0, 0, 0),
            new THREE.Vector4(0, 0, 0, 0),
            new THREE.Vector4(0, 0, 0, 0),
            new THREE.Vector4(0, 0, 0, 0),
          ],
        },
        uFooterBand: { value: new THREE.Vector4(0, 0, 0, 0) },
      },
      vertexShader: OVERLAY_VERTEX_SHADER,
      fragmentShader: OVERLAY_FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
    });

    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;
    scene.add(points);

    registerFormation('ParticleDirector:overlay', TOTAL_OVERLAY_SLOTS);

    // Cursor trail tracking (max 12 particles, 400ms life, 8% opacity; disabled on touch)
    let lastTrailDistX = -500;
    let lastTrailDistY = -500;
    const onPointerMove = (e: PointerEvent) => {
      if (isTouch || e.pointerType === 'touch' || effectsDisabled) return;
      mat.uniforms.uPointer.value.set(e.clientX, e.clientY);

      const targetEl = e.target as HTMLElement | null;
      if (targetEl?.closest('[data-dive-portal]')) return;

      const dist = Math.hypot(e.clientX - lastTrailDistX, e.clientY - lastTrailDistY);
      if (dist >= 10) {
        lastTrailDistX = e.clientX;
        lastTrailDistY = e.clientY;
        const g = gpuBuffersRef.current;
        const slot = g.trailCursor % TRAIL_SLOTS;
        g.trailCursor++;
        posAttr.setXYZ(slot, e.clientX, e.clientY, 0);
        targetAttr.setXYZ(
          slot,
          (hash01(slot, 1.5) - 0.5) * 14,
          (hash01(slot, 2.5) - 0.5) * 14,
          0,
        );
        metaAttr.setXYZW(slot, 0, g.clock, 0.4, hash01(slot, 3.5)); // 400ms life
        styleAttr.setXYZW(slot, PARTICLE_TOKENS.sizesPx.sm, 0.08, 0, 2); // 8% opacity teal dot
        posAttr.needsUpdate = true;
        targetAttr.needsUpdate = true;
        metaAttr.needsUpdate = true;
        styleAttr.needsUpdate = true;
      }
    };

    // Primary button hover border drift (6-10 tiny particles toward cursor) & click radial burst (12 particles, 450ms)
    const onButtonPointerOver = (e: PointerEvent) => {
      if (isTouch || e.pointerType === 'touch' || effectsDisabled) return;
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-particle-btn]');
      if (!btn || (e.relatedTarget && btn.contains(e.relatedTarget as Node))) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      emitBurst({
        x: Math.min(rect.right, Math.max(rect.left, e.clientX)),
        y: Math.min(rect.bottom, Math.max(rect.top, e.clientY)),
        count: 8,
        spreadSpeed: 28,
        dirX: dx,
        dirY: dy,
        lifeMs: 420,
        sizePx: PARTICLE_TOKENS.sizesPx.sm,
        color: btn.dataset.particleColor === 'dark' ? 'nearBlack' : 'teal',
        opacity: 0.45,
      });
    };

    const onButtonClick = (e: MouseEvent) => {
      if (effectsDisabled) return;
      const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-particle-btn]');
      if (!btn) return;
      const rect = btn.getBoundingClientRect();
      const bx = e.clientX > 0 ? e.clientX : rect.left + rect.width * 0.5;
      const by = e.clientY > 0 ? e.clientY : rect.top + rect.height * 0.5;
      emitBurst({
        x: bx,
        y: by,
        count: 12,
        spreadSpeed: 48,
        lifeMs: 450,
        sizePx: PARTICLE_TOKENS.sizesPx.md,
        color: 'teal',
        opacity: 0.65,
      });
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerover', onButtonPointerOver, true);
    document.addEventListener('click', onButtonClick, true);

    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let avgFrameMs = 16.6;
    let highFrameAccumMs = 0;
    let lastDebugUpdate = performance.now();

    const syncBounds = () => {
      const bands = mat.uniforms.uDarkBands.value as THREE.Vector4[];
      DARK_SECTION_IDS.forEach((id, idx) => {
        const el = document.getElementById(id);
        if (el) {
          const r = el.getBoundingClientRect();
          bands[idx].set(r.top, r.bottom, r.bottom > 0 && r.top < vh0 ? 1 : 0, 0);
        } else {
          bands[idx].set(0, 0, 0, 0);
        }
      });

      const footer = document.querySelector('footer');
      if (footer) {
        const fr = footer.getBoundingClientRect();
        (mat.uniforms.uFooterBand.value as THREE.Vector4).set(
          fr.top,
          fr.bottom,
          fr.bottom > 0 && fr.top < window.innerHeight ? 1 : 0,
          0,
        );
      }
      mat.uniforms.uScrollY.value = window.scrollY;
    };

    const onResize = () => {
      if (disposed) return;
      const w = window.innerWidth || 1280;
      const h = window.innerHeight || 720;
      renderer.setSize(w, h);
      mat.uniforms.uViewport.value.set(w, h);
      syncBounds();
    };
    window.addEventListener('resize', onResize, { passive: true });

    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        lastTime = now;
        frameId = requestAnimationFrame(tick);
        return;
      }

      const rawDtMs = Math.max(1, now - lastTime);
      const dt = Math.min(rawDtMs / 1000, 0.05);
      lastTime = now;

      // Performance auto-degrade monitor (>20ms avg for 2 seconds -> degrade tier)
      if (!isSoftwareGl && rawDtMs < 180) {
        avgFrameMs = avgFrameMs * 0.92 + rawDtMs * 0.08;
        if (avgFrameMs > PARTICLE_TOKENS.budget.degradeFrameMs) {
          highFrameAccumMs += rawDtMs;
          if (highFrameAccumMs >= PARTICLE_TOKENS.budget.degradeWindowMs) {
            highFrameAccumMs = 0;
            setDegradeTier((prev) => (prev < 2 ? ((prev + 1) as DegradeTier) : prev));
          }
        } else {
          highFrameAccumMs = Math.max(0, highFrameAccumMs - rawDtMs * 0.5);
        }
      }

      gpuBuffersRef.current.clock += dt;
      mat.uniforms.uTime.value = gpuBuffersRef.current.clock;
      mat.uniforms.uReducedMotion.value = effectsDisabled ? 1 : 0;
      syncBounds();

      renderer.render(scene, camera);

      if (now - lastDebugUpdate > 250) {
        lastDebugUpdate = now;
        let total = 0;
        const names: string[] = [];
        formationsRef.current.forEach((c, id) => {
          total += c;
          names.push(`${id}: ${c}`);
        });
        setDebugMetrics({
          fps: Math.round(1000 / Math.max(1, avgFrameMs)),
          avgMs: Number(avgFrameMs.toFixed(1)),
          totalParticles: total,
          formations: names,
        });
      }

      if (isSoftwareGl) {
        frameId = window.setTimeout(() => {
          if (!disposed) frameId = requestAnimationFrame(tick);
        }, 70);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    syncBounds();
    frameId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      unregisterFormation('ParticleDirector:overlay');
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerover', onButtonPointerOver, true);
      document.removeEventListener('click', onButtonClick, true);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      disposeObject3D(scene);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [
    AMBIENT_SLOTS,
    FOOTER_SLOTS,
    TOTAL_OVERLAY_SLOTS,
    TRANSIENT_SLOTS,
    effectsDisabled,
    emitBurst,
    registerFormation,
    unregisterFormation,
  ]);

  const api = useMemo<ParticleDirectorApi>(
    () => ({
      effectsDisabled,
      userReduceEffects,
      toggleReduceEffects,
      degradeTier,
      budgetLimit,
      totalActiveParticles: formationSnapshot.total,
      webglSupported,
      activeFormations: formationSnapshot.names,
      registerFormation,
      unregisterFormation,
      emitBurst,
      emitSectionWipe,
      triggerHeadline,
      subscribeHeadlineTrigger,
    }),
    [
      budgetLimit,
      degradeTier,
      effectsDisabled,
      emitBurst,
      emitSectionWipe,
      formationSnapshot.names,
      formationSnapshot.total,
      registerFormation,
      subscribeHeadlineTrigger,
      toggleReduceEffects,
      triggerHeadline,
      unregisterFormation,
      userReduceEffects,
      webglSupported,
    ],
  );

  const tierLabel =
    degradeTier === 2 ? 'DISABLED (TIER 2)' : degradeTier === 1 ? 'HALVED (TIER 1)' : 'FULL (100%)';

  return (
    <ParticleDirectorContext.Provider value={api}>
      {children}

      {/* Single fixed full-viewport WebGL overlay canvas for ambient, cursor, footer wave & transient micro-bursts */}
      <div
        ref={canvasHostRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[var(--z-sticky)] overflow-hidden"
      />

      {/* Debug HUD (toggle cleanly with 'P' key) */}
      {debugOpen && (
        <aside
          aria-label="Particle Director performance debug"
          className="type-mono pointer-events-none fixed bottom-[var(--space-24)] left-[var(--space-24)] z-[var(--z-nav)] w-72 rounded-[var(--radius-card)] border border-[var(--line-dark-strong)] bg-[var(--ink-nav)] p-[var(--space-16)] text-[var(--text-on-dark)]"
        >
          <div className="flex items-center justify-between border-b border-[var(--line-dark)] pb-[var(--space-8)] text-[var(--accent)]">
            <span>PARTICLE DIRECTOR [P]</span>
            <span>{debugMetrics.fps} FPS</span>
          </div>
          <div className="mt-[var(--space-8)] space-y-[var(--space-4)]">
            <div className="flex justify-between">
              <span className="text-[var(--text-on-dark-muted)]">FRAME TIME</span>
              <span className="tabular-nums">{debugMetrics.avgMs} ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-on-dark-muted)]">BUDGET</span>
              <span className="tabular-nums">
                {debugMetrics.totalParticles.toLocaleString()} / {budgetLimit.toLocaleString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[var(--text-on-dark-muted)]">TIER</span>
              <span>{effectsDisabled ? 'REDUCED' : tierLabel}</span>
            </div>
          </div>
          {debugMetrics.formations.length > 0 && (
            <div className="mt-[var(--space-8)] border-t border-[var(--line-dark)] pt-[var(--space-8)] text-[var(--text-on-dark-muted)]">
              {debugMetrics.formations.map((f) => (
                <div key={f} className="truncate">
                  · {f}
                </div>
              ))}
            </div>
          )}
        </aside>
      )}
    </ParticleDirectorContext.Provider>
  );
}
