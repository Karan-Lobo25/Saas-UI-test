import React, { useState } from 'react';
import { ArrowRight, Box, Image as ImageIcon } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { ASSETS, PLATFORM_SCALE_METRICS, PortalRoute } from '../data/catalog';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';
import { MetricArc } from './ds/MetricArc';
import { SignalTicker } from './ds/SignalTicker';
import { StatusBadge } from './ds/StatusBadge';
import { DigitalRoundaboutMark } from './Logos';
import { PulseCore3D } from './three/PulseCore3D';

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
    <section className="relative overflow-hidden bg-[var(--void)] pt-8 lg:pt-12">
      {/* Calm Control-Room Atmosphere: Blueprint grid + faint aurora fields */}
      <div
        aria-hidden="true"
        className="bg-hairline-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-[-120px] h-[440px] w-[440px] rounded-full opacity-20 blur-[110px]"
        style={{ background: 'radial-gradient(circle, var(--pulse), transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[-140px] top-[60px] h-[520px] w-[520px] rounded-full opacity-20 blur-[130px]"
        style={{ background: 'radial-gradient(circle, var(--cobalt), var(--ion) 60%, transparent 80%)' }}
      />

      {/* Luminous traveling Signal Sweep across top of hero */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 48"
        fill="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-10 w-full opacity-40"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="hero-sweep-grad" x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--pulse)" stopOpacity="0" />
            <stop offset="35%" stopColor="var(--pulse)" stopOpacity="0.8" />
            <stop offset="65%" stopColor="var(--cobalt)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--ion)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0 24 H 460 L 495 9 L 530 39 L 560 15 L 585 24 H 1440"
          stroke="url(#hero-sweep-grad)"
          strokeWidth="1.25"
        />
      </svg>

      <div className="relative z-10 mx-auto max-w-[1280px] px-6 pb-12">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Narrative Column */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-medium text-[var(--text-lo)]">
                <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[var(--text-hi)]">
                  <DigitalRoundaboutMark className="h-6 w-6 text-[var(--text-hi)]" />
                  <span>Digital Roundabout</span>
                </span>
                <span aria-hidden="true">·</span>
                <StatusBadge kind="live" />
              </div>

              <motion.h1
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="text-balance mt-6 font-display font-bold text-[var(--text-hi)]"
                style={{
                  fontSize: 'clamp(2.35rem, 4.1vw, 3.85rem)',
                  lineHeight: 1.03,
                  letterSpacing: '-0.03em',
                }}
              >
                Every signal,{' '}
                <span className="font-editorial text-signal-spectrum font-normal">
                  everywhere
                </span>{' '}
                on one core.
              </motion.h1>

              <motion.p
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-lo)]"
              >
                Eight live broadcast, media localisation, and AI automation applications united
                under DRPulse 360—alongside d-Kagaz, our 10.3-inch Mobius E Ink digital paper
                tablet.
              </motion.p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <MagneticButton variant="ember" size="lg" onClick={onExploreSolutions}>
                  <span>Explore Software Suite</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </MagneticButton>

                <MagneticButton
                  variant="secondary"
                  size="lg"
                  onClick={() => onNavigate('/e-note')}
                >
                  <span>Inspect d-Kagaz&nbsp;E-Note</span>
                </MagneticButton>
              </div>
            </div>

            <div className="mt-10 border-t border-[var(--line)] pt-5 font-mono text-xs text-[var(--text-lo)]">
              <span>Media &amp; Subtitles</span>
              <span aria-hidden="true" className="mx-2 text-[var(--pulse)]">
                ·
              </span>
              <span>AI Stem &amp; Video Inpainting</span>
              <span aria-hidden="true" className="mx-2 text-[var(--pulse)]">
                ·
              </span>
              <span>EBox Regional Monetization</span>
            </div>
          </div>

          {/* Right 3D Pulse Core / Studio Stage */}
          <div className="flex flex-col gap-3 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[11px] tracking-wider text-[var(--text-lo)]">
                DRAG TO ORBIT · HOVER TO PAUSE SATELLITE · CLICK TO FOCUS
              </span>
              <div className="liquid-glass liquid-glass-1 inline-flex shrink-0 rounded-xl p-0.5">
                <button
                  type="button"
                  onClick={() => setStageMode('3d')}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    stageMode === '3d'
                      ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                      : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                  }`}
                >
                  <Box className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pulse Core 3D</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageMode('studio')}
                  className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    stageMode === 'studio'
                      ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                      : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                  }`}
                >
                  <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Studio View</span>
                </button>
              </div>
            </div>

            <div className="min-h-[440px] flex-1">
              {stageMode === '3d' ? (
                <PulseCore3D onSelectProductById={onSelectProductById} />
              ) : (
                <LiquidGlass
                  depth={2}
                  spectrumBorder
                  className="relative h-full min-h-[440px] rounded-2xl"
                >
                  {!imageFailed ? (
                    <img
                      src={ASSETS.heroBroadcast}
                      alt="Digital Roundabout broadcast automation and AI monitoring control studio"
                      referrerPolicy="no-referrer"
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover object-center"
                    />
                  ) : (
                    <div className="flex h-full min-h-[440px] items-center justify-center text-sm text-[var(--text-lo)]">
                      DRPulse 360 Broadcast Studio
                    </div>
                  )}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--void)] via-[var(--void)]/20 to-transparent"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <p className="font-mono text-xs tracking-wider text-[var(--pulse)]">
                      UNIFIED BROADCAST &amp; LOCALISATION ARCHITECTURE
                    </p>
                    <p className="mt-1 font-display text-lg font-semibold text-[var(--text-hi)]">
                      From Intake &amp; Inpainting to SRT Affiliate Playout
                    </p>
                  </div>
                </LiquidGlass>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 360-degree Metric Arc Chips */}
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PLATFORM_SCALE_METRICS.map((metric, idx) => (
            <LiquidGlass key={metric.label} depth={1} className="rounded-2xl px-5 py-4">
              <MetricArc
                value={metric.value}
                label={metric.label}
                progress={[0.88, 0.99, 0.78, 0.94][idx] ?? 0.85}
              />
            </LiquidGlass>
          ))}
        </div>
      </div>

      {/* Infinite Real Metrics Signal Ticker */}
      <SignalTicker />
    </section>
  );
}
