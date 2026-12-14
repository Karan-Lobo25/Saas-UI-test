import React, { useEffect, useRef, useState } from 'react';
import { HalftoneDot, sampleImageHalftoneDots } from '../../particles/formations';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { PARTICLE_TOKENS, smootherstep } from '../../particles/tokens';

interface ParticleImageProps {
  src: string;
  alt: string;
  className?: string;
  onSettledChange?: (settled: boolean) => void;
}

export function ParticleImage({
  src,
  alt,
  className = '',
  onSettledChange,
}: ParticleImageProps) {
  const { effectsDisabled, webglSupported, degradeTier, registerFormation, unregisterFormation } =
    useParticleDirector();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dotsRef = useRef<HalftoneDot[] | null>(null);
  const resolvedRef = useRef(false);
  const [resolved, setResolved] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const shouldUseHalftone = !effectsDisabled && webglSupported && degradeTier < 2 && !imgFailed;

  // Notify parent when particles have settled so caption row reveals cleanly after
  useEffect(() => {
    onSettledChange?.(!shouldUseHalftone || resolved);
  }, [onSettledChange, resolved, shouldUseHalftone]);

  useEffect(() => {
    if (!shouldUseHalftone) {
      setResolved(true);
      return;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const formationKey = `halftone:${src.slice(-24)}`;
    let rafId = 0;
    let disposed = false;

    const renderDots = (resolveP: number) => {
      const dots = dotsRef.current;
      if (!dots || disposed) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 350;
      const dpr = Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const t = smootherstep(resolveP);
      const alpha = 1 - t;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      if (alpha <= 0.01) {
        ctx.restore();
        return;
      }

      ctx.fillStyle = '#141414';
      ctx.globalAlpha = alpha;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        const mono = Math.round(d.lum * 235);
        const r = Math.round(mono + (d.r - mono) * t);
        const g = Math.round(mono + (d.g - mono) * t);
        const b = Math.round(mono + (d.b - mono) * t);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius * (1 + t * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const resolveToImage = () => {
      if (resolvedRef.current || disposed) return;
      resolvedRef.current = true;
      const start = performance.now();
      const duration = PARTICLE_TOKENS.motion.durationBaseMs; // 600ms

      const step = (now: number) => {
        if (disposed) return;
        const p = Math.min(1, (now - start) / duration);
        renderDots(p);
        if (p < 1) {
          rafId = requestAnimationFrame(step);
        } else {
          unregisterFormation(formationKey);
          setResolved(true);
        }
      };
      rafId = requestAnimationFrame(step);
    };

    const imgProbe = new Image();
    imgProbe.crossOrigin = 'anonymous';
    imgProbe.src = src;
    imgProbe.onload = () => {
      if (disposed) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 350;
      const isMobile = window.innerWidth < 768;
      const cols = isMobile ? 28 : degradeTier === 1 ? 26 : 42;
      const rows = isMobile ? 18 : degradeTier === 1 ? 16 : 26;
      const dots = sampleImageHalftoneDots(imgProbe, w, h, cols, rows);
      dotsRef.current = dots;
      registerFormation(formationKey, dots.length);
      renderDots(0);
    };
    imgProbe.onerror = () => {
      setImgFailed(true);
      setResolved(true);
    };

    // Resolve smoothly when scrolled near center of viewport
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          resolveToImage();
          io.disconnect();
        }
      },
      { rootMargin: '-22% 0px -22% 0px', threshold: 0.35 },
    );
    io.observe(container);

    const onTriggerHover = () => resolveToImage();
    container.addEventListener('pointerenter', onTriggerHover, { passive: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      container.removeEventListener('pointerenter', onTriggerHover);
      unregisterFormation(formationKey);
    };
  }, [degradeTier, registerFormation, shouldUseHalftone, src, unregisterFormation]);

  return (
    <div ref={containerRef} className={`mono-gallery-frame relative overflow-hidden bg-[var(--ink)] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={() => setImgLoaded(true)}
        onError={() => {
          setImgFailed(true);
          setResolved(true);
        }}
        className={`h-full w-full object-cover object-center transition-opacity duration-500 ${
          imgLoaded || !shouldUseHalftone ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {shouldUseHalftone && !resolved && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
}
