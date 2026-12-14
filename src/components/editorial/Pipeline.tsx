import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SOFTWARE_PRODUCTS } from '../../data/catalog';
import {
  FALLBACK_PIPELINE_STAGES,
  PipelineStage,
  fetchArchitecturePipeline,
} from '../../utils/api';
import { prefersReducedMotion, useRevealOnce } from '../../utils/motion';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { ParticleHeadline } from '../particles/ParticleHeadline';
import { AsciiField } from './AsciiField';

gsap.registerPlugin(ScrollTrigger);

const ParticleMorph3D = lazy(() =>
  import('../three/ParticleMorph3D').then((mod) => ({ default: mod.ParticleMorph3D })),
);

interface PipelineProps {
  onSelectProductById: (productId: string) => void;
  onScrollToY?: (y: number) => void;
}

export function Pipeline({ onSelectProductById, onScrollToY }: PipelineProps) {
  const [stages, setStages] = useState<PipelineStage[]>(FALLBACK_PIPELINE_STAGES);
  const [displayStage, setDisplayStage] = useState(0);
  const [shapeIndex, setShapeIndex] = useState(0);
  const { effectsDisabled } = useParticleDirector();
  const sectionRef = useRef<HTMLElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const packetRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
  const scrollVelocityRef = useRef(0);
  const displayStageRef = useRef(0);
  const shapeIndexRef = useRef(0);

  useRevealOnce(sectionRef);

  useEffect(() => {
    let cancelled = false;
    fetchArchitecturePipeline().then((data) => {
      if (!cancelled) setStages(data);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Single continuous scrub ScrollTrigger driving progress 0 -> 5 (400vh pin + 100vh exit to Core)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const mm = gsap.matchMedia();

    const syncFromProgress = (rawProgress01: number) => {
      const continuous = Math.min(5, Math.max(0, rawProgress01 * 5));
      const delta = Math.abs(continuous - progressRef.current);
      scrollVelocityRef.current = Math.min(4, scrollVelocityRef.current * 0.65 + delta * 32);
      progressRef.current = continuous;

      if (dotRef.current) {
        const dotPct = Math.min(100, Math.max(0, (continuous / 4) * 100));
        dotRef.current.style.left = `${dotPct}%`;
      }

      const nextShape = Math.min(5, Math.max(0, Math.round(continuous)));
      if (nextShape !== shapeIndexRef.current) {
        shapeIndexRef.current = nextShape;
        setShapeIndex(nextShape);
      }

      const nextDisplayStage = Math.min(4, nextShape);
      if (nextDisplayStage !== displayStageRef.current) {
        displayStageRef.current = nextDisplayStage;
        setDisplayStage(nextDisplayStage);
      }
    };

    mm.add('(min-width: 1024px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => syncFromProgress(self.progress),
      });
      triggerRef.current = st;
      syncFromProgress(st.progress);
      return () => {
        if (triggerRef.current === st) triggerRef.current = null;
        st.kill();
      };
    });

    mm.add('(max-width: 1023px)', () => {
      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 75%',
        end: 'bottom 25%',
        scrub: true,
        onUpdate: (self) => syncFromProgress(self.progress),
      });
      triggerRef.current = st;
      syncFromProgress(st.progress);
      return () => {
        if (triggerRef.current === st) triggerRef.current = null;
        st.kill();
      };
    });

    return () => mm.revert();
  }, []);

  // Animate packet particles streaming along the 1px sequence track at scroll-reactive speed
  useEffect(() => {
    if (effectsDisabled) return;
    let rafId = 0;
    let disposed = false;
    let phase = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.05);
      lastNow = now;

      scrollVelocityRef.current *= Math.exp(-dt * 4.5);
      const speed = 0.22 + scrollVelocityRef.current * 0.45;
      phase = (phase + dt * speed) % 1;

      const maxPct = Math.max(12, Math.min(100, (progressRef.current / 4) * 100));
      const count = 4;
      for (let i = 0; i < count; i++) {
        const el = packetRefs.current[i];
        if (!el) continue;
        const p = (phase + i / count) % 1;
        el.style.left = `${(p * maxPct).toFixed(2)}%`;
        el.style.opacity = (Math.sin(p * Math.PI) * 0.85).toFixed(3);
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [effectsDisabled]);

  // Tabs act strictly as scroll shortcuts: smooth-scroll to the stage's scroll position so the morph flows on its own
  const handleSelectStage = (idx: number) => {
    const st = triggerRef.current;
    if (!st) return;

    // 5-stage progress span [0..5]: stage idx corresponds to progress = idx -> normalized idx / 5
    const targetNorm = idx / 5;
    const targetY = st.start + targetNorm * (st.end - st.start);

    if (onScrollToY) {
      onScrollToY(targetY);
      return;
    }

    if (prefersReducedMotion()) {
      window.scrollTo(0, targetY);
      return;
    }

    window.scrollTo({ top: targetY, behavior: 'smooth' });
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % stages.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + stages.length) % stages.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = stages.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      handleSelectStage(nextIdx);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  const activeStage = stages[displayStage] ?? stages[0];
  const linkedProducts = SOFTWARE_PRODUCTS.filter((p) =>
    activeStage.productIds.includes(p.id),
  );
  const stageNumPadded = String(displayStage + 1).padStart(2, '0');

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="section-shell section-dark z-[var(--z-base)] border-y border-[var(--line-dark)] lg:h-[500svh]"
    >
      <div className="py-[var(--space-64)] lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:min-h-[680px] lg:flex-col lg:justify-center lg:py-[var(--space-48)]">
        <AsciiField />

        <div className="container-grid relative z-[var(--z-sticky)]">
          <div
            data-reveal
            className="flex flex-col justify-between gap-[var(--space-16)] border-b border-[var(--line-dark)] pb-[var(--space-24)] lg:flex-row lg:items-end"
          >
            <div>
              <p className="type-mono text-[var(--text-on-dark-muted)]">
                <span className="text-[var(--accent)]">003</span> / SIGNAL PIPELINE · STAGE {stageNumPadded} / 05
              </p>
              <ParticleHeadline
                text="Intake to edge playout in five stages."
                color="#F2EFE9"
                className="type-h2 mt-[var(--space-12)] text-[var(--text-on-dark)]"
              />
            </div>
            <p className="type-body text-[var(--text-on-dark-muted)]">
              Scroll continuously or pick a stage shortcut to watch the particle field flow through
              subtitles, audio stems, OCR indexing, SRT links, and EBox edge playout.
            </p>
          </div>

          {/* Integrated 1px Sequence Track + 5-Stage Scroll Shortcut Tabs */}
          <div className="relative mt-[var(--space-24)]" data-reveal>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[10%] right-[10%] top-1/2 hidden h-px -translate-y-1/2 bg-[var(--line-dark-strong)] lg:block"
            >
              <span
                ref={dotRef}
                style={{ left: '0%' }}
                className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
              />
              {!effectsDisabled &&
                [0, 1, 2, 3].map((pIdx) => (
                  <span
                    key={pIdx}
                    ref={(el) => {
                      packetRefs.current[pIdx] = el;
                    }}
                    style={{ left: '0%', opacity: 0 }}
                    className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--accent)]"
                  />
                ))}
            </div>

            <div
              role="tablist"
              aria-label="DRPulse 360 five pipeline stages"
              className="relative z-[var(--z-sticky)] grid grid-cols-1 gap-[var(--space-12)] sm:grid-cols-2 lg:grid-cols-5"
            >
              {stages.map((stage, idx) => {
                const selected = idx === displayStage;
                const num = String(idx + 1).padStart(2, '0');
                return (
                  <button
                    key={stage.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    onClick={() => handleSelectStage(idx)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`btn-interactive flex min-h-[72px] flex-col justify-between rounded-[var(--radius-btn)] border p-[var(--space-16)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                      selected
                        ? 'border-[var(--accent)] bg-[var(--ink-2)] text-[var(--text-on-dark)]'
                        : 'border-[var(--line-dark)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--line-dark-strong)] hover:text-[var(--text-on-dark)]'
                    }`}
                  >
                    <div className="type-mono flex items-center justify-between">
                      <span
                        className={`inline-flex items-center rounded-[var(--radius-sm)] px-[var(--space-8)] py-[var(--space-4)] ${
                          selected
                            ? 'bg-[var(--accent)] font-medium text-[var(--ink)]'
                            : 'text-[var(--text-on-dark-muted)]'
                        }`}
                      >
                        {num}
                      </span>
                      <span className={selected ? 'text-[var(--accent)]' : 'text-[var(--text-on-dark-muted)]'}>
                        {selected ? 'ACTIVE' : 'STAGE'}
                      </span>
                    </div>
                    <div className="type-small mt-[var(--space-8)] font-medium leading-snug text-[var(--text-on-dark)]">
                      {stage.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Persistent Continuous GPU Particle Field + Stage Details */}
          <div className="mt-[var(--space-24)] grid grid-cols-1 items-stretch gap-[var(--space-24)] lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Suspense
                fallback={
                  <div className="card-surface-dark type-mono flex h-full min-h-[340px] items-center justify-center text-[var(--text-on-dark-muted)]">
                    INITIALIZING PARTICLE FIELD...
                  </div>
                }
              >
                <ParticleMorph3D
                  progressRef={progressRef}
                  stageIndex={shapeIndex}
                  stageTitle={shapeIndex === 5 ? 'DRPulse 360 Core' : activeStage.title}
                  stageProtocol={shapeIndex === 5 ? 'MODULES HANDOFF' : activeStage.protocol}
                />
              </Suspense>
            </div>

            <div className="card-surface-dark flex flex-col justify-between p-[var(--space-24)] sm:p-[var(--space-32)] lg:col-span-7">
              <div key={activeStage.id} className="animate-crossfade">
                <div className="type-mono flex flex-wrap items-center gap-[var(--space-12)] text-[var(--text-on-dark-muted)]">
                  <span className="text-[var(--accent)]">STAGE {stageNumPadded}</span>
                  <span>/</span>
                  <span>{activeStage.protocol}</span>
                </div>

                <h3 className="type-h3 mt-[var(--space-12)] text-[var(--text-on-dark)]">
                  {activeStage.title}
                </h3>

                <p className="type-body mt-[var(--space-12)] text-[var(--text-on-dark-muted)]">
                  {activeStage.summary}
                </p>

                <div className="mt-[var(--space-24)] grid grid-cols-1 divide-y divide-[var(--line-dark)] border-y border-[var(--line-dark)] sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="py-[var(--space-12)] sm:pr-[var(--space-24)]">
                    <div className="type-mono text-[var(--text-on-dark-muted)]">
                      CADENCE / LATENCY
                    </div>
                    <div className="type-small mt-[var(--space-4)] font-mono text-[var(--text-on-dark)]">
                      {activeStage.latency}
                    </div>
                  </div>
                  <div className="py-[var(--space-12)] sm:pl-[var(--space-24)]">
                    <div className="type-mono text-[var(--text-on-dark-muted)]">
                      MEASURED THROUGHPUT
                    </div>
                    <div className="type-small mt-[var(--space-4)] font-mono text-[var(--text-on-dark)]">
                      {activeStage.throughput}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-[var(--space-24)]">
                <div className="type-mono text-[var(--text-on-dark-muted)]">
                  LINKED DRPULSE 360 MODULES
                </div>
                <div className="mt-[var(--space-12)] grid grid-cols-1 gap-[var(--space-12)] sm:grid-cols-2">
                  {linkedProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      data-cursor="VIEW"
                      onClick={() => onSelectProductById(product.id)}
                      className="btn-interactive flex min-h-11 items-center justify-between rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)] text-left hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <div className="min-w-0">
                        <div className="type-small truncate font-medium text-[var(--text-on-dark)]">
                          {product.name}
                        </div>
                        <div className="type-mono mt-[var(--space-4)] truncate text-[var(--text-on-dark-muted)]">
                          {product.metrics[0]?.value} {product.metrics[0]?.label}
                        </div>
                      </div>
                      <ArrowUpRight className="ml-[var(--space-8)] h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
