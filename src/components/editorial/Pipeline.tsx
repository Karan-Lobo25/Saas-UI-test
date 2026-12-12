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
  const sectionRef = useRef<HTMLElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const progressRef = useRef(0);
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
      className="relative isolate z-[1] overflow-x-clip border-y border-[#EFECE6]/14 bg-[#141414] text-[#EFECE6] lg:h-[500svh]"
    >
      <div className="py-20 lg:sticky lg:top-0 lg:flex lg:h-[100svh] lg:min-h-[680px] lg:flex-col lg:justify-center lg:py-10">
        <AsciiField />

        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 sm:px-8">
          <div
            data-reveal
            className="flex flex-col justify-between gap-4 border-b border-[#EFECE6]/14 pb-5 lg:flex-row lg:items-end lg:pb-6"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
                003 / SIGNAL PIPELINE · STAGE {stageNumPadded} / 05
              </p>
              <h2
                className="mt-2.5 font-medium tracking-[-0.03em] text-[#EFECE6]"
                style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
              >
                Intake to edge playout in five stages.
              </h2>
            </div>
            <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/78">
              Scroll continuously or pick a stage shortcut to watch the particle field flow through
              subtitles, audio stems, OCR indexing, SRT links, and EBox edge playout.
            </p>
          </div>

          {/* Integrated 1px Sequence Track + 5-Stage Scroll Shortcut Tabs */}
          <div className="relative mt-6 lg:mt-7" data-reveal>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[10%] right-[10%] top-1/2 hidden h-px -translate-y-1/2 bg-[#EFECE6]/18 lg:block"
            >
              <span
                ref={dotRef}
                style={{ left: '0%' }}
                className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2EF2C0]"
              />
            </div>

            <div
              role="tablist"
              aria-label="DRPulse 360 five pipeline stages"
              className="relative z-10 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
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
                    className={`btn-interactive flex min-h-[72px] flex-col justify-between rounded-[4px] border p-3.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                      selected
                        ? 'border-[#2EF2C0] bg-[#1A1A1A] text-[#EFECE6]'
                        : 'border-[#EFECE6]/16 bg-[#141414]/92 text-[#EFECE6]/78 hover:border-[#EFECE6]/40 hover:text-[#EFECE6]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em]">
                      <span
                        className={`inline-flex items-center rounded-[2px] px-1.5 py-0.5 ${
                          selected
                            ? 'bg-[#2EF2C0] font-medium text-[#141414]'
                            : 'text-[#EFECE6]/76'
                        }`}
                      >
                        {num}
                      </span>
                      <span className={selected ? 'text-[#2EF2C0]' : 'text-[#EFECE6]/72'}>
                        {selected ? 'ACTIVE' : 'STAGE'}
                      </span>
                    </div>
                    <div className="mt-2 text-sm font-medium leading-snug text-[#EFECE6]">
                      {stage.title}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Persistent Continuous GPU Particle Field + Stage Details */}
          <div className="mt-5 grid grid-cols-1 items-stretch gap-5 lg:mt-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <Suspense
                fallback={
                  <div className="flex h-full min-h-[340px] items-center justify-center rounded-[4px] border border-[#EFECE6]/18 bg-[#1A1A1A] font-mono text-xs uppercase text-[#EFECE6]/72">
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

            <div className="flex flex-col justify-between rounded-[4px] border border-[#EFECE6]/18 bg-[#1A1A1A] p-6 sm:p-7 lg:col-span-7">
              <div key={activeStage.id} className="animate-crossfade">
                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/76">
                  <span className="text-[#2EF2C0]">STAGE {stageNumPadded}</span>
                  <span>/</span>
                  <span>{activeStage.protocol}</span>
                </div>

                <h3 className="mt-2.5 text-2xl font-medium tracking-[-0.02em] text-[#EFECE6] sm:text-3xl">
                  {activeStage.title}
                </h3>

                <p className="mt-2.5 max-w-[55ch] text-[15px] leading-relaxed text-[#EFECE6]/78">
                  {activeStage.summary}
                </p>

                <div className="mt-5 grid grid-cols-1 divide-y divide-[#EFECE6]/14 border-y border-[#EFECE6]/14 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                  <div className="py-3 sm:pr-6">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/72">
                      CADENCE / LATENCY
                    </div>
                    <div className="mt-1 font-mono text-sm text-[#EFECE6]">
                      {activeStage.latency}
                    </div>
                  </div>
                  <div className="py-3 sm:pl-6">
                    <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/72">
                      MEASURED THROUGHPUT
                    </div>
                    <div className="mt-1 font-mono text-sm text-[#EFECE6]">
                      {activeStage.throughput}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/72">
                  LINKED DRPULSE 360 MODULES
                </div>
                <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {linkedProducts.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      data-cursor="VIEW"
                      onClick={() => onSelectProductById(product.id)}
                      className="btn-interactive flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 bg-[#141414] px-4 py-2.5 text-left hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-[#EFECE6]">
                          {product.name}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/72">
                          {product.metrics[0]?.value} {product.metrics[0]?.label}
                        </div>
                      </div>
                      <ArrowUpRight className="ml-2 h-4 w-4 shrink-0 text-[#2EF2C0]" aria-hidden="true" />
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
