import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PROOF_STATEMENTS } from '../../data/catalog';
import { prefersReducedMotion, useRevealOnce } from '../../utils/motion';

export function Quotes() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useRevealOnce(sectionRef);

  const nudgeTrack = (delta: number) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: delta * 460,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Operational capabilities and proof statements"
      className="border-t border-[#EFECE6]/12 bg-[#141414] py-16 text-[#EFECE6] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-wrap items-end justify-between gap-4 border-b border-[#EFECE6]/12 pb-8"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              006 / MEASURED BENCHMARKS
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Built for operational scale.
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Scroll proof cards left"
              onClick={() => nudgeTrack(-1)}
              className="btn-interactive inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#EFECE6]/18 text-[#EFECE6] hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Scroll proof cards right"
              onClick={() => nudgeTrack(1)}
              className="btn-interactive inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#EFECE6]/18 text-[#EFECE6] hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div
          ref={trackRef}
          tabIndex={0}
          role="region"
          aria-label="Measured benchmarks carousel"
          data-cursor="DRAG"
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              nudgeTrack(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              nudgeTrack(-1);
            }
          }}
          className="mt-10 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
        >
          {PROOF_STATEMENTS.map((item) => (
            <article
              key={item.id}
              data-reveal
              className="card-interactive flex min-w-[88%] snap-start flex-col justify-between rounded-[2px] border border-[#EFECE6]/14 bg-[#1A1A1A] p-8 hover:border-[#EFECE6]/35 sm:min-w-[560px] sm:p-10"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  <span>{item.index} / OPERATIONAL PROOF</span>
                  <span className="text-[#2EF2C0]">{item.metric}</span>
                </div>

                <p className="mt-7 text-2xl font-medium leading-[1.2] tracking-[-0.025em] text-[#EFECE6] sm:text-3xl">
                  &ldquo;{item.quote}&rdquo;
                  <span
                    aria-hidden="true"
                    className="animate-drp-caret ml-1.5 inline-block h-[0.8em] w-[3px] translate-y-1 bg-[#2EF2C0]"
                  />
                </p>
              </div>

              <div className="mt-8 border-t border-[#EFECE6]/12 pt-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/65">
                {item.context}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
