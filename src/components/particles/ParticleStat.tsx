import React, { useCallback, useEffect, useRef, useState } from 'react';
import { generateTextFormation } from '../../particles/formations';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { PARTICLE_TOKENS, hash01, smootherstep } from '../../particles/tokens';
import { useCountUp } from '../../utils/motion';

interface ParticleStatProps {
  raw: string;
  active: boolean;
}

export function ParticleStat({ raw, active }: ParticleStatProps) {
  const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const suffix = match ? match[2] : raw;
  const formatted = useCountUp(target, decimals, active);

  const { effectsDisabled, degradeTier, registerFormation, unregisterFormation } =
    useParticleDirector();
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [animating, setAnimating] = useState(false);
  const wasVisibleRef = useRef(false);
  const animCancelRef = useRef<(() => void) | null>(null);

  const runBurstReform = useCallback(
    (durationMs: number, mode: 'assemble' | 'hover-disperse') => {
      if (effectsDisabled) return;
      animCancelRef.current?.();

      const host = hostRef.current;
      const canvas = canvasRef.current;
      if (!host || !canvas) return;

      const rect = host.getBoundingClientRect();
      const w = Math.max(80, rect.width);
      const h = Math.max(36, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      const computed = window.getComputedStyle(host);
      const font = `${computed.fontWeight || 500} ${computed.fontSize || '36px'} ${computed.fontFamily || '"JetBrains Mono", monospace'}`;
      const maxPts = Math.round((window.innerWidth < 768 ? 85 : 190) * (degradeTier === 1 ? 0.5 : 1));
      const formation = generateTextFormation(raw, w, h, maxPts, { font });
      if (formation.count === 0) return;

      const key = `stat:${raw}`;
      registerFormation(key, formation.count);
      setAnimating(true);

      const offsets = new Float32Array(formation.count * 2);
      for (let i = 0; i < formation.count; i++) {
        const angle = hash01(i, 3.3) * Math.PI * 2;
        const dist = mode === 'assemble' ? 18 + hash01(i, 7.1) * 34 : 10 + hash01(i, 7.1) * 22;
        offsets[i * 2] = Math.cos(angle) * dist;
        offsets[i * 2 + 1] = Math.sin(angle) * dist;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        unregisterFormation(key);
        setAnimating(false);
        return;
      }

      const start = performance.now();
      let rafId = 0;
      let disposed = false;

      const tick = (now: number) => {
        if (disposed) return;
        const p = Math.min(1, (now - start) / durationMs);

        // Hover mode disperses out then re-forms smoothly over 300ms; assemble mode gathers 0->1
        const disp =
          mode === 'hover-disperse'
            ? Math.sin(p * Math.PI)
            : 1 - smootherstep(Math.min(1, p / 0.85));

        const particleAlpha =
          mode === 'hover-disperse'
            ? Math.sin(p * Math.PI) * 0.92
            : p < 0.72
              ? 0.95
              : (1 - (p - 0.72) / 0.28) * 0.95;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        for (let i = 0; i < formation.count; i++) {
          const px = formation.positions[i * 3] + offsets[i * 2] * disp;
          const py = formation.positions[i * 3 + 1] + offsets[i * 2 + 1] * disp;
          ctx.globalAlpha = Math.max(0, particleAlpha);
          ctx.fillStyle =
            i % 7 === 0 ? PARTICLE_TOKENS.colors.teal : PARTICLE_TOKENS.colors.offWhite;
          const sz = PARTICLE_TOKENS.sizesPx.sm;
          ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
        ctx.restore();

        if (host) {
          host.style.opacity =
            mode === 'hover-disperse'
              ? (1 - disp * 0.75).toFixed(3)
              : p < 0.65
                ? '0.18'
                : Math.min(1, 0.18 + ((p - 0.65) / 0.35) * 0.82).toFixed(3);
        }

        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          if (host) host.style.opacity = '';
          unregisterFormation(key);
          animCancelRef.current = null;
          setAnimating(false);
        }
      };

      rafId = requestAnimationFrame(tick);
      const cancel = () => {
        disposed = true;
        cancelAnimationFrame(rafId);
        unregisterFormation(key);
        if (host) host.style.opacity = '';
        setAnimating(false);
      };
      animCancelRef.current = cancel;
    },
    [degradeTier, effectsDisabled, raw, registerFormation, unregisterFormation],
  );

  useEffect(() => {
    if (!active || effectsDisabled) {
      animCancelRef.current?.();
      animCancelRef.current = null;
      wasVisibleRef.current = false;
      return;
    }

    const host = hostRef.current;
    if (!host || typeof IntersectionObserver === 'undefined') {
      runBurstReform(720, 'assemble');
      return () => {
        animCancelRef.current?.();
      };
    }

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!entry.isIntersecting) {
          wasVisibleRef.current = false;
          animCancelRef.current?.();
          animCancelRef.current = null;
          return;
        }
        if (entry.intersectionRatio >= 0.2 && !wasVisibleRef.current) {
          wasVisibleRef.current = true;
          runBurstReform(720, 'assemble');
        }
      },
      { threshold: [0, 0.2] },
    );
    io.observe(host);

    return () => {
      io.disconnect();
      animCancelRef.current?.();
      animCancelRef.current = null;
    };
  }, [active, effectsDisabled, runBurstReform]);

  return (
    <span
      className="relative inline-block"
      onPointerEnter={(e) => {
        if (e.pointerType === 'touch' || effectsDisabled || animating) return;
        runBurstReform(300, 'hover-disperse');
      }}
    >
      <span ref={hostRef} className="inline-block tabular-nums">
        {match ? (
          <>
            {formatted}
            {suffix}
          </>
        ) : (
          raw
        )}
      </span>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full ${
          animating && !effectsDisabled ? 'block' : 'hidden'
        }`}
      />
    </span>
  );
}
