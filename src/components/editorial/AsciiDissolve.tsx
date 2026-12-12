import React, { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../../utils/motion';

interface AsciiDissolveProps {
  direction: 'light-to-dark' | 'dark-to-light';
}

const TRANSIENT_BAND =
  '· 0 + : 1 · * + : · 0 1 · : + · * 0 : · 1 · + : 0 · * + 1 : · 0 · + * · : 1 · 0 + : 1';

export function AsciiDissolve({ direction }: AsciiDissolveProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const hasMountedIntersectingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const [pulsing, setPulsing] = useState(false);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      return;
    }

    const triggerPulse = () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      setPulsing(true);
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
          triggerPulse();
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
  }, []);

  const lineClass =
    direction === 'light-to-dark' ? 'border-[#141414]/14' : 'border-[#EFECE6]/14';

  return (
    <div
      ref={sentinelRef}
      aria-hidden="true"
      className={`pointer-events-none relative z-20 h-px w-full border-t ${lineClass}`}
    >
      {pulsing && (
        <div className="animate-boundary-dissolve absolute inset-x-0 -top-3 flex h-6 items-center overflow-hidden bg-gradient-to-r from-transparent via-[#2EF2C0]/16 to-transparent">
          <div className="w-full whitespace-nowrap text-center font-mono text-[10px] tracking-[0.48em] text-[#2EF2C0]/85">
            {TRANSIENT_BAND} {TRANSIENT_BAND}
          </div>
        </div>
      )}
    </div>
  );
}
