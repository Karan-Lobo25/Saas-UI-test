import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PLATFORM_SCALE_METRICS, PROOF_STATEMENTS } from '../../data/catalog';
import { useCountUp, useRevealOnce } from '../../utils/motion';

function AnimatedStatValue({ raw, active }: { raw: string; active: boolean }) {
  const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const suffix = match ? match[2] : raw;
  const formatted = useCountUp(target, decimals, active);

  if (!match) return <span>{raw}</span>;
  return (
    <span className="inline-block tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function StatsBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const revealed = useRevealOnce(sectionRef);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateProgress = () => {
      const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
      const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      setScrollProgress(ratio);
      setCanPrev(track.scrollLeft > 8);
      setCanNext(track.scrollLeft < maxScroll - 8);
    };

    updateProgress();
    track.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      track.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const stepCarousel = (dir: -1 | 1) => {
    const track = trackRef.current;
    if (!track) return;
    const step = Math.max(300, Math.round(track.clientWidth * 0.52));
    track.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <section
      id="stats"
      ref={sectionRef}
      aria-label="DRPulse 360 proof points and operational scale"
      className="relative isolate z-[1] bg-[#141414] section-rhythm text-[#EFECE6]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-4 border-b border-[#EFECE6]/14 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              001 / PROOF POINTS
            </p>
            <h2
              className="mt-3 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Production telemetry across every feed.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/78">
            Continuous subtitling, AI stem isolation, and EBox edge playout across global broadcast
            networks.
          </p>
        </div>

        <dl className="mt-8 grid grid-cols-1 divide-y divide-[#EFECE6]/14 border-b border-[#EFECE6]/14 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PLATFORM_SCALE_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              data-reveal
              className={`py-7 ${idx > 0 ? 'lg:pl-8' : ''} ${
                idx < PLATFORM_SCALE_METRICS.length - 1 ? 'lg:pr-8' : ''
              } ${idx >= 2 ? 'sm:border-t sm:border-[#EFECE6]/14 lg:border-t-0' : ''} ${
                idx % 2 === 1 ? 'sm:border-l sm:border-[#EFECE6]/14 sm:pl-6 lg:pl-8' : ''
              }`}
            >
              <dt className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#EFECE6]/76">
                0{idx + 1} · {metric.label}
              </dt>
              <dd className="mt-3 font-mono text-3xl font-medium tabular-nums tracking-tight text-[#EFECE6] sm:text-4xl">
                <AnimatedStatValue raw={metric.value} active={revealed} />
              </dd>
            </div>
          ))}
        </dl>

        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/72">
          Measured across production deployments, as of December 2026.
        </p>

        {/* Merged Operational Proof Cards Carousel */}
        <div className="mt-12" data-reveal>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/76">
              OPERATIONAL PROOF · DRAG OR STEP CARDS
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous operational proof card"
                disabled={!canPrev}
                onClick={() => stepCarousel(-1)}
                className="btn-interactive inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#EFECE6]/22 text-[#EFECE6] hover:border-[#2EF2C0] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next operational proof card"
                disabled={!canNext}
                onClick={() => stepCarousel(1)}
                className="btn-interactive inline-flex h-10 w-10 items-center justify-center rounded-[4px] border border-[#EFECE6]/22 text-[#EFECE6] hover:border-[#2EF2C0] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={trackRef}
            data-cursor="DRAG"
            tabIndex={0}
            aria-label="Operational proof carousel"
            className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
          >
            {PROOF_STATEMENTS.map((item) => (
              <article
                key={item.id}
                className="flex w-full shrink-0 snap-start flex-col justify-between rounded-[4px] border border-[#EFECE6]/16 bg-[#1A1A1A] p-7 sm:p-8 md:w-[calc((100%-1.5rem)/2)]"
              >
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
                    {item.index} / OPERATIONAL PROOF
                  </div>
                  <p className="mt-4 text-lg font-medium leading-snug tracking-[-0.015em] text-[#EFECE6] sm:text-xl">
                    {item.quote}
                  </p>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-2 border-t border-[#EFECE6]/14 pt-4 font-mono text-[11px] uppercase tracking-[0.06em]">
                  <span className="text-[#EFECE6]/76">{item.context}</span>
                  <span className="text-[#2EF2C0]">{item.metric}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Custom thin progress indicator (native scrollbar suppressed) */}
          <div className="mt-4 h-[2px] w-full overflow-hidden bg-[#EFECE6]/14" aria-hidden="true">
            <div
              className="h-full origin-left bg-[#2EF2C0] transition-transform duration-150"
              style={{ transform: `scaleX(${Math.max(0.25, scrollProgress)})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
