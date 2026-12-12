import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DKAGAZ_AVAILABILITY, DKAGAZ_SPECS } from '../../data/catalog';
import { prefersReducedMotion, useRevealOnce } from '../../utils/motion';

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
        end: '+=1500',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        scrub: 0.3,
        snap: {
          snapTo: [0, 0.33, 0.66, 1],
          duration: { min: 0.16, max: 0.34 },
          delay: 0.12,
          ease: 'power2.out',
        },
        onUpdate: (self) => {
          const next = Number(self.progress.toFixed(2));
          if (next !== explosionRef.current) {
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
        scrub: 0.4,
        onUpdate: (self) => {
          const next = Number(self.progress.toFixed(2));
          if (next !== explosionRef.current) {
            explosionRef.current = next;
            setScrollExplosion(next);
          }
        },
      });
      return () => st.kill();
    });

    return () => mm.revert();
  }, []);

  const activeSpecIndex =
    scrollExplosion > 0.02
      ? Math.min(DKAGAZ_SPECS.length - 1, Math.floor(scrollExplosion * DKAGAZ_SPECS.length))
      : -1;

  return (
    <section
      id="e-note"
      ref={sectionRef}
      className="border-t border-[#141414]/12 bg-[#EFECE6] py-16 text-[#141414] lg:flex lg:min-h-screen lg:flex-col lg:justify-center lg:py-14"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hardware Copy + 2-Column Hairline Spec Table */}
          <div className="lg:col-span-5" data-reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
              004 / D-KAGAZ E-NOTE HARDWARE
            </p>
            <h2
              className="mt-3 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              10.3-inch Mobius digital paper.
            </h2>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[#141414]/72">
              Glass-free plastic substrate under 400 g with a battery-free 4,096-level Wacom stylus
              and four-week endurance.
            </p>

            {/* 2-Column Hairline Mono Spec Table */}
            <dl className="mt-6 grid grid-cols-1 divide-y divide-[#141414]/14 border-y border-[#141414]/14 sm:grid-cols-2 sm:divide-y-0">
              {DKAGAZ_SPECS.map((spec, idx) => {
                const isActive = idx === activeSpecIndex;
                return (
                  <div
                    key={spec.label}
                    className={`py-3.5 transition-colors duration-200 ${
                      idx % 2 === 0 ? 'sm:pr-5' : 'sm:border-l sm:border-[#141414]/14 sm:pl-5'
                    } ${idx >= 2 ? 'sm:border-t sm:border-[#141414]/14' : ''} ${
                      isActive ? 'bg-[#E4E0D8]/60 px-2.5 sm:px-3' : ''
                    }`}
                  >
                    <dt
                      className={`font-mono text-[10px] uppercase tracking-[0.06em] ${
                        isActive ? 'text-[#0A7B5E]' : 'text-[#141414]/58'
                      }`}
                    >
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm leading-snug text-[#141414]">{spec.detail}</dd>
                  </div>
                );
              })}
            </dl>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="VIEW"
                onClick={onOpenFullENote}
                className="btn-interactive inline-flex h-10 items-center gap-2 rounded-[4px] bg-[#141414] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>OPEN KLOUD NOTE STUDIO</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={DKAGAZ_AVAILABILITY.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-interactive inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#141414]/25 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>ORDER AMAZON SG</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Large Dark 3D Card with Scroll-Driven Exploded Stack */}
          <div className="lg:col-span-7" data-reveal>
            <div className="rounded-[2px] border border-[#141414] bg-[#141414] p-2 sm:p-3">
              <div className="flex items-center justify-between border-b border-[#EFECE6]/12 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/70">
                <span>MOBIUS LAYER EXPLOSION · SCROLL-DRIVEN</span>
                <span className="tabular-nums text-[#2EF2C0]">{Math.round(scrollExplosion * 100)}%</span>
              </div>
              <div className="h-[2px] w-full bg-[#EFECE6]/10" aria-hidden="true">
                <div
                  className="h-full origin-left bg-[#2EF2C0] transition-transform duration-150"
                  style={{ transform: `scaleX(${scrollExplosion})` }}
                />
              </div>
              <div className="pt-2">
                <Suspense
                  fallback={
                    <div className="flex min-h-[400px] items-center justify-center bg-[#141414] font-mono text-xs uppercase text-[#EFECE6]/55">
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
