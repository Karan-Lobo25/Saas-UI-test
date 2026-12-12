import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PortalRoute } from '../../data/catalog';
import { MOTION, prefersReducedMotion } from '../../utils/motion';
import { DigitalRoundaboutMark } from '../Logos';

const HeroRingsCanvas = lazy(() =>
  import('../three/HeroRingsCanvas').then((mod) => ({ default: mod.HeroRingsCanvas })),
);

interface HeroProps {
  onScheduleDemo: () => void;
  onExploreSuite: () => void;
  onDiveDeeper: () => void;
  onNavigate: (route: PortalRoute) => void;
}

export function Hero({
  onScheduleDemo,
  onExploreSuite,
  onDiveDeeper,
  onNavigate,
}: HeroProps) {
  const entranceRef = useRef<HTMLDivElement | null>(null);

  // Orchestrated hero entrance (<900ms): headline lines -> supporting copy -> CTA
  useEffect(() => {
    const root = entranceRef.current;
    if (!root || prefersReducedMotion() || typeof root.animate !== 'function') return;

    const lines = Array.from(root.querySelectorAll<HTMLElement>('[data-hero-line]'));
    const sub = root.querySelector<HTMLElement>('[data-hero-sub]');
    const cta = root.querySelector<HTMLElement>('[data-hero-cta]');

    const anims: Animation[] = [];
    const animateIn = (el: HTMLElement, delay: number, distance: number, duration: number) => {
      el.style.willChange = 'transform, opacity';
      const anim = el.animate(
        [
          { opacity: 0, transform: `translate3d(0, ${distance}px, 0)` },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        {
          duration,
          delay,
          easing: MOTION.EASE_OUT_CSS,
          fill: 'backwards',
        },
      );
      anim.onfinish = () => {
        el.style.willChange = 'auto';
      };
      anims.push(anim);
    };

    lines.forEach((line, idx) => animateIn(line, idx * 60, 16, 460));
    if (sub) animateIn(sub, 140, 16, 440);
    if (cta) animateIn(cta, 220, 14, 420);

    return () => {
      anims.forEach((a) => a.cancel());
      [...lines, sub, cta].forEach((el) => {
        if (el) el.style.willChange = 'auto';
      });
    };
  }, []);

  return (
    <section
      id="hero"
      className="relative isolate border-b border-[#141414]/14 bg-[#EFECE6] text-[#141414]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:min-h-[100svh] lg:grid-cols-12">
        {/* Left Half: Warm Off-White Editorial Panel */}
        <div
          ref={entranceRef}
          className="flex flex-col justify-between px-5 pb-12 pt-24 sm:px-8 lg:col-span-6 lg:pb-14 lg:pt-28"
        >
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
              <DigitalRoundaboutMark className="h-4 w-4 text-[#141414]" />
              <span>BROADCAST &amp; AI AUTOMATION PLATFORM</span>
            </div>

            <div className="mt-8">
              <h1
                className="text-balance font-medium tracking-[-0.035em] text-[#141414]"
                style={{ fontSize: 'var(--text-hero)', lineHeight: 0.98 }}
              >
                <span className="block overflow-hidden">
                  <span data-hero-line className="block">
                    Every signal,
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-hero-line className="block">
                    everywhere.
                  </span>
                </span>
              </h1>
            </div>

            <p
              data-hero-sub
              className="mt-6 max-w-[50ch] text-[15px] leading-[1.6] text-[#141414]/78 sm:text-base"
            >
              Eight broadcast and AI applications unified under DRPulse 360, alongside the
              d-Kagaz 10.3-inch Mobius E Ink tablet.
            </p>

            {/* Two Clean Actions Only: Solid Primary + Quiet Text Link */}
            <div data-hero-cta className="mt-9 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={onScheduleDemo}
                className="btn-interactive inline-flex h-11 items-center justify-center rounded-[4px] bg-[#141414] px-5 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#EFECE6] hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
              >
                Schedule demo
              </button>

              <button
                type="button"
                data-cursor="VIEW"
                onClick={onExploreSuite}
                className="link-editorial inline-flex min-h-11 items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#141414] hover:text-[#0A7B5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7B5E]"
              >
                <span>Explore the suite</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Scroll Hint */}
          <div className="mt-12 flex items-center justify-between border-t border-[#141414]/14 pt-5">
            <button
              type="button"
              onClick={onDiveDeeper}
              className="group inline-flex min-h-11 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/78 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#141414]/30 transition-transform duration-150 group-hover:translate-y-0.5">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>SCROLL TO DIVE IN</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/e-note')}
              className="link-editorial font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/78 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7B5E]"
            >
              <span>D-KAGAZ STUDIO</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Half: Full 100svh Black Interactive Three.js Typographic Rings */}
        <div className="h-[52svh] min-h-[380px] lg:col-span-6 lg:h-[100svh] lg:border-l lg:border-[#141414]/14">
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-[#141414]">
                <span className="font-mono text-xs uppercase tracking-[0.08em] text-[#EFECE6]/72">
                  INITIALIZING SIGNAL RINGS...
                </span>
              </div>
            }
          >
            <HeroRingsCanvas onHoldComplete={onDiveDeeper} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
