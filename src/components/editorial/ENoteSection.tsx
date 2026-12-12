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
      className="relative isolate z-[1] border-t border-[#141414]/14 bg-[#EFECE6] py-20 text-[#141414] lg:flex lg:h-[100svh] lg:min-h-[680px] lg:max-h-[960px] lg:flex-col lg:justify-center lg:py-10"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left: Hardware Copy + Uniform 2-Column Hairline Spec Table */}
          <div className="lg:col-span-5" data-reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
              005 / D-KAGAZ E-NOTE
            </p>
            <h2
              className="mt-3 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              10.3-inch Mobius digital paper.
            </h2>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-relaxed text-[#141414]/78">
              Glass-free plastic substrate under 400 g with a battery-free 4,096-level Wacom stylus
              and four-week endurance.
            </p>

            {/* Uniform 2-Column Hairline Mono Spec Table (zero layout-shifting highlight) */}
            <dl className="mt-6 grid grid-cols-1 divide-y divide-[#141414]/16 border-y border-[#141414]/16 sm:grid-cols-2 sm:divide-y-0">
              {DKAGAZ_SPECS.map((spec, idx) => (
                <div
                  key={spec.label}
                  className={`px-3 py-3.5 transition-colors duration-150 hover:bg-[#141414]/[0.04] ${
                    idx % 2 === 1 ? 'sm:border-l sm:border-[#141414]/16' : ''
                  } ${idx >= 2 ? 'sm:border-t sm:border-[#141414]/16' : ''}`}
                >
                  <dt className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/74">
                    {spec.label}
                  </dt>
                  <dd className="mt-1 text-sm leading-snug text-[#141414]">{spec.detail}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="VIEW"
                onClick={onOpenFullENote}
                className="btn-interactive inline-flex h-10 items-center gap-2 rounded-[4px] bg-[#141414] px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#EFECE6] hover:bg-[#262626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
              >
                <span>OPEN KLOUD NOTE STUDIO</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <a
                href={DKAGAZ_AVAILABILITY.amazonUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-interactive inline-flex h-10 items-center gap-2 rounded-[4px] border border-[#141414]/30 px-4 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#141414] hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
              >
                <span>ORDER AMAZON SG</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right: Large Dark 3D Card with Smooth Scroll-Driven Exploded Stack */}
          <div className="lg:col-span-7" data-reveal>
            <div className="rounded-[4px] border border-[#141414] bg-[#141414] p-2 sm:p-3">
              <div className="flex items-center justify-between border-b border-[#EFECE6]/14 px-3 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/78">
                <span>MOBIUS LAYER STACK · SCROLL-DRIVEN</span>
                <span className="tabular-nums text-[#2EF2C0]">
                  {Math.round(scrollExplosion * 100)}%
                </span>
              </div>
              <div className="h-[2px] w-full bg-[#EFECE6]/12" aria-hidden="true">
                <div
                  className="h-full origin-left bg-[#2EF2C0] transition-transform duration-150"
                  style={{ transform: `scaleX(${scrollExplosion})` }}
                />
              </div>
              <div className="pt-2 lg:h-[520px]">
                <Suspense
                  fallback={
                    <div className="flex min-h-[460px] items-center justify-center bg-[#141414] font-mono text-xs uppercase text-[#EFECE6]/76 lg:h-[520px]">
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
