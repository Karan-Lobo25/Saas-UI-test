import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { DKAGAZ_AVAILABILITY, DKAGAZ_SPECS } from '../../data/catalog';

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

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 65%',
        end: 'bottom 35%',
        scrub: 0.4,
        onUpdate: (self) => {
          setScrollExplosion(Number(self.progress.toFixed(2)));
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="e-note"
      ref={sectionRef}
      className="border-t border-[#141414]/12 bg-[#EFECE6] py-24 text-[#141414] lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hardware Copy + 2-Column Hairline Spec Table */}
          <div className="lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
              004 / D-KAGAZ E-NOTE HARDWARE
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              10.3-inch Mobius digital paper.
            </h2>
            <p className="mt-5 max-w-[52ch] text-[15px] leading-relaxed text-[#141414]/72">
              Under 400 g with a shatter-resistant plastic substrate, battery-free Wacom 4,096
              pressure-level stylus, over four weeks of endurance, and the Kloud Note software suite.
            </p>

            {/* 2-Column Hairline Mono Spec Table */}
            <dl className="mt-8 grid grid-cols-1 divide-y divide-[#141414]/14 border-y border-[#141414]/14 sm:grid-cols-2 sm:divide-y-0">
              {DKAGAZ_SPECS.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`py-4 ${idx % 2 === 0 ? 'sm:pr-5' : 'sm:border-l sm:border-[#141414]/14 sm:pl-5'} ${
                    idx >= 2 ? 'sm:border-t sm:border-[#141414]/14' : ''
                  }`}
                >
                  <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#141414]/58">
                    {spec.label}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-snug text-[#141414]">{spec.detail}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="VIEW"
                onClick={onOpenFullENote}
                className="inline-flex h-10 items-center gap-2 rounded-[4px] bg-[#141414] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] transition-transform duration-150 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>OPEN KLOUD NOTE STUDIO</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={DKAGAZ_AVAILABILITY.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#141414]/25 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] transition-transform duration-150 hover:-translate-y-px hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>ORDER AMAZON SG</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Large Dark 3D Card with Scroll-Driven Exploded Stack */}
          <div className="lg:col-span-7">
            <div className="rounded-[2px] border border-[#141414] bg-[#141414] p-2 sm:p-3">
              <div className="flex items-center justify-between border-b border-[#EFECE6]/12 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/70">
                <span>MOBIUS LAYER EXPLOSION · SCROLL-DRIVEN</span>
                <span className="text-[#2EF2C0]">{Math.round(scrollExplosion * 100)}%</span>
              </div>
              <div className="pt-2">
                <Suspense
                  fallback={
                    <div className="flex min-h-[420px] items-center justify-center bg-[#141414] font-mono text-xs uppercase text-[#EFECE6]/55">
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
