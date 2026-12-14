import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PLATFORM_SCALE_METRICS, PROOF_STATEMENTS } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';
import { ParticleStat } from '../particles/ParticleStat';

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
      className="section-shell section-dark section-rhythm z-[var(--z-base)]"
    >
      <div className="container-grid">
        <div
          data-reveal
          className="flex flex-col justify-between gap-[var(--space-24)] border-b border-[var(--line-dark)] pb-[var(--space-32)] lg:flex-row lg:items-end"
        >
          <div>
            <p className="type-mono text-[var(--text-on-dark-muted)]">
              <span className="text-[var(--accent)]">001</span> / PROOF POINTS
            </p>
            <ParticleHeadline
              triggerId="stats-headline"
              text="Production telemetry across every feed."
              color="#F2EFE9"
              className="type-h2 mt-[var(--space-12)] text-[var(--text-on-dark)]"
            />
          </div>
          <p className="type-body text-[var(--text-on-dark-muted)]">
            Continuous subtitling, AI stem isolation, and EBox edge playout across global broadcast
            networks.
          </p>
        </div>

        <dl className="mt-[var(--space-32)] grid grid-cols-1 divide-y divide-[var(--line-dark)] border-b border-[var(--line-dark)] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PLATFORM_SCALE_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              data-reveal
              className={`py-[var(--space-24)] ${idx > 0 ? 'lg:pl-[var(--space-32)]' : ''} ${
                idx < PLATFORM_SCALE_METRICS.length - 1 ? 'lg:pr-[var(--space-32)]' : ''
              } ${idx >= 2 ? 'sm:border-t sm:border-[var(--line-dark)] lg:border-t-0' : ''} ${
                idx % 2 === 1 ? 'sm:border-l sm:border-[var(--line-dark)] sm:pl-[var(--space-24)] lg:pl-[var(--space-32)]' : ''
              }`}
            >
              <dt className="type-mono text-[var(--text-on-dark-muted)]">
                0{idx + 1} · {metric.label}
              </dt>
              <dd className="type-h2 mt-[var(--space-12)] font-mono tabular-nums text-[var(--text-on-dark)]">
                <ParticleStat raw={metric.value} active={revealed} />
              </dd>
            </div>
          ))}
        </dl>

        <p className="type-mono mt-[var(--space-16)] text-[var(--text-on-dark-muted)]">
          Measured across production deployments, as of December 2026.
        </p>

        {/* Merged Operational Proof Cards Carousel */}
        <div className="mt-[var(--space-48)]" data-reveal>
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-16)]">
            <span className="type-mono text-[var(--text-on-dark-muted)]">
              OPERATIONAL PROOF · DRAG OR STEP CARDS
            </span>

            <div className="flex items-center gap-[var(--space-8)]">
              <button
                type="button"
                aria-label="Previous operational proof card"
                disabled={!canPrev}
                onClick={() => stepCarousel(-1)}
                className="btn-secondary-dark !w-11 !px-0 disabled:opacity-40 sm:!w-10"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next operational proof card"
                disabled={!canNext}
                onClick={() => stepCarousel(1)}
                className="btn-secondary-dark !w-11 !px-0 disabled:opacity-40 sm:!w-10"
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
            className="no-scrollbar mt-[var(--space-24)] flex snap-x snap-mandatory gap-[var(--space-24)] overflow-x-auto pb-[var(--space-8)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            {PROOF_STATEMENTS.map((item) => (
              <article
                key={item.id}
                className="card-surface-dark flex w-full shrink-0 snap-start flex-col justify-between p-[var(--space-24)] sm:p-[var(--space-32)] md:w-[calc((100%-var(--space-24))/2)]"
              >
                <div>
                  <div className="type-mono text-[var(--text-on-dark-muted)]">
                    <span className="text-[var(--accent)]">{item.index}</span> / OPERATIONAL PROOF
                  </div>
                  <p className="type-h3 mt-[var(--space-16)] text-[var(--text-on-dark)]">
                    {item.quote}
                  </p>
                </div>

                <div className="type-mono mt-[var(--space-24)] flex flex-wrap items-center justify-between gap-[var(--space-8)] border-t border-[var(--line-dark)] pt-[var(--space-16)]">
                  <span className="text-[var(--text-on-dark-muted)]">{item.context}</span>
                  <span className="text-[var(--accent)]">{item.metric}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Custom thin progress indicator (native scrollbar suppressed) */}
          <div className="mt-[var(--space-16)] h-[2px] w-full overflow-hidden bg-[var(--line-dark)]" aria-hidden="true">
            <div
              className="h-full origin-left bg-[var(--accent)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)]"
              style={{ transform: `scaleX(${Math.max(0.25, scrollProgress)})` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
