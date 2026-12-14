import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  DIVE_PHYSICS,
  DiveSpringState,
  clamp01,
  easeInCubic,
  easeInOutQuart,
  easeOutExpo,
  remap,
  stepDiveSpring,
} from '../../hooks/useDiveSpring';
import { isTouchDevice, prefersReducedMotion } from '../../utils/motion';
import {
  ParticlePortalEngine,
  getHeroPortalIrisRadius,
} from '../three/ParticlePortalEngine';

export interface DiveTransitionProps {
  /** DOM id of origin section (e.g., "hero", "stats") */
  from: string;
  /** DOM id of next section to reveal inside the iris (e.g., "stats", "solutions") */
  to: string;
  /** Iris & handoff background color matching the target section */
  color: string;
  /** Mono text looped around the concentric rings */
  ringText?: string;
  /** Layout presentation: 'hero-split' embeds into Hero right column; 'band'/'boundary' renders a strip */
  variant?: 'hero-split' | 'band' | 'boundary';
  /** Interaction mode hint */
  gesture?: 'hold' | 'scroll' | 'both';
  /** Optional headline DOM id used as focus target */
  triggerHeadlineId?: string;
  /** Keyboard button label */
  enterLabel?: string;
  /** Stop/start Lenis or smooth scroll engine while actively holding */
  onScrollLock?: (locked: boolean) => void;
  /** Synchronously jump scroll position on dive completion */
  onImmediateScrollTo?: (y: number) => void;
  /** Optional completion hook */
  onComplete?: () => void;
}

const DEFAULT_RING_TEXT =
  'SUBTITLES · SRT · EBOX · INPAINTING · METADATA · PLAYOUT · ';

interface RingConfig {
  radiusFactor: number;
  baseSpeed: number;
  fontPx: number;
  alpha: number;
  repeats: number;
}

const RINGS: RingConfig[] = [
  { radiusFactor: 0.255, baseSpeed: 0.145, fontPx: 13, alpha: 0.94, repeats: 2 },
  { radiusFactor: 0.345, baseSpeed: -0.105, fontPx: 12, alpha: 0.80, repeats: 3 },
  { radiusFactor: 0.435, baseSpeed: 0.08, fontPx: 11, alpha: 0.66, repeats: 3 },
];

interface PreparedGlyph {
  char: string;
  angle: number;
  isDot: boolean;
}

interface PreparedRing {
  cfg: RingConfig;
  glyphs: PreparedGlyph[];
}

interface DotPoint {
  nx: number;
  ny: number;
  phase: number;
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 140;
}

function buildDotGrid(): DotPoint[] {
  const dots: DotPoint[] = [];
  const cols = 13;
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = (c + 0.5) / cols - 0.5;
      const ny = (r + 0.5) / rows - 0.5;
      if (Math.hypot(nx, ny) < 0.08) continue;
      dots.push({ nx, ny, phase: ((r * cols + c) % 7) * 0.9 });
    }
  }
  return dots;
}

function prepareRings(ctx: CanvasRenderingContext2D, text: string): PreparedRing[] {
  return RINGS.map((cfg) => {
    ctx.font = `600 ${cfg.fontPx}px "JetBrains Mono", ui-monospace, monospace`;
    const repeated = text.repeat(cfg.repeats);
    const chars = Array.from(repeated);
    const widths = chars.map((ch) => Math.max(4, ctx.measureText(ch).width));
    const totalW = widths.reduce((sum, w) => sum + w, 0) || 1;

    let acc = 0;
    const glyphs: PreparedGlyph[] = chars.map((ch, idx) => {
      const w = widths[idx];
      const angle = ((acc + w * 0.5) / totalW) * Math.PI * 2;
      acc += w;
      return {
        char: ch,
        angle,
        isDot: ch === '·',
      };
    });
    return { cfg, glyphs };
  });
}

function renderPortalFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  cx: number,
  cy: number,
  p: number,
  rings: PreparedRing[],
  dots: DotPoint[],
  angles: number[],
  hairlineStroke: string,
  showTouchProgress: boolean,
) {
  ctx.clearRect(0, 0, w, h);

  // Dark outer backdrop
  ctx.fillStyle = '#141414';
  ctx.fillRect(0, 0, w, h);

  const tailFade = 1 - remap(p, 0.85, 1.0);
  const diveP = remap(p, 0.15, 0.85);
  const irisP = remap(p, 0.35, 1.0);
  const diag = Math.hypot(w, h);
  const baseUnit = Math.min(w, h);

  // 1. Subtle dot-grid points that drift radially outward during the dive
  if (tailFade > 0.005) {
    const dotScale = 1 + easeInCubic(diveP) * 1.9;
    const dotAlpha = 0.24 * tailFade;
    ctx.fillStyle = `rgba(239, 236, 230, ${dotAlpha.toFixed(3)})`;
    const spreadW = Math.max(w, h) * 1.08;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      const px = cx + d.nx * spreadW * dotScale;
      const py = cy + d.ny * spreadW * dotScale;
      if (px < -10 || px > w + 10 || py < -10 || py > h + 10) continue;
      ctx.fillRect(px - 1, py - 1, 2, 2);
    }
  }

  // 2. Central pure-white core (grows slowly at first, then accelerates before iris opens)
  const corePreP = remap(p, 0.0, 0.35);
  const baseCoreR = clamp01(baseUnit / 1000) * 68 + 54;
  const maxBaseCore = Math.min(baseUnit * 0.165, 118);
  const restCoreR = Math.min(baseCoreR, maxBaseCore);
  const coreRadius = restCoreR + easeInCubic(corePreP) * (restCoreR * 0.65);

  if (tailFade > 0.005) {
    const glowR = coreRadius * 2.15;
    const grad = ctx.createRadialGradient(cx, cy, coreRadius * 0.25, cx, cy, glowR);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(0.34 * tailFade).toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(46, 242, 192, ${(0.08 * tailFade).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(20, 20, 20, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, tailFade * 1.15).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Concentric rotating mono-text rings with camera dive scaling, inward spiral twist & motion blur
  if (tailFade > 0.005) {
    const diveScale = 1 + 3 * easeInCubic(diveP);
    const radialScaleBase = Math.max(240, Math.min(w, h) * 0.92);
    const speedMult = 1 + DIVE_PHYSICS.MAX_RING_SPEED_MULT * p;
    const motionBlurOffset = diveP * 0.065 * (speedMult / 7 + 0.45);

    for (let rIdx = 0; rIdx < rings.length; rIdx++) {
      const ring = rings[rIdx];
      const baseRadius = radialScaleBase * ring.cfg.radiusFactor;
      const radius = baseRadius * diveScale;

      // Skip ring cleanly if completely expanded far beyond viewport corners
      if (radius > diag * 0.72) continue;

      const normR = (rIdx + 1) / rings.length;
      const dir = ring.cfg.baseSpeed >= 0 ? 1 : -1;
      // Inward spiral twist proportional to radius * p * 2.5
      const spiralTwist = normR * diveP * 2.5 * dir;
      const ringAngle = angles[rIdx] + spiralTwist;
      const glyphAlpha = ring.cfg.alpha * tailFade;
      const fontScale = 1 + easeInCubic(diveP) * 0.55;
      const stretchY = 1 + (1 - normR * 0.45) * 0.36 * diveP;

      ctx.font = `600 ${(ring.cfg.fontPx * fontScale).toFixed(1)}px "JetBrains Mono", ui-monospace, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const drawGlyphPass = (passOffset: number, passAlphaScale: number) => {
        const aTotal = glyphAlpha * passAlphaScale;
        if (aTotal <= 0.01) return;

        for (let gIdx = 0; gIdx < ring.glyphs.length; gIdx++) {
          const g = ring.glyphs[gIdx];
          if (g.char === ' ') continue;
          const theta = g.angle + ringAngle + passOffset;
          const gx = cx + Math.sin(theta) * radius;
          const gy = cy - Math.cos(theta) * radius;

          if (gx < -32 || gx > w + 32 || gy < -32 || gy > h + 32) continue;

          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(theta);
          if (stretchY !== 1) {
            ctx.scale(1, stretchY);
          }
          ctx.fillStyle = g.isDot
            ? `rgba(46, 242, 192, ${aTotal.toFixed(3)})`
            : `rgba(255, 255, 255, ${aTotal.toFixed(3)})`;
          ctx.fillText(g.char, 0, 0);
          ctx.restore();
        }
      };

      // Motion-blur ghost pass (20% alpha with small angular lag) when diving
      if (diveP > 0.025) {
        drawGlyphPass(-motionBlurOffset * dir, 0.2);
      }
      drawGlyphPass(0, 1);
    }
  }

  // 4. Touch circular progress arc around the core while holding
  if (showTouchProgress && p > 0.005 && p < 0.995) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, coreRadius + 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    ctx.strokeStyle = 'rgba(46, 242, 192, 0.9)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // 5. Crisp iris cut-out (0.35 -> 1.00) revealing the next section layer underneath
  const irisRadius = easeInOutQuart(irisP) * (diag * 0.55);
  if (irisRadius > 0.5) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(cx, cy, irisRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp 1px boundary hairline at 20% opacity (zero blur)
    if (tailFade > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, irisRadius, 0, Math.PI * 2);
      ctx.strokeStyle = hairlineStroke;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  }
}

export function DiveTransition({
  from,
  to,
  color,
  ringText = DEFAULT_RING_TEXT,
  variant = 'hero-split',
  gesture: _gesture = 'both',
  triggerHeadlineId: _triggerHeadlineId,
  enterLabel = 'Enter site',
  onScrollLock,
  onImmediateScrollTo,
  onComplete,
}: DiveTransitionProps) {
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const inlineCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const portalCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const portalLayerRef = useRef<HTMLDivElement | null>(null);
  const revealLayerRef = useRef<HTMLDivElement | null>(null);
  const revealMountRef = useRef<HTMLDivElement | null>(null);
  const chipRef = useRef<HTMLDivElement | null>(null);
  const reducedOverlayRef = useRef<HTMLDivElement | null>(null);

  const [portalOpen, setPortalOpen] = useState(false);
  const [reducedFadeActive, setReducedFadeActive] = useState(false);
  const [isHoldingUi, setIsHoldingUi] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isTouchUi, setIsTouchUi] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [useWebgl, setUseWebgl] = useState(true);

  const portalOpenRef = useRef(false);
  const springRef = useRef<DiveSpringState>({ value: 0, velocity: 0, target: 0 });
  const inputModeRef = useRef<'scroll' | 'hold' | 'auto' | 'releasing'>('scroll');
  const pressingRef = useRef(false);
  const touchTimerRef = useRef<number | null>(null);
  const touchStartYRef = useRef(0);
  const pointerPosRef = useRef({ tx: -200, ty: -200, x: -200, y: -200, active: false });
  const pointerHoverRef = useRef({
    ndcX: 0,
    ndcY: 0,
    targetNdcX: 0,
    targetNdcY: 0,
    presence: 0,
    active: false,
  });
  const anglesRef = useRef<number[]>([0, 0.8, 1.9]);
  const clockRef = useRef(0);
  const dotsRef = useRef<DotPoint[]>(buildDotGrid());
  const preparedInlineRef = useRef<PreparedRing[] | null>(null);
  const preparedPortalRef = useRef<PreparedRing[] | null>(null);
  const inlineEngineRef = useRef<ParticlePortalEngine | null>(null);
  const portalEngineRef = useRef<ParticlePortalEngine | null>(null);
  const scrollLockedRef = useRef(false);
  const programmaticSkipRef = useRef(false);
  const anchorRectRef = useRef({ left: 0, top: 0, width: 640, height: 640 });
  const completedRecentlyRef = useRef(false);

  const hairlineStroke = isLightHex(color)
    ? 'rgba(20, 20, 20, 0.2)'
    : 'rgba(239, 236, 230, 0.2)';

  const hairlineRgba = useMemo<[number, number, number, number]>(
    () =>
      isLightHex(color)
        ? [20 / 255, 20 / 255, 20 / 255, 0.2]
        : [239 / 255, 236 / 255, 230 / 255, 0.2],
    [color],
  );

  const setPortalMounted = useCallback((next: boolean) => {
    if (portalOpenRef.current === next) return;
    portalOpenRef.current = next;
    setPortalOpen(next);
  }, []);

  const syncScrollLock = useCallback(
    (shouldLock: boolean) => {
      if (scrollLockedRef.current === shouldLock) return;
      scrollLockedRef.current = shouldLock;
      onScrollLock?.(shouldLock);
    },
    [onScrollLock],
  );

  const getScrollBounds = useCallback(() => {
    const fromEl = document.getElementById(from);
    const toEl = document.getElementById(to);
    const scrollY = window.scrollY;
    const toTop = toEl ? toEl.getBoundingClientRect().top + scrollY : window.innerHeight;
    if (from === 'hero') {
      return { startY: 0, endY: Math.max(120, Math.round(toTop)) };
    }
    const fromTop = fromEl ? fromEl.getBoundingClientRect().top + scrollY : 0;
    const anchorTop = anchorRef.current
      ? anchorRef.current.getBoundingClientRect().top + scrollY
      : fromTop;
    return {
      startY: Math.max(0, Math.round(anchorTop)),
      endY: Math.max(anchorTop + 160, Math.round(toTop)),
    };
  }, [from, to]);

  const getRestScrollProgress = useCallback(() => {
    const { startY, endY } = getScrollBounds();
    return clamp01((window.scrollY - startY) / Math.max(1, endY - startY));
  }, [getScrollBounds]);

  const focusDestinationHeading = useCallback(() => {
    const targetEl = document.getElementById(to);
    if (!targetEl) return;
    const heading =
      targetEl.querySelector<HTMLElement>('h1, h2, h3') ?? targetEl;
    const label = heading.textContent?.trim() || to;
    setLiveAnnouncement(`Entered ${label}`);
    if (!heading.hasAttribute('tabindex')) {
      heading.setAttribute('tabindex', '-1');
    }
    heading.focus({ preventScroll: true });
  }, [to]);

  const applyFromPanelTransform = useCallback(
    (p: number) => {
      const fromEl = document.getElementById(from);
      if (!fromEl) return;
      const awayEl = fromEl.querySelector<HTMLElement>('[data-dive-away]');
      if (!awayEl) return;
      if (p <= 0.001 || p >= 0.999) {
        awayEl.style.transform = '';
        awayEl.style.opacity = '';
        awayEl.style.willChange = 'auto';
        awayEl.style.pointerEvents = '';
        return;
      }
      const slideT = easeOutExpo(remap(p, 0, 0.25));
      awayEl.style.willChange = 'transform, opacity';
      awayEl.style.transform = `translate3d(${(-72 * slideT).toFixed(2)}px, 0, 0)`;
      awayEl.style.opacity = `${Math.max(0, 1 - slideT).toFixed(3)}`;
      awayEl.style.pointerEvents = slideT > 0.3 ? 'none' : '';
    },
    [from],
  );

  // Sync cloned destination section DOM whenever the portal mounts
  useLayoutEffect(() => {
    if (!portalOpen) return;
    const mount = revealMountRef.current;
    const targetEl = document.getElementById(to);
    if (!mount || !targetEl) return;

    mount.innerHTML = '';
    const clone = targetEl.cloneNode(true) as HTMLElement;
    clone.removeAttribute('id');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll<HTMLElement>('[id]').forEach((el) => el.removeAttribute('id'));
    clone.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    clone.style.margin = '0';
    mount.appendChild(clone);
  }, [portalOpen, to]);

  const activeWebgl = useWebgl && variant !== 'boundary';

  // Mount persistent WebGL particle engine on the inline Hero canvas
  useEffect(() => {
    if (!activeWebgl) {
      inlineEngineRef.current?.dispose();
      inlineEngineRef.current = null;
      return;
    }
    const canvas = inlineCanvasRef.current;
    if (!canvas) return;

    let engine: ParticlePortalEngine | null = null;
    try {
      engine = new ParticlePortalEngine(canvas, () => {
        setUseWebgl(false);
      });
      inlineEngineRef.current = engine;

      const anchor = anchorRef.current;
      if (anchor && anchor.clientWidth > 0 && anchor.clientHeight > 0) {
        const w = anchor.clientWidth;
        const h = anchor.clientHeight;
        engine.render({
          width: w,
          height: h,
          cx: w * 0.5,
          cy: h * 0.5,
          baseUnitPx: Math.min(w, h),
          progress: 0,
          irisRadiusPx: 0,
          angles: anglesRef.current,
          clockSec: clockRef.current,
          pointerNdcX: pointerHoverRef.current.ndcX,
          pointerNdcY: pointerHoverRef.current.ndcY,
          pointerActive: pointerHoverRef.current.presence,
          showProgressArc: false,
          reducedMotion: prefersReducedMotion(),
          hairlineRgba,
        });
      }
    } catch {
      engine?.dispose();
      inlineEngineRef.current = null;
      setUseWebgl(false);
    }

    return () => {
      engine?.dispose();
      if (inlineEngineRef.current === engine) {
        inlineEngineRef.current = null;
      }
    };
  }, [activeWebgl, hairlineRgba]);

  // Mount fullscreen WebGL particle engine synchronously on portal open for zero-flicker handoff
  useLayoutEffect(() => {
    if (!portalOpen || !activeWebgl) {
      portalEngineRef.current?.dispose();
      portalEngineRef.current = null;
      return;
    }
    const canvas = portalCanvasRef.current;
    if (!canvas) return;

    let engine: ParticlePortalEngine | null = null;
    try {
      engine = new ParticlePortalEngine(canvas, () => {
        setUseWebgl(false);
      });
      portalEngineRef.current = engine;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const p = springRef.current.value;
      const rect = anchorRectRef.current;
      const expandT = easeOutExpo(remap(p, 0, 0.25));
      const rectCx = rect.left + rect.width * 0.5;
      const rectCy = rect.top + rect.height * 0.5;
      const cx = rectCx + (vw * 0.5 - rectCx) * expandT;
      const cy = rectCy + (vh * 0.5 - rectCy) * expandT;
      const inlineUnit = Math.min(rect.width, rect.height);
      const baseUnitPx = inlineUnit + (Math.min(vw, vh) - inlineUnit) * expandT;

      engine.render({
        width: vw,
        height: vh,
        cx,
        cy,
        baseUnitPx,
        progress: p,
        irisRadiusPx: getHeroPortalIrisRadius(p, vw, vh),
        angles: anglesRef.current,
        clockSec: clockRef.current,
        pointerNdcX: pointerHoverRef.current.ndcX,
        pointerNdcY: pointerHoverRef.current.ndcY,
        pointerActive: pointerHoverRef.current.presence,
        showProgressArc:
          pressingRef.current ||
          inputModeRef.current === 'hold' ||
          inputModeRef.current === 'auto',
        reducedMotion: prefersReducedMotion(),
        hairlineRgba,
      });
    } catch {
      engine?.dispose();
      portalEngineRef.current = null;
      setUseWebgl(false);
    }

    return () => {
      engine?.dispose();
      if (portalEngineRef.current === engine) {
        portalEngineRef.current = null;
      }
    };
  }, [activeWebgl, hairlineRgba, portalOpen]);

  // Detect touch capability safely
  useEffect(() => {
    setIsTouchUi(isTouchDevice());
  }, []);

  // Reduced-motion 400ms crossfade fallback
  const triggerReducedMotionTransition = useCallback(() => {
    const { endY } = getScrollBounds();
    setReducedFadeActive(true);
    const start = performance.now();
    const duration = 400;
    let switched = false;

    const tick = (now: number) => {
      const t = clamp01((now - start) / duration);
      const overlay = reducedOverlayRef.current;
      if (overlay) {
        // 0 -> 1 over first 200ms, switch scroll at peak opacity, 1 -> 0 over second 200ms
        const alpha = t < 0.5 ? t * 2 : (1 - t) * 2;
        overlay.style.opacity = alpha.toFixed(3);
      }
      if (t >= 0.5 && !switched) {
        switched = true;
        if (onImmediateScrollTo) {
          onImmediateScrollTo(endY);
        } else {
          window.scrollTo(0, endY);
        }
        focusDestinationHeading();
      }
      if (t < 1) {
        requestAnimationFrame(tick);
      } else {
        setReducedFadeActive(false);
        onComplete?.();
      }
    };
    requestAnimationFrame(tick);
  }, [focusDestinationHeading, getScrollBounds, onComplete, onImmediateScrollTo]);

  const startHold = useCallback(() => {
    if (prefersReducedMotion()) {
      triggerReducedMotionTransition();
      return;
    }
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      anchorRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      };
    }
    completedRecentlyRef.current = false;
    pressingRef.current = true;
    setIsHoldingUi(true);
    inputModeRef.current = 'hold';
    springRef.current.target = Math.max(springRef.current.target, springRef.current.value);
    if (springRef.current.value === 0) {
      springRef.current.target = Math.max(springRef.current.target, 0.015);
    }
    setPortalMounted(true);
    syncScrollLock(true);
  }, [setPortalMounted, syncScrollLock, triggerReducedMotionTransition]);

  const releaseHold = useCallback(() => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    if (!pressingRef.current) return;
    pressingRef.current = false;
    setIsHoldingUi(false);

    if (springRef.current.value < 0.995) {
      inputModeRef.current = 'releasing';
    }
  }, []);

  const triggerAutoDive = useCallback(() => {
    if (prefersReducedMotion()) {
      triggerReducedMotionTransition();
      return;
    }
    if (anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      anchorRectRef.current = {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
      };
    }
    completedRecentlyRef.current = false;
    pressingRef.current = false;
    setIsHoldingUi(true);
    inputModeRef.current = 'auto';
    springRef.current.target = 1;
    setPortalMounted(true);
    syncScrollLock(true);
  }, [setPortalMounted, syncScrollLock, triggerReducedMotionTransition]);

  const cancelDive = useCallback(() => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
    pressingRef.current = false;
    setIsHoldingUi(false);
    if (inputModeRef.current === 'hold' || inputModeRef.current === 'auto') {
      inputModeRef.current = 'releasing';
    }
  }, []);

  // Listen for Esc cancel & programmatic section jumps (so Nav jumps past stats skip portal cleanly)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && (portalOpenRef.current || pressingRef.current)) {
        cancelDive();
      }
    };
    const onSkipDive = (e: Event) => {
      const detail = (e as CustomEvent<{ sectionId?: string }>).detail;
      programmaticSkipRef.current = true;
      pressingRef.current = false;
      setIsHoldingUi(false);
      syncScrollLock(false);

      const targetVal = detail?.sectionId === from ? 0 : 1;
      springRef.current = { value: targetVal, velocity: 0, target: targetVal };
      inputModeRef.current = 'scroll';
      setPortalMounted(false);
      applyFromPanelTransform(0);
      window.setTimeout(() => {
        programmaticSkipRef.current = false;
      }, 250);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('drp:skip-dive', onSkipDive);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('drp:skip-dive', onSkipDive);
    };
  }, [applyFromPanelTransform, cancelDive, from, setPortalMounted, syncScrollLock]);

  // Block wheel/touch scroll only while active pointer/keyboard hold is running + global release safety
  useEffect(() => {
    const preventDuringHold = (e: Event) => {
      if (scrollLockedRef.current && e.cancelable) {
        e.preventDefault();
      }
    };
    const onGlobalRelease = () => releaseHold();

    window.addEventListener('wheel', preventDuringHold, { passive: false });
    window.addEventListener('touchmove', preventDuringHold, { passive: false });
    window.addEventListener('pointerup', onGlobalRelease);
    window.addEventListener('pointercancel', onGlobalRelease);
    window.addEventListener('blur', onGlobalRelease);
    return () => {
      window.removeEventListener('wheel', preventDuringHold);
      window.removeEventListener('touchmove', preventDuringHold);
      window.removeEventListener('pointerup', onGlobalRelease);
      window.removeEventListener('pointercancel', onGlobalRelease);
      window.removeEventListener('blur', onGlobalRelease);
      syncScrollLock(false);
      applyFromPanelTransform(0);
    };
  }, [applyFromPanelTransform, releaseHold, syncScrollLock]);

  // Sync normal wheel/scroll progress cleanly in both directions (forward & reverse)
  useEffect(() => {
    const onScroll = () => {
      if (prefersReducedMotion()) return;
      if (programmaticSkipRef.current) return;
      if (inputModeRef.current === 'hold' || inputModeRef.current === 'auto') return;

      const { startY, endY } = getScrollBounds();
      const y = window.scrollY;
      const scrollP = clamp01((y - startY) / Math.max(1, endY - startY));

      if (completedRecentlyRef.current && Math.abs(y - endY) < 16) {
        return;
      }
      completedRecentlyRef.current = false;

      if (inputModeRef.current === 'scroll') {
        // Jumping well past destination skips portal immediately
        if (y > endY + 48) {
          springRef.current = { value: 1, velocity: 0, target: 1 };
          setPortalMounted(false);
          applyFromPanelTransform(0);
          return;
        }
        springRef.current.target = scrollP;
        if (scrollP > 0.002 && scrollP < 0.998) {
          setPortalMounted(true);
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [applyFromPanelTransform, getScrollBounds, setPortalMounted]);

  // Main 60fps animation, spring physics, and 120ms cursor-chip lerp loop
  useEffect(() => {
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();
    const reduced = prefersReducedMotion();

    const finishDive = () => {
      const { endY } = getScrollBounds();
      completedRecentlyRef.current = true;
      pressingRef.current = false;
      setIsHoldingUi(false);
      inputModeRef.current = 'scroll';
      springRef.current = { value: 1, velocity: 0, target: 1 };
      syncScrollLock(false);

      // Reveal target section elements immediately so handoff is zero-flash
      const targetEl = document.getElementById(to);
      if (targetEl) {
        targetEl.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.willChange = 'auto';
        });
      }

      if (onImmediateScrollTo) {
        onImmediateScrollTo(endY);
      } else {
        window.scrollTo({ top: endY, behavior: 'instant' as ScrollBehavior });
      }

      try {
        navigator.vibrate?.(5);
      } catch {
        // Ignore if unsupported
      }

      applyFromPanelTransform(0);
      setPortalMounted(false);
      focusDestinationHeading();
      onComplete?.();
    };

    const drawCanvas = (
      canvas: HTMLCanvasElement | null,
      cacheRef: React.MutableRefObject<PreparedRing[] | null>,
      w: number,
      h: number,
      cx: number,
      cy: number,
      p: number,
      showTouchProg: boolean,
    ) => {
      if (!canvas || w <= 0 || h <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (!cacheRef.current) {
        cacheRef.current = prepareRings(ctx, ringText);
      }
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderPortalFrame(
        ctx,
        w,
        h,
        cx,
        cy,
        p,
        cacheRef.current,
        dotsRef.current,
        anglesRef.current,
        hairlineStroke,
        showTouchProg,
      );
      ctx.restore();
    };

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      const s = springRef.current;

      if (!reduced) {
        clockRef.current += dt;
        if (inputModeRef.current === 'hold') {
          s.target = clamp01(s.target + dt * DIVE_PHYSICS.HOLD_SPEED);
        } else if (inputModeRef.current === 'auto') {
          s.target = 1;
        } else if (inputModeRef.current === 'releasing') {
          const restP = getRestScrollProgress();
          s.target = Math.max(restP, s.target - dt * DIVE_PHYSICS.RETURN_SPEED);
        }

        stepDiveSpring(
          s,
          dt,
          DIVE_PHYSICS.SPRING_STIFFNESS,
          DIVE_PHYSICS.SPRING_DAMPING,
        );

        // Advance persistent ring angles continuously
        const speedMult = 1 + DIVE_PHYSICS.MAX_RING_SPEED_MULT * s.value;
        for (let i = 0; i < RINGS.length; i++) {
          anglesRef.current[i] += RINGS[i].baseSpeed * speedMult * dt;
        }
      }

      // Smoothly damp pointer hover coordinates & presence weight for interactive tilt/swirl
      const ph = pointerHoverRef.current;
      const hoverLerp = 1 - Math.exp(-dt * 9);
      ph.presence += ((ph.active ? 1 : 0) - ph.presence) * hoverLerp;
      ph.ndcX += (ph.targetNdcX - ph.ndcX) * hoverLerp;
      ph.ndcY += (ph.targetNdcY - ph.ndcY) * hoverLerp;

      const p = s.value;

      if (
        (inputModeRef.current === 'hold' || inputModeRef.current === 'auto') &&
        s.target >= 0.999 &&
        p >= 0.996
      ) {
        finishDive();
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (inputModeRef.current === 'releasing') {
        const restP = getRestScrollProgress();
        if (Math.abs(p - restP) < 0.002 && Math.abs(s.target - restP) < 0.002) {
          s.value = restP;
          s.target = restP;
          s.velocity = 0;
          inputModeRef.current = 'scroll';
          syncScrollLock(false);
          if (restP <= 0.002) {
            setPortalMounted(false);
            applyFromPanelTransform(0);
          }
        }
      } else if (inputModeRef.current === 'scroll') {
        syncScrollLock(false);
        if (p <= 0.002 || p >= 0.998) {
          if (portalOpenRef.current) {
            setPortalMounted(false);
          }
          applyFromPanelTransform(0);
        } else if (!portalOpenRef.current) {
          setPortalMounted(true);
        }
      }

      if (portalOpenRef.current && p > 0.001 && p < 0.999) {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        // Read live anchor bounds during 0..0.25 so reverse scrolling locks onto the Hero column seamlessly
        if (anchorRef.current && p < 0.26) {
          const live = anchorRef.current.getBoundingClientRect();
          anchorRectRef.current = {
            left: live.left,
            top: live.top,
            width: live.width,
            height: live.height,
          };
        }
        const rect = anchorRectRef.current;
        const expandT = easeOutExpo(remap(p, 0, 0.25));

        const topClip = Math.max(0, rect.top) * (1 - expandT);
        const leftClip = Math.max(0, rect.left) * (1 - expandT);
        const rightClip = Math.max(0, vw - (rect.left + rect.width)) * (1 - expandT);
        const bottomClip = Math.max(0, vh - (rect.top + rect.height)) * (1 - expandT);

        const rectCx = rect.left + rect.width * 0.5;
        const rectCy = rect.top + rect.height * 0.5;
        const cx = rectCx + (vw * 0.5 - rectCx) * expandT;
        const cy = rectCy + (vh * 0.5 - rectCy) * expandT;

        if (portalLayerRef.current) {
          portalLayerRef.current.style.clipPath = `inset(${topClip.toFixed(1)}px ${rightClip.toFixed(1)}px ${bottomClip.toFixed(1)}px ${leftClip.toFixed(1)}px)`;
        }

        const irisR = getHeroPortalIrisRadius(p, vw, vh);
        if (revealLayerRef.current) {
          revealLayerRef.current.style.clipPath = `circle(${irisR.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
        }

        applyFromPanelTransform(p);

        const showActiveHoldArc =
          pressingRef.current ||
          inputModeRef.current === 'hold' ||
          inputModeRef.current === 'auto';

        if (activeWebgl && portalEngineRef.current) {
          const inlineUnit = Math.min(rect.width, rect.height);
          const baseUnitPx = inlineUnit + (Math.min(vw, vh) - inlineUnit) * expandT;
          portalEngineRef.current.render({
            width: vw,
            height: vh,
            cx,
            cy,
            baseUnitPx,
            progress: p,
            irisRadiusPx: irisR,
            angles: anglesRef.current,
            clockSec: clockRef.current,
            pointerNdcX: ph.ndcX,
            pointerNdcY: ph.ndcY,
            pointerActive: ph.presence,
            showProgressArc: showActiveHoldArc,
            reducedMotion: reduced,
            hairlineRgba,
          });
        } else {
          drawCanvas(
            portalCanvasRef.current,
            preparedPortalRef,
            vw,
            vh,
            cx,
            cy,
            p,
            isTouchUi && showActiveHoldArc,
          );
        }
      } else {
        const anchor = anchorRef.current;
        if (anchor) {
          const w = anchor.clientWidth;
          const h = anchor.clientHeight;
          if (activeWebgl && inlineEngineRef.current) {
            inlineEngineRef.current.render({
              width: w,
              height: h,
              cx: w * 0.5,
              cy: h * 0.5,
              baseUnitPx: Math.min(w, h),
              progress: 0,
              irisRadiusPx: 0,
              angles: anglesRef.current,
              clockSec: clockRef.current,
              pointerNdcX: ph.ndcX,
              pointerNdcY: ph.ndcY,
              pointerActive: ph.presence,
              showProgressArc: false,
              reducedMotion: reduced,
              hairlineRgba,
            });
          } else {
            drawCanvas(
              inlineCanvasRef.current,
              preparedInlineRef,
              w,
              h,
              w * 0.5,
              h * 0.5,
              0,
              false,
            );
          }
        }
      }

      // 120ms lerp lag custom cursor chip
      const ptr = pointerPosRef.current;
      const chip = chipRef.current;
      if (chip && ptr.active) {
        const lerpAlpha = 1 - Math.exp(-dt * 25); // ~120ms settling time
        ptr.x += (ptr.tx - ptr.x) * lerpAlpha;
        ptr.y += (ptr.ty - ptr.y) * lerpAlpha;
        const chipFade = portalOpenRef.current ? 1 - remap(p, 0.85, 1.0) : 1;
        chip.style.transform = `translate3d(${ptr.x.toFixed(1)}px, ${ptr.y.toFixed(1)}px, 0) translate(14px, 14px)`;
        chip.style.opacity = chipFade.toFixed(3);
      }

      if (!reduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const drawReducedStatic = () => {
      if (!anchorRef.current) return;
      const w = anchorRef.current.clientWidth || 640;
      const h = anchorRef.current.clientHeight || 480;
      if (activeWebgl && inlineEngineRef.current) {
        inlineEngineRef.current.render({
          width: w,
          height: h,
          cx: w * 0.5,
          cy: h * 0.5,
          baseUnitPx: Math.min(w, h),
          progress: 0,
          irisRadiusPx: 0,
          angles: anglesRef.current,
          clockSec: clockRef.current,
          pointerNdcX: 0,
          pointerNdcY: 0,
          pointerActive: 0,
          showProgressArc: false,
          reducedMotion: true,
          hairlineRgba,
        });
      } else {
        drawCanvas(inlineCanvasRef.current, preparedInlineRef, w, h, w * 0.5, h * 0.5, 0, false);
      }
    };

    if (reduced) {
      drawReducedStatic();
      window.addEventListener('resize', drawReducedStatic);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      if (reduced) {
        window.removeEventListener('resize', drawReducedStatic);
      }
    };
  }, [
    activeWebgl,
    applyFromPanelTransform,
    focusDestinationHeading,
    getRestScrollProgress,
    getScrollBounds,
    hairlineRgba,
    hairlineStroke,
    isTouchUi,
    onComplete,
    onImmediateScrollTo,
    ringText,
    setPortalMounted,
    syncScrollLock,
    to,
  ]);

  const updatePointerNdc = (clientX: number, clientY: number) => {
    const box =
      !portalOpenRef.current && anchorRef.current
        ? anchorRef.current.getBoundingClientRect()
        : {
            left: 0,
            top: 0,
            width: window.innerWidth || 1,
            height: window.innerHeight || 1,
          };
    const nx = ((clientX - box.left) / Math.max(1, box.width)) * 2 - 1;
    const ny = -(((clientY - box.top) / Math.max(1, box.height)) * 2 - 1);
    pointerHoverRef.current.targetNdcX = Math.max(-1, Math.min(1, nx));
    pointerHoverRef.current.targetNdcY = Math.max(-1, Math.min(1, ny));
    pointerHoverRef.current.active = true;
  };

  // Pointer & touch handlers on interactive canvas
  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isTouchUi) return;
    if (!pointerPosRef.current.active) {
      pointerPosRef.current.x = e.clientX;
      pointerPosRef.current.y = e.clientY;
    }
    pointerPosRef.current.tx = e.clientX;
    pointerPosRef.current.ty = e.clientY;
    pointerPosRef.current.active = true;
    updatePointerNdc(e.clientX, e.clientY);
    if (!isHovering) setIsHovering(true);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || isTouchUi) return;
    pointerPosRef.current.x = e.clientX;
    pointerPosRef.current.y = e.clientY;
    pointerPosRef.current.tx = e.clientX;
    pointerPosRef.current.ty = e.clientY;
    pointerPosRef.current.active = true;
    updatePointerNdc(e.clientX, e.clientY);
    setIsHovering(true);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    const related = e.relatedTarget as HTMLElement | null;
    if (related && related.closest('[data-dive-portal]')) return;
    pointerPosRef.current.active = false;
    pointerHoverRef.current.active = false;
    pointerHoverRef.current.targetNdcX = 0;
    pointerHoverRef.current.targetNdcY = 0;
    setIsHovering(false);
    if (pressingRef.current) {
      releaseHold();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (e.pointerType === 'touch') {
      touchStartYRef.current = e.clientY;
      if (touchTimerRef.current !== null) window.clearTimeout(touchTimerRef.current);
      // 150ms long-press threshold so normal mobile swipe scrolling remains unblocked
      touchTimerRef.current = window.setTimeout(() => {
        touchTimerRef.current = null;
        startHold();
      }, 150);
      return;
    }
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    startHold();
  };

  const handlePointerMoveTouch = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' && touchTimerRef.current !== null) {
      if (Math.abs(e.clientY - touchStartYRef.current) > 10) {
        window.clearTimeout(touchTimerRef.current);
        touchTimerRef.current = null;
      }
    }
  };

  const handleKeyDownCanvas = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
      e.preventDefault();
      startHold();
    }
  };

  const handleKeyUpCanvas = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      releaseHold();
    }
  };

  const containerSizeClass =
    variant === 'hero-split'
      ? 'relative h-full w-full overflow-hidden bg-[var(--ink)]'
      : 'relative h-[280px] w-full overflow-hidden border-y border-[var(--line-dark)] bg-[var(--ink)] sm:h-[340px]';

  const showChip = !isTouchUi && (isHovering || isHoldingUi);
  const chipLabel = isHoldingUi ? 'RELEASE' : 'HOLD TO ENTER';

  return (
    <>
      <div
        ref={anchorRef}
        data-dive-portal
        tabIndex={0}
        role="region"
        aria-label={`Interactive broadcast satellite portal to ${to} section. Press and hold or activate Enter site button.`}
        onPointerEnter={handlePointerEnter}
        onPointerMove={(e) => {
          handlePointerMove(e);
          handlePointerMoveTouch(e);
        }}
        onPointerLeave={handlePointerLeave}
        onPointerDown={handlePointerDown}
        onPointerUp={releaseHold}
        onPointerCancel={releaseHold}
        onKeyDown={handleKeyDownCanvas}
        onKeyUp={handleKeyUpCanvas}
        onContextMenu={(e) => e.preventDefault()}
        style={{
          touchAction: isHoldingUi ? 'none' : 'pan-y',
          userSelect: 'none',
          WebkitUserSelect: 'none',
        }}
        className={`${containerSizeClass} cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)]`}
      >
        <canvas
          key={activeWebgl ? 'gl' : '2d'}
          ref={inlineCanvasRef}
          aria-hidden="true"
          className={`block h-full w-full transition-opacity duration-[var(--dur-micro)] ${
            portalOpen ? 'opacity-0' : 'opacity-100'
          }`}
        />

        {/* Edge vignette framing */}
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(circle at center, transparent 54%, rgba(20,20,20,0.58) 86%, var(--ink) 100%)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Bottom Portal Bar: Enter site button + optional touch hint aligned without overlap at any viewport */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[var(--z-sticky)] flex items-center justify-between gap-[var(--space-12)] p-[var(--space-16)] sm:p-[var(--space-24)]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              triggerAutoDive();
            }}
            className="btn-secondary-dark pointer-events-auto !min-h-11 bg-[var(--ink-nav)]"
          >
            {enterLabel}
          </button>

          {isTouchUi && (
            <div
              aria-hidden="true"
              className="type-mono pointer-events-none rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink-nav)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]"
            >
              {isHoldingUi ? 'RELEASE' : 'HOLD'}
            </div>
          )}
        </div>
      </div>

      {/* Screen reader status live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Portal overlay rendered at document.body root stacking context */}
      {portalOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            {/* Layer 1 (Bottom): Next section real DOM clipped inside expanding iris */}
            <div
              ref={revealLayerRef}
              aria-hidden="true"
              style={{
                backgroundColor: color,
                clipPath: 'circle(0px at 50% 50%)',
              }}
              className="pointer-events-none fixed inset-0 z-[var(--z-overlay)] overflow-hidden"
            >
              <div ref={revealMountRef} className="w-full" />
            </div>

            {/* Layer 2 (Above reveal layer): Dark canvas with spiraling rings & destination-out iris hole */}
            <div
              ref={portalLayerRef}
              data-dive-portal
              aria-hidden="true"
              onPointerEnter={handlePointerEnter}
              onPointerMove={(e) => {
                handlePointerMove(e);
                handlePointerMoveTouch(e);
              }}
              onPointerLeave={handlePointerLeave}
              onPointerDown={handlePointerDown}
              onPointerUp={releaseHold}
              onPointerCancel={releaseHold}
              onContextMenu={(e) => e.preventDefault()}
              style={{
                touchAction: isHoldingUi ? 'none' : 'pan-y',
                userSelect: 'none',
                WebkitUserSelect: 'none',
              }}
              className="pointer-events-auto fixed inset-0 z-[var(--z-overlay)] cursor-pointer overflow-hidden"
            >
              <canvas
                key={activeWebgl ? 'gl' : '2d'}
                ref={portalCanvasRef}
                className="block h-full w-full"
              />

              {isTouchUi && (
                <div className="type-mono pointer-events-none absolute bottom-[var(--space-24)] left-1/2 -translate-x-1/2 rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink-nav)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]">
                  {isHoldingUi ? 'RELEASE' : 'HOLD'}
                </div>
              )}
            </div>
          </>,
          document.body,
        )}

      {/* Custom Cursor Chip (120ms lerp lag, mono 12px uppercase, 2px radius) */}
      {showChip &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={chipRef}
            aria-hidden="true"
            style={{
              transform: `translate3d(${pointerPosRef.current.x.toFixed(1)}px, ${pointerPosRef.current.y.toFixed(1)}px, 0) translate(14px, 14px)`,
            }}
            className="type-mono pointer-events-none fixed left-0 top-0 z-[var(--z-cursor)] whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink)] px-[var(--space-12)] py-[var(--space-4)] leading-none text-[var(--text-on-dark)]"
          >
            {chipLabel}
          </div>,
          document.body,
        )}

      {/* Reduced-motion 400ms crossfade overlay */}
      {reducedFadeActive &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={reducedOverlayRef}
            aria-hidden="true"
            style={{ backgroundColor: color, opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-[var(--z-overlay)]"
          />,
          document.body,
        )}
    </>
  );
}
