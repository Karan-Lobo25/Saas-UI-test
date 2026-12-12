import React, { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SOFTWARE_PRODUCTS, SoftwareProduct } from '../data/catalog';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';
import { MetricArc } from './ds/MetricArc';
import { RoundaboutDial } from './ds/RoundaboutDial';
import { StatusBadge } from './ds/StatusBadge';

interface RoundaboutSectionProps {
  onSelectProduct: (product: SoftwareProduct) => void;
}

/**
 * Interactive Roundabout Selector section:
 * 360-degree radial product dial paired with a morphing Liquid Glass module inspection stage.
 */
export function RoundaboutSection({ onSelectProduct }: RoundaboutSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(SOFTWARE_PRODUCTS[0].id);
  const reduceMotion = useReducedMotion();

  const activeProduct =
    SOFTWARE_PRODUCTS.find((p) => p.id === selectedId) ?? SOFTWARE_PRODUCTS[0];

  return (
    <section
      id="roundabout"
      className="relative scroll-mt-24 overflow-hidden bg-[var(--abyss)] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
              01 · Roundabout Selector
            </p>
            <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-hi)] sm:text-4xl">
              Eight modules orbiting a{' '}
              <span className="font-editorial text-signal-spectrum font-normal">
                single
              </span>{' '}
              broadcast dial.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-lo)]">
            Rotate the dial or use arrow keys to switch between DRPulse 360 modules and review
            their live capabilities and scale metrics.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive 360° Roundabout Dial */}
          <div className="flex justify-center lg:col-span-5">
            <RoundaboutDial
              products={SOFTWARE_PRODUCTS}
              selectedId={activeProduct.id}
              onSelect={(prod) => setSelectedId(prod.id)}
              size={360}
            />
          </div>

          {/* Right: Morphing Liquid Glass Detail Panel */}
          <div className="lg:col-span-7">
            <LiquidGlass depth={2} spectrumBorder refract className="rounded-2xl p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeProduct.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-lo)]">
                      <span className="text-[var(--pulse)]">{activeProduct.index}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeProduct.category}</span>
                      {activeProduct.featured && (
                        <>
                          <span aria-hidden="true">·</span>
                          <StatusBadge kind="featured" />
                        </>
                      )}
                    </div>
                    <StatusBadge
                      kind={activeProduct.staticShowcase ? 'showcase' : 'live'}
                    />
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[var(--text-hi)] sm:text-3xl">
                    {activeProduct.name}
                  </h3>

                  <p className="mt-2 font-editorial text-lg text-[var(--pulse)] sm:text-xl">
                    &ldquo;{activeProduct.tagline}&rdquo;
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-lo)]">
                    {activeProduct.overview}
                  </p>

                  {/* 360 Metric Arcs */}
                  <div className="mt-6 grid grid-cols-1 gap-4 border-y border-[var(--line)] py-5 sm:grid-cols-3">
                    {activeProduct.metrics.map((metric, idx) => (
                      <MetricArc
                        key={metric.label}
                        value={metric.value}
                        label={metric.label}
                        progress={0.78 + idx * 0.08}
                        accent={idx === 1 ? 'cobalt' : 'pulse'}
                      />
                    ))}
                  </div>

                  {/* Key Capabilities Snapshot */}
                  <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {activeProduct.capabilities.slice(0, 4).map((cap) => (
                      <li
                        key={cap}
                        className="flex items-start gap-2 text-xs leading-relaxed text-[var(--text-hi)]"
                      >
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--pulse)]"
                          aria-hidden="true"
                        />
                        <span>{cap}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
                    <span className="font-mono text-[11px] text-[var(--text-lo)]">
                      {activeProduct.techStack.slice(0, 4).join(' · ')}
                    </span>

                    <MagneticButton
                      variant="primary"
                      size="sm"
                      onClick={() => onSelectProduct(activeProduct)}
                    >
                      <span>{activeProduct.demoLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </MagneticButton>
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
