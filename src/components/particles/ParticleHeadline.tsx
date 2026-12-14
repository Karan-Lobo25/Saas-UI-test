import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  generateTextFormation,
} from '../../particles/formations';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { PARTICLE_TOKENS, hash01, smootherstep } from '../../particles/tokens';

export interface ParticleHeadlineProps {
  id?: string;
  /** Plain string (use `\n` for explicit line breaks) */
  text: string;
  /** Text & particle color hex (e.g. '#F2EFE9' on dark, '#141414' on light) */
  color?: string;
  className?: string;
  style?: React.CSSProperties;
  /** Optional external trigger key fired by ParticleDirector (e.g. 'stats-headline') */
  triggerId?: string;
}

export function ParticleHeadline({
  id,
  text,
  color = '#F2EFE9',
  className = '',
  style,
  triggerId,
}: ParticleHeadlineProps) {
  const {
    effectsDisabled,
    degradeTier,
    registerFormation,
    unregisterFormation,
    subscribeHeadlineTrigger,
  } = useParticleDirector();

  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'idle' | 'assembling' | 'settled'>(() =>
    effectsDisabled ? 'settled' : 'idle',
  );
  const cleanupRef = useRef<(() => void) | null>(null);
  const isPlayingRef = useRef(false);
  const wasVisibleRef = useRef(false);
  const pointerRef = useRef({ x: -999, y: -999, active: false });

  const startAssembly = useCallback(
    (fromEdges: boolean) => {
      cleanupRef.current?.();
      cleanupRef.current = null;

      if (effectsDisabled) {
        isPlayingRef.current = false;
        setPhase('settled');
        return;
      }

      const el = headingRef.current;
      const canvas = canvasRef.current;
      if (!el || !canvas) {
        isPlayingRef.current = false;
        setPhase('settled');
        return;
      }

      isPlayingRef.current = true;
      setPhase('assembling');

      const rect = el.getBoundingClientRect();
      const w = Math.max(120, rect.width);
      const h = Math.max(40, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const computed = window.getComputedStyle(el);
      const font = `${computed.fontWeight || 500} ${computed.fontSize || '44px'} ${computed.fontFamily || '"Inter Tight", sans-serif'}`;
      const lineHeightPx = parseFloat(computed.lineHeight) || parseFloat(computed.fontSize) * 1.04;

      const isMobile = window.innerWidth < 768;
      const baseMax = isMobile ? 380 : 950;
      const maxPts = Math.round(baseMax * (degradeTier === 1 ? 0.5 : 1));

      const formation = generateTextFormation(text, w, h, maxPts, {
        font,
        lineHeight: lineHeightPx,
      });

      if (formation.count === 0) {
        isPlayingRef.current = false;
        setPhase('settled');
        return;
      }

      const formationKey = `headline:${id || text.slice(0, 18)}`;
      registerFormation(formationKey, formation.count);

      // Compute starting scattered offsets (from outer/iris edges if fromEdges, else compact scatter)
      const originXY = new Float32Array(formation.count * 2);
      const offsetXY = new Float32Array(formation.count * 2);
      const velXY = new Float32Array(formation.count * 2);
      const cx = w * 0.5;
      const cy = h * 0.5;

      for (let i = 0; i < formation.count; i++) {
        const tx = formation.positions[i * 3];
        const ty = formation.positions[i * 3 + 1];
        const angle = Math.atan2(ty - cy, tx - cx) + (hash01(i, 6.1) - 0.5) * 0.9;
        const dist = fromEdges
          ? 140 + hash01(i, 7.9) * 260
          : 26 + hash01(i, 7.9) * 68;
        originXY[i * 2] = tx + Math.cos(angle) * dist;
        originXY[i * 2 + 1] = ty + Math.sin(angle) * dist;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        unregisterFormation(formationKey);
        isPlayingRef.current = false;
        setPhase('settled');
        return;
      }

      const durationMs = PARTICLE_TOKENS.motion.durationAssembleMs; // ~900ms
      const start = performance.now();
      let lastNow = start;
      let rafId = 0;
      let disposed = false;

      const draw = (now: number) => {
        if (disposed) return;
        const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.05);
        lastNow = now;
        const elapsed = now - start;
        const rawP = Math.min(1, elapsed / durationMs);

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        // Crossfade particles out over the last 220ms as real DOM text fades in
        const particleOpacity = rawP < 0.76 ? 1 : 1 - (rawP - 0.76) / 0.24;
        const dotColor = color;
        const ptr = pointerRef.current;

        for (let i = 0; i < formation.count; i++) {
          const stagger = formation.stagger[i];
          const local = Math.min(1, Math.max(0, (rawP - stagger) / 0.65));
          const t = smootherstep(local);

          const bx = originXY[i * 2] + (formation.positions[i * 3] - originXY[i * 2]) * t;
          const by = originXY[i * 2 + 1] + (formation.positions[i * 3 + 1] - originXY[i * 2 + 1]) * t;

          // Pointer hover repel (radius ~120px, spring return) strictly while in particle state
          let fx = 0;
          let fy = 0;
          if (ptr.active && rawP < 0.88) {
            const dx = bx + offsetXY[i * 2] - ptr.x;
            const dy = by + offsetXY[i * 2 + 1] - ptr.y;
            const d = Math.hypot(dx, dy);
            if (d < 120 && d > 0.5) {
              const push = ((120 - d) / 120) * 520;
              fx = (dx / d) * push;
              fy = (dy / d) * push;
            }
          }
          // Spring back offsetXY -> 0
          velXY[i * 2] += (fx - offsetXY[i * 2] * 95 - velXY[i * 2] * 16) * dt;
          velXY[i * 2 + 1] += (fy - offsetXY[i * 2 + 1] * 95 - velXY[i * 2 + 1] * 16) * dt;
          offsetXY[i * 2] += velXY[i * 2] * dt;
          offsetXY[i * 2 + 1] += velXY[i * 2 + 1] * dt;

          const px = bx + offsetXY[i * 2];
          const py = by + offsetXY[i * 2 + 1];

          ctx.globalAlpha = particleOpacity * (0.65 + 0.35 * t);
          ctx.fillStyle = i % 14 === 0 ? PARTICLE_TOKENS.colors.teal : dotColor;
          const sz = i % 5 === 0 ? PARTICLE_TOKENS.sizesPx.md : PARTICLE_TOKENS.sizesPx.sm;
          ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }

        ctx.restore();

        // Fade real DOM heading smoothly from 72% -> 100%
        if (el) {
          const domOpacity = rawP < 0.72 ? 0 : Math.min(1, (rawP - 0.72) / 0.28);
          el.style.opacity = domOpacity.toFixed(3);
        }

        if (rawP < 1) {
          rafId = requestAnimationFrame(draw);
        } else {
          if (el) el.style.opacity = '';
          unregisterFormation(formationKey);
          isPlayingRef.current = false;
          cleanupRef.current = null;
          setPhase('settled');
        }
      };

      el.style.opacity = '0';
      rafId = requestAnimationFrame(draw);

      cleanupRef.current = () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        unregisterFormation(formationKey);
        if (el) el.style.opacity = '';
        isPlayingRef.current = false;
      };
    },
    [degradeTier, effectsDisabled, id, registerFormation, text, unregisterFormation, color],
  );

  // Trigger whenever scrolled back into view after leaving viewport
  useEffect(() => {
    if (effectsDisabled) {
      cleanupRef.current?.();
      cleanupRef.current = null;
      wasVisibleRef.current = false;
      setPhase('settled');
      return;
    }
    const el = headingRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setPhase('settled');
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting) {
          wasVisibleRef.current = false;
          if (isPlayingRef.current) {
            cleanupRef.current?.();
            cleanupRef.current = null;
            setPhase('settled');
          }
          return;
        }
        if (entry.intersectionRatio >= 0.2 && !wasVisibleRef.current) {
          wasVisibleRef.current = true;
          startAssembly(false);
        }
      },
      { threshold: [0, 0.2] },
    );
    io.observe(el);

    let unsub: (() => void) | undefined;
    if (triggerId) {
      unsub = subscribeHeadlineTrigger(triggerId, () => {
        wasVisibleRef.current = true;
        startAssembly(true);
      });
    }

    return () => {
      io.disconnect();
      unsub?.();
      cleanupRef.current?.();
      cleanupRef.current = null;
    };
  }, [effectsDisabled, startAssembly, subscribeHeadlineTrigger, triggerId]);

  const lines = text.split('\n');

  return (
    <div
      className="relative"
      onPointerMove={(e) => {
        if (phase !== 'assembling' || e.pointerType === 'touch') return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = e.clientX - rect.left;
        pointerRef.current.y = e.clientY - rect.top;
        pointerRef.current.active = true;
      }}
      onPointerLeave={() => {
        pointerRef.current.active = false;
      }}
    >
      <h2 id={id} ref={headingRef} className={className} style={style}>
        {lines.map((line, idx) => (
          <React.Fragment key={line + idx}>
            {line}
            {idx < lines.length - 1 && <br />}
          </React.Fragment>
        ))}
      </h2>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          phase === 'assembling' && !effectsDisabled ? 'block' : 'hidden'
        }`}
      />
    </div>
  );
}
