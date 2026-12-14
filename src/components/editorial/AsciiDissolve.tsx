import React, { useEffect, useRef, useState } from 'react';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { prefersReducedMotion } from '../../utils/motion';

interface AsciiDissolveProps {
  direction: 'light-to-dark' | 'dark-to-light';
}

const TRANSIENT_BAND =
  '· 0 + : 1 · * + : · 0 1 · : + · * 0 : · 1 · + : 0 · * + 1 : · 0 · + * · : 1 · 0 + : 1';

export function AsciiDissolve({ direction }: AsciiDissolveProps) {
  const { emitSectionWipe, effectsDisabled } = useParticleDirector();
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const hasMountedIntersectingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || effectsDisabled || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const triggerPulse = (topY: number) => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      setPulsing(true);
      emitSectionWipe(topY, direction === 'light-to-dark');
      timerRef.current = window.setTimeout(() => {
        setPulsing(false);
        timerRef.current = null;
      }, 620);
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (!hasMountedIntersectingRef.current) {
          hasMountedIntersectingRef.current = true;
          if (!entry.isIntersecting) return;
        }
        if (entry.isIntersecting) {
          triggerPulse(entry.boundingClientRect.top);
        }
      },
      { rootMargin: '-35% 0px -35% 0px', threshold: 0 },
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [direction, effectsDisabled, emitSectionWipe]);

  const lineClass =
    direction === 'light-to-dark' ? 'border-[var(--line-light)]' : 'border-[var(--line-dark)]';

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      className={`pointer-events-none relative z-[var(--z-base)] h-px w-full border-t ${lineClass}`}
    >
      {pulsing && (
        <div className="animate-boundary-dissolve absolute inset-x-0 -top-3 flex h-6 items-center overflow-hidden bg-[var(--accent-tint)]">
          <div className="type-mono w-full whitespace-nowrap text-center tracking-[0.42em] text-[var(--accent)]">
            {TRANSIENT_BAND} {TRANSIENT_BAND}
          </div>
        </div>
      )}
    </div>
  );
}
