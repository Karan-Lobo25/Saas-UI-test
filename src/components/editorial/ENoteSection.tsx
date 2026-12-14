import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DKAGAZ_AVAILABILITY, DKAGAZ_SPECS } from '../../data/catalog';
import { prefersReducedMotion, useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';

gsap.registerPlugin(ScrollTrigger);

const DKagaz3DViewport = lazy(() =>
  import('../three/DKagaz3DViewport').then((mod) => ({ default: mod.DKagaz3DViewport })),
);

interface ENoteSectionProps {
  onOpenFullENote: () => void;
}

export function ENoteSection({ onOpenFullENote }: ENoteSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [scrollExplosion, setScrollExplosion] = useState(0);
  const explosionRef = useRef(0);

  useRevealOnce(sectionRef);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || prefersReducedMotion()) return;

    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: '+=1400',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.35,
        onUpdate: (self) => {
          const next = Number(self.progress.toFixed(3));
          if (Math.abs(next - explosionRef.current) >= 0.005 || next === 0 || next === 1) {
            explosionRef.current = next;
            setScrollExplosion(next);
          }
        },
      });
      return () => st.kill();
    });

    mm.add('(max-width: 1023px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom 35%',
        scrub: 0.35,
        onUpdate: (self) => {
          const next = Number(self.progress.toFixed(3));
          if (Math.abs(next - explosionRef.current) >= 0.005 || next === 0 || next === 1) {
            explosionRef.current = next;
            setScrollExplosion(next);
          }
        },
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, []);

  return (
    <section
      id="e-note"
      ref={sectionRef}
      className="section-shell section-light z-[var(--z-base)] border-t border-[var(--line-light)] py-[var(--space-64)] lg:flex lg:h-[100svh] lg:min-h-[680px] lg:max-h-[960px] lg:flex-col lg:justify-center lg:py-[var(--space-48)]"
    >
      <div className="container-grid">
        <div className="grid grid-cols-1 items-center gap-[var(--space-48)] lg:grid-cols-12 lg:gap-[var(--space-64)]">
          {/* Left: Hardware Copy + Uniform 2-Column Hairline Spec Table */}
          <div className="lg:col-span-5" data-reveal>
            <p className="type-mono text-[var(--text-on-light-muted)]">
              <span className="font-medium text-[var(--text-on-light)]">005</span> / D-KAGAZ E-NOTE
            </p>
            <ParticleHeadline
              text="10.3-inch Mobius digital paper."
              color="#141414"
              className="type-h2 mt-[var(--space-12)] text-[var(--text-on-light)]"
            />
            <p className="type-body mt-[var(--space-16)] text-[var(--text-on-light-muted)]">
              Glass-free plastic substrate under 400 g with a battery-free 4,096-level Wacom stylus
              and four-week endurance.
            </p>

            {/* Uniform 2-Column Hairline Mono Spec Table */}
            <dl className="mt-[var(--space-24)] grid grid-cols-1 divide-y divide-[var(--line-light)] border-y border-[var(--line-light)] sm:grid-cols-2 sm:divide-y-0">
              {DKAGAZ_SPECS.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`px-[var(--space-12)] py-[var(--space-16)] transition-colors duration-[var(--dur-micro)] hover:bg-[var(--paper-hover)] ${
                    idx % 2 === 1 ? 'sm:border-l sm:border-[var(--line-light)]' : ''
                  } ${idx >= 2 ? 'sm:border-t sm:border-[var(--line-light)]' : ''}`}
                >
                  <dt className="type-mono text-[var(--text-on-light-muted)]">
                    {spec.label}
                  </dt>
                  <dd className="type-small mt-[var(--space-4)] text-[var(--text-on-light)]">
                    {spec.detail}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-[var(--space-32)] flex flex-wrap items-center gap-[var(--space-12)]">
              <button
                type="button"
                data-cursor="VIEW"
                data-particle-btn
                onClick={onOpenFullENote}
                className="btn-primary-light"
              >
                <span>OPEN KLOUD NOTE STUDIO</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={DKAGAZ_AVAILABILITY.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary-light"
              >
                <span>ORDER AMAZON SG</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Large Dark 3D Card with Smooth Scroll-Driven Exploded Stack */}
          <div className="lg:col-span-7" data-reveal>
            <div className="rounded-[var(--radius-card)] border border-[var(--ink)] bg-[var(--ink)] p-[var(--space-8)] sm:p-[var(--space-12)]">
              <div className="type-mono flex items-center justify-between border-b border-[var(--line-dark)] px-[var(--space-12)] py-[var(--space-8)] text-[var(--text-on-dark-muted)]">
                <span>MOBIUS LAYER STACK · SCROLL-DRIVEN</span>
                <span className="tabular-nums text-[var(--accent)]">
                  {Math.round(scrollExplosion * 100)}%
                </span>
              </div>
              <div className="h-[2px] w-full bg-[var(--line-dark)]" aria-hidden="true">
                <div
                  className="h-full origin-left bg-[var(--accent)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
                  style={{ transform: `scaleX(${scrollExplosion})` }}
                />
              </div>
              <div className="pt-[var(--space-8)] lg:h-[520px]">
                <Suspense
                  fallback={
                    <div className="type-mono flex min-h-[460px] items-center justify-center bg-[var(--ink)] text-[var(--text-on-dark-muted)] lg:h-[520px]">
                      LOADING D-KAGAZ 3D VIEWPORT...
                    </div>
                  }
                >
                  <DKagaz3DViewport externalExplosion={scrollExplosion} />
                </Suspense>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
