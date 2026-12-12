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
}

export function Pipeline({ onSelectProductById }: PipelineProps) {
  const [stages, setStages] = useState<PipelineStage[]>(FALLBACK_PIPELINE_STAGES);
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const dotRef = useRef<HTMLSpanElement | null>(null);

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

  useEffect(() => {
    const el = sectionRef.current;
    const dot = dotRef.current;
    if (!el || !dot || prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 55%',
        end: 'bottom 45%',
        scrub: 0.3,
        onUpdate: (self) => {
          const nextIdx = Math.min(4, Math.max(0, Math.floor(self.progress * 5)));
          setActiveIndex(nextIdx);
          gsap.set(dot, { left: `${self.progress * 100}%` });
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeStage = stages[activeIndex] ?? stages[0];
  const linkedProducts = SOFTWARE_PRODUCTS.filter((p) =>
    activeStage.productIds.includes(p.id),
  );

  return (
    <section
      id="architecture"
      ref={sectionRef}
      className="relative overflow-hidden border-y border-[#EFECE6]/12 bg-[#141414] py-16 text-[#EFECE6] lg:py-24"
    >
      <AsciiField />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-6 border-b border-[#EFECE6]/12 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              002 / SIGNAL PIPELINE ARCHITECTURE
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Intake to edge playout in five stages.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/70">
            Select or scroll through each stage to trace subtitles, audio stems, OCR indexing, SRT
            links, and EBox edge replacement.
          </p>
        </div>

        {/* Thin Horizontal 5-Step Sequence with Scroll-Linked Moving Dot */}
        <div className="mt-10" data-reveal>
          <div className="relative mb-6 hidden h-px w-full bg-[#EFECE6]/15 lg:block">
            <span
              ref={dotRef}
              aria-hidden="true"
              style={{ left: `${(activeIndex / 4) * 100}%` }}
              className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2EF2C0]"
            />
          </div>

          <div
            role="tablist"
            aria-label="DRPulse 360 five pipeline stages"
            className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
          >
            {stages.map((stage, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIndex(idx)}
                  className={`btn-interactive flex flex-col justify-between rounded-[2px] border p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                    selected
                      ? 'border-[#2EF2C0] bg-[#1A1A1A] text-[#EFECE6]'
                      : 'border-[#EFECE6]/12 bg-transparent text-[#EFECE6]/60 hover:border-[#EFECE6]/30 hover:text-[#EFECE6]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em]">
                    <span className={selected ? 'text-[#2EF2C0]' : ''}>00{idx + 1}</span>
                    <span>{selected ? 'ACTIVE' : 'STAGE'}</span>
                  </div>
                  <div className="mt-3 text-sm font-medium leading-snug text-[#EFECE6]">
                    {stage.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Morphing Particle Shader + Technical Stage Panel */}
        <div className="mt-8 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Suspense
              fallback={
                <div className="flex h-full min-h-[320px] items-center justify-center rounded-[2px] border border-[#EFECE6]/12 bg-[#1A1A1A] font-mono text-xs uppercase text-[#EFECE6]/55">
                  LOADING MORPH FIELD...
                </div>
              }
            >
              <ParticleMorph3D
                stageIndex={activeIndex}
                stageTitle={activeStage.title}
                stageProtocol={activeStage.protocol}
              />
            </Suspense>
          </div>

          <div className="flex flex-col justify-between rounded-[2px] border border-[#EFECE6]/12 bg-[#1A1A1A] p-6 sm:p-10 lg:col-span-7">
            <div key={activeStage.id} className="animate-crossfade">
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/65">
                <span className="text-[#2EF2C0]">STAGE 00{activeIndex + 1}</span>
                <span>/</span>
                <span>{activeStage.protocol}</span>
              </div>

              <h3 className="mt-4 text-2xl font-medium tracking-[-0.02em] text-[#EFECE6] sm:text-3xl">
                {activeStage.title}
              </h3>

              <p className="mt-3 max-w-[55ch] text-[15px] leading-relaxed text-[#EFECE6]/72">
                {activeStage.summary}
              </p>

              <div className="mt-8 grid grid-cols-1 divide-y divide-[#EFECE6]/12 border-y border-[#EFECE6]/12 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
                <div className="py-4 sm:pr-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                    CADENCE / LATENCY
                  </div>
                  <div className="mt-1 font-mono text-sm text-[#EFECE6]">
                    {activeStage.latency}
                  </div>
                </div>
                <div className="py-4 sm:pl-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                    MEASURED THROUGHPUT
                  </div>
                  <div className="mt-1 font-mono text-sm text-[#EFECE6]">
                    {activeStage.throughput}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                LINKED DRPULSE 360 MODULES
              </div>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {linkedProducts.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    data-cursor="VIEW"
                    onClick={() => onSelectProductById(product.id)}
                    className="btn-interactive flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/15 bg-[#141414] px-4 py-3 text-left hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-[#EFECE6]">
                        {product.name}
                      </div>
                      <div className="mt-0.5 truncate font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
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
    </section>
  );
}
