import React, { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Cpu } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SOFTWARE_PRODUCTS } from '../data/catalog';
import {
  FALLBACK_PIPELINE_STAGES,
  PipelineStage,
  fetchArchitecturePipeline,
} from '../utils/api';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';

const ParticleMorph3D = lazy(() =>
  import('./three/ParticleMorph3D').then((mod) => ({ default: mod.ParticleMorph3D })),
);

interface ArchitecturePipelineSectionProps {
  onSelectProductById: (productId: string) => void;
}

export function ArchitecturePipelineSection({
  onSelectProductById,
}: ArchitecturePipelineSectionProps) {
  const [stages, setStages] = useState<PipelineStage[]>(FALLBACK_PIPELINE_STAGES);
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    fetchArchitecturePipeline().then((data) => {
      if (!cancelled) {
        setStages(data);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const activeStage = stages[activeIndex] ?? stages[0];
  const linkedProducts = SOFTWARE_PRODUCTS.filter((p) =>
    activeStage.productIds.includes(p.id),
  );

  return (
    <section
      id="architecture"
      className="relative scroll-mt-24 overflow-hidden bg-[var(--abyss)] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
              03 · Signal Workflow
            </p>
            <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-hi)] sm:text-4xl">
              Pipeline from{' '}
              <span className="font-editorial text-signal-spectrum font-normal">
                intake
              </span>{' '}
              to edge playout.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-lo)]">
            Step through the five DRPulse 360 stages to inspect transport protocols, latency
            targets, and linked modules.
          </p>
        </div>

        {/* SVG Signal Conductor Path across 5 Stages */}
        <div
          role="tablist"
          aria-label="DRPulse 360 signal pipeline stages"
          className="liquid-glass liquid-glass-1 mt-8 grid grid-cols-1 gap-2 rounded-2xl p-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {stages.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            const isLit = idx <= activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`relative rounded-xl px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
                  isSelected
                    ? 'text-[var(--text-hi)]'
                    : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="arch-stage-indicator"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 180, damping: 24 }
                    }
                    className="liquid-glass-2 absolute inset-0 rounded-xl border border-[var(--pulse)]/55 bg-[var(--pulse)]/12"
                    aria-hidden="true"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span
                    className={`font-mono text-xs ${
                      isLit ? 'text-[var(--pulse)]' : 'text-[var(--text-lo)]'
                    }`}
                  >
                    {stage.step}
                  </span>
                  {idx < stages.length - 1 && (
                    <ArrowRight
                      className={`hidden h-3.5 w-3.5 lg:block ${
                        isLit ? 'text-[var(--pulse)]' : 'text-[var(--text-lo)]/40'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="relative z-10 mt-1.5 font-display text-sm font-semibold leading-snug">
                  {stage.title}
                </div>
              </button>
            );
          })}
        </div>

        {/* Split Stage: Left Particle Morph 3D Shader / Right Liquid Glass Telemetry */}
        <div className="mt-6 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Suspense
              fallback={
                <div className="min-h-[360px] h-full w-full rounded-2xl border border-[var(--line)] bg-[var(--void)]/60" />
              }
            >
              <ParticleMorph3D
                stageIndex={activeIndex}
                stageTitle={activeStage.title}
                stageProtocol={activeStage.protocol}
              />
            </Suspense>
          </div>

          <div className="lg:col-span-7">
            <LiquidGlass depth={2} spectrumBorder className="h-full rounded-2xl p-6 sm:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStage.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="flex h-full flex-col justify-between gap-6"
                >
                  <div>
                    <div className="flex items-center gap-2.5 font-mono text-xs text-[var(--text-lo)]">
                      <Cpu className="h-4 w-4 text-[var(--pulse)]" aria-hidden="true" />
                      <span>Stage {activeStage.step}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[var(--cobalt)]">{activeStage.protocol}</span>
                    </div>

                    <h3 className="mt-3 font-display text-2xl font-bold text-[var(--text-hi)]">
                      {activeStage.title}
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-lo)]">
                      {activeStage.summary}
                    </p>

                    <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 px-4 py-3">
                        <div className="font-mono text-[11px] text-[var(--text-lo)]">
                          Processing Cadence
                        </div>
                        <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[var(--text-hi)]">
                          {activeStage.latency}
                        </div>
                      </div>
                      <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 px-4 py-3">
                        <div className="font-mono text-[11px] text-[var(--text-lo)]">
                          Measured Scale
                        </div>
                        <div className="mt-1 font-mono text-sm font-medium tabular-nums text-[var(--text-hi)]">
                          {activeStage.throughput}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-[var(--line)] pt-5">
                    <p className="font-mono text-[11px] text-[var(--text-lo)]">
                      Connected DRPulse 360 Modules
                    </p>
                    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {linkedProducts.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-3.5"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-display text-sm font-semibold text-[var(--text-hi)]">
                              {product.name}
                            </div>
                            <p className="mt-0.5 truncate font-mono text-[11px] text-[var(--text-lo)]">
                              {product.metrics[0]?.value} {product.metrics[0]?.label}
                            </p>
                          </div>
                          <MagneticButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onSelectProductById(product.id)}
                          >
                            <span>Inspect</span>
                            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                          </MagneticButton>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </LiquidGlass>
          </div>
        </div>
      </div>
    </section>
  );
}
