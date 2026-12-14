import React, { useEffect, useRef } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { PortalRoute } from '../../data/catalog';
import { MOTION, prefersReducedMotion } from '../../utils/motion';
import { DigitalRoundaboutMark } from '../Logos';
import { DiveTransition } from './DiveTransition';

interface HeroProps {
  onScheduleDemo: () => void;
  onExploreSuite: () => void;
  onDiveDeeper: () => void;
  onNavigate: (route: PortalRoute) => void;
  onScrollLock?: (locked: boolean) => void;
  onImmediateScrollTo?: (y: number) => void;
}

export function Hero({
  onScheduleDemo,
  onExploreSuite,
  onDiveDeeper,
  onNavigate,
  onScrollLock,
  onImmediateScrollTo,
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
      className="section-shell section-light border-b border-[var(--line-light)]"
    >
      <div className="mx-auto grid max-w-[var(--container-max)] grid-cols-1 lg:min-h-[100svh] lg:grid-cols-12">
        {/* Left Half: Warm Off-White Editorial Panel */}
        <div
          ref={entranceRef}
          data-dive-away
          className="flex flex-col justify-between px-[var(--gutter-mobile)] pb-[var(--space-48)] pt-[var(--space-96)] sm:px-[var(--gutter-desktop)] lg:col-span-6 lg:pb-[var(--space-64)] lg:pt-[var(--space-128)]"
        >
          <div>
            <div className="type-mono flex items-center gap-[var(--space-12)] text-[var(--text-on-light-muted)]">
              <DigitalRoundaboutMark className="h-4 w-4 text-[var(--text-on-light)]" />
              <span>BROADCAST &amp; AI AUTOMATION PLATFORM</span>
            </div>

            <div className="mt-[var(--space-32)]">
              <h1 className="type-display text-[var(--text-on-light)]">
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
              className="type-body mt-[var(--space-24)] text-[var(--text-on-light-muted)]"
            >
              Eight broadcast and AI applications unified under DRPulse 360, alongside the
              d-Kagaz 10.3-inch Mobius E Ink tablet.
            </p>

            {/* Two Clean Actions Only: Solid Primary + Quiet Text Link */}
            <div data-hero-cta className="mt-[var(--space-32)] flex flex-wrap items-center gap-[var(--space-24)]">
              <button
                type="button"
                data-particle-btn
                onClick={onScheduleDemo}
                className="btn-primary-light"
              >
                Schedule demo
              </button>

              <button
                type="button"
                data-cursor="VIEW"
                onClick={onExploreSuite}
                className="link-editorial type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] font-medium text-[var(--text-on-light)] hover:text-[var(--accent-light)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-light)]"
              >
                <span>Explore the suite</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Bottom Scroll Hint */}
          <div className="mt-[var(--space-48)] flex flex-wrap items-center justify-between gap-[var(--space-16)] border-t border-[var(--line-light)] pt-[var(--space-24)]">
            <button
              type="button"
              onClick={onDiveDeeper}
              className="group type-mono inline-flex min-h-11 items-center gap-[var(--space-12)] text-[var(--text-on-light-muted)] hover:text-[var(--text-on-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--line-light-strong)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-y-0.5">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>SCROLL TO DIVE IN</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/e-note')}
              className="link-editorial type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] text-[var(--text-on-light-muted)] hover:text-[var(--text-on-light)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-light)]"
            >
              <span>D-KAGAZ STUDIO</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Half: Full 100svh Black Interactive Hold-to-Dive Portal */}
        <div className="h-[52svh] min-h-[380px] lg:col-span-6 lg:h-[100svh] lg:border-l lg:border-[var(--line-light)]">
          <DiveTransition
            from="hero"
            to="stats"
            color="#141414"
            variant="hero-split"
            triggerHeadlineId="stats-headline"
            enterLabel="Enter site"
            onScrollLock={onScrollLock}
            onImmediateScrollTo={onImmediateScrollTo}
          />
        </div>
      </div>
    </section>
  );
}
