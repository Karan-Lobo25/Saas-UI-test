import React, { useState } from 'react';
import { ArrowRight, Box, Image as ImageIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ASSETS, PLATFORM_SCALE_METRICS, PortalRoute } from '../data/catalog';
import { DigitalRoundaboutMark } from './Logos';
import { BroadcastCore3D } from './three/BroadcastCore3D';

interface HeroSectionProps {
  onExploreSolutions: () => void;
  onNavigate: (route: PortalRoute) => void;
  onSelectProductById?: (productId: string) => void;
}

export function HeroSection({
  onExploreSolutions,
  onNavigate,
  onSelectProductById,
}: HeroSectionProps) {
  const [stageMode, setStageMode] = useState<'3d' | 'studio'>('3d');
  const [imageFailed, setImageFailed] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden bg-[#07090D] pb-16 pt-10 lg:pb-24 lg:pt-14">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-slate-300">
                <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
                  <DigitalRoundaboutMark className="h-6 w-6 text-slate-100" />
                  <span>Digital Roundabout</span>
                </span>
                <span aria-hidden="true" className="hidden text-slate-600 sm:inline">
                  ·
                </span>
                <span className="whitespace-nowrap text-slate-400">DRPulse 360 Showcase Portal</span>
              </div>

              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="text-balance mt-6 font-display font-semibold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.25rem, 3.8vw, 3.5rem)', lineHeight: 1.07 }}
              >
                Broadcast infrastructure engineered for global scale and precision.
              </motion.h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 max-w-xl text-base leading-relaxed text-slate-300"
              >
                Eight live broadcast, media localization, and AI automation applications united under
                DRPulse 360—alongside d-Kagaz, our 10.3-inch Mobius E Ink digital paper tablet.
              </motion.p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <motion.button
                  whileHover={reduceMotion ? undefined : { scale: 1.015 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                  transition={{ duration: 0.14 }}
                  type="button"
                  onClick={onExploreSolutions}
                  className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
                >
                  <span>Explore Software Suite</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.button>

                <button
                  type="button"
                  onClick={() => onNavigate('/e-note')}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium tracking-[0.015em] text-slate-100 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
                >
                  <span>Inspect d-Kagaz&nbsp;E-Note</span>
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-white/10 pt-5 text-xs text-slate-400">
              <span>Media &amp; Subtitles</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">
                /
              </span>
              <span>AI Stem &amp; Video Inpainting</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">
                /
              </span>
              <span>EBox Regional Monetization</span>
            </div>
          </div>

          {/* Right Interactive 3D / Studio Visual Anchor */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-slate-400 sm:text-xs">
                Drag to orbit · Scroll to zoom · Click nodes
              </span>
              <div className="inline-flex shrink-0 rounded-lg border border-white/10 bg-[#0E121A] p-0.5">
                <button
                  type="button"
                  onClick={() => setStageMode('3d')}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    stageMode === '3d' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>3D Interactive Core</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode('studio')}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    stageMode === 'studio' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Studio View</span>
                </button>
              </div>
            </div>

            <div className="min-h-[410px] flex-1">
              {stageMode === '3d' ? (
                <BroadcastCore3D onSelectProductById={onSelectProductById} />
              ) : (
                <div className="relative h-full min-h-[410px] overflow-hidden rounded-xl border border-white/10 bg-[#0E121A]">
                  {!imageFailed ? (
                    <img
                      src={ASSETS.heroBroadcast}
                      alt="Digital Roundabout broadcast automation and AI monitoring control studio"
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      DRPulse 360 Broadcast Studio
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090D]/90 via-[#07090D]/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="text-xs font-medium text-slate-300">
                      Unified Broadcast &amp; Localization Architecture
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-white">
                      From Intake &amp; Inpainting to SRT Affiliate Playout
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Scale & Proof Strip Below Hero */}
        <div className="mt-10 grid grid-cols-1 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0E121A] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PLATFORM_SCALE_METRICS.map((metric) => (
            <div key={metric.label} className="px-6 py-5">
              <div className="font-mono text-2xl font-medium tracking-tight tabular-nums text-white sm:text-3xl">
                {metric.value}
              </div>
              <div className="mt-1.5 text-sm text-slate-400">{metric.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
