import React, { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Cpu } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SOFTWARE_PRODUCTS } from '../data/catalog';
import {
  FALLBACK_PIPELINE_STAGES,
  PipelineStage,
  fetchArchitecturePipeline,
} from '../utils/api';
import { SpotlightSurface } from './ui/InteractivePrimitives';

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
      className="border-y border-white/10 bg-[#090C12] py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col justify-between gap-4 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-[#60A5FA]">
              00. Unified Signal Architecture
            </p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              End-to-end broadcast pipeline from intake to edge playout.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Select any stage in the DRPulse 360 signal chain to inspect live transport
            protocols, throughput specifications, and connected applications.
          </p>
        </div>

        {/* Interactive 5-Stage Signal Bus Selector */}
        <div
          role="tablist"
          aria-label="DRPulse 360 signal pipeline stages"
          className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-[#0E121A] p-2 sm:grid-cols-2 lg:grid-cols-5"
        >
          {stages.map((stage, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`relative rounded-lg px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] ${
                  isSelected ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="arch-stage-indicator"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 32 }
                    }
                    className="absolute inset-0 rounded-lg border border-[#3B82F6]/50 bg-[#2563EB]/20"
                    aria-hidden="true"
                  />
                )}
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#60A5FA]">{stage.step}</span>
                  {idx < stages.length - 1 && (
                    <ArrowRight
                      className="hidden h-3.5 w-3.5 text-slate-600 lg:block"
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

        {/* Active Stage Inspection Console */}
        <div className="mt-5 rounded-xl border border-white/10 bg-[#0E121A]">
          <SpotlightSurface className="rounded-xl p-6 sm:p-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeStage.id}
                initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12"
              >
                <div className="lg:col-span-7">
                  <div className="flex items-center gap-2.5 text-xs text-slate-400">
                    <Cpu className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    <span className="font-mono">STAGE {activeStage.step}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-[#93C5FD]">{activeStage.protocol}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-semibold text-white">
                    {activeStage.title}
                  </h3>
                  <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-300">
                    {activeStage.summary}
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-lg border border-white/10 bg-[#07090D] px-4 py-3">
                      <div className="text-xs text-slate-400">Processing Cadence</div>
                      <div className="mt-1 font-mono text-sm font-medium tabular-nums text-white">
                        {activeStage.latency}
                      </div>
                    </div>
                    <div className="rounded-lg border border-white/10 bg-[#07090D] px-4 py-3">
                      <div className="text-xs text-slate-400">Measured Scale</div>
                      <div className="mt-1 font-mono text-sm font-medium tabular-nums text-white">
                        {activeStage.throughput}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/10 pt-5 lg:col-span-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
                  <p className="font-mono text-xs uppercase tracking-wider text-slate-400">
                    Connected DRPulse 360 Modules
                  </p>

                  <div className="mt-3.5 space-y-3">
                    {linkedProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between gap-4 rounded-lg border border-white/10 bg-[#07090D] p-4"
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-semibold text-white">
                            {product.name}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-400">
                            {product.category} · {product.metrics[0]?.value}{' '}
                            {product.metrics[0]?.label}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onSelectProductById(product.id)}
                          className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:border-[#3B82F6] hover:bg-[#2563EB]"
                        >
                          <span>Inspect</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </SpotlightSurface>
        </div>
      </div>
    </section>
  );
}
