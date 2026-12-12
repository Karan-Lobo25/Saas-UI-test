import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface AsciiDissolveProps {
  direction: 'light-to-dark' | 'dark-to-light';
}

const NOISE_ROWS = [
  '· 0 + : 1 · · * + : · 0 1 · : + · · * 0 : · 1 · + : 0 · · * + 1 : · 0 · + * · : 1',
  ': + · 1 * 0 : · + 1 · : * 0 + · : 1 · + 0 : · * 1 + · : 0 * + · 1 : · + 0 * · : 1',
  '0 * + : · 1 0 + : · * 1 : 0 + · * 1 : 0 · + * 1 : 0 · + * 1 : 0 · + * 1 : 0 · + *',
];

export function AsciiDissolve({ direction }: AsciiDissolveProps) {
  const bandRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = bandRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rows = el.querySelectorAll<HTMLElement>('[data-dissolve-row]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rows,
        { opacity: 0.25, x: (idx) => (idx % 2 === 0 ? -18 : 18) },
        {
          opacity: 0.85,
          x: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 92%',
            end: 'bottom 45%',
            scrub: 0.4,
          },
        },
      );
    }, bandRef);

    return () => ctx.revert();
  }, []);

  const topBg = direction === 'light-to-dark' ? 'bg-[#EFECE6]' : 'bg-[#141414]';
  const midBg = direction === 'light-to-dark' ? 'bg-[#141414]' : 'bg-[#EFECE6]';
  const textCol = direction === 'light-to-dark' ? 'text-[#EFECE6]/40' : 'text-[#141414]/35';

  return (
    <div
      ref={bandRef}
      aria-hidden="true"
      className="relative w-full select-none overflow-hidden"
    >
      <div className={`${topBg} border-b border-current/10 py-1.5`}>
        <div
          data-dissolve-row
          className={`whitespace-nowrap font-mono text-[10px] tracking-[0.42em] ${
            direction === 'light-to-dark' ? 'text-[#141414]/45' : 'text-[#EFECE6]/40'
          }`}
        >
          {NOISE_ROWS[0]} {NOISE_ROWS[1]}
        </div>
      </div>
      <div className={`${midBg} py-1.5`}>
        <div
          data-dissolve-row
          className={`whitespace-nowrap font-mono text-[10px] tracking-[0.42em] ${textCol}`}
        >
          {NOISE_ROWS[2]} {NOISE_ROWS[0]}
        </div>
      </div>
    </div>
  );
}
