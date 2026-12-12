import React, { useState } from 'react';
import { ArrowRight, Radio } from 'lucide-react';
import { ASSETS, PLATFORM_SCALE_METRICS, PortalRoute } from '../data/catalog';
import { DigitalRoundaboutMark } from './Logos';

interface HeroSectionProps {
  onExploreSolutions: () => void;
  onNavigate: (route: PortalRoute) => void;
}

export function HeroSection({ onExploreSolutions, onNavigate }: HeroSectionProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <section className="relative overflow-hidden bg-[#07090D] pb-16 pt-12 lg:pb-24 lg:pt-16">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Narrative Column */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm font-medium text-slate-300">
                <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
                  <DigitalRoundaboutMark className="h-6 w-6 text-slate-100" />
                  <span>Digital Roundabout</span>
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="whitespace-nowrap text-slate-400">DRPulse 360 Showcase Portal</span>
              </div>

              <h1
                className="text-balance mt-6 font-display font-semibold tracking-tight text-white"
                style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.85rem)', lineHeight: 1.06 }}
              >
                Broadcast infrastructure engineered for global scale and precision.
              </h1>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
                Eight live broadcast, media localization, and AI automation applications united under
                DRPulse 360—alongside d-Kagaz, our 10.3-inch Mobius E Ink digital paper tablet.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreSolutions}
                  className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
                >
                  <span>Explore Software Suite</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/e-note')}
                  className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-slate-100 transition-colors duration-150 hover:border-white/30 hover:bg-white/[0.07] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
                >
                  <span>Inspect d-Kagaz E-Note</span>
                </button>
              </div>
            </div>

            <div className="mt-10 border-t border-white/10 pt-6 text-xs text-slate-400">
              <span>Media &amp; Subtitles</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">
                /
              </span>
              <span>AI Stem &amp; Video Inpainting</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">
                /
              </span>
              <span>EBox Regional Monetization</span>
              <span aria-hidden="true" className="mx-2 text-slate-600">
                /
              </span>
              <span>10.3&quot; Mobius E Ink</span>
            </div>
          </div>

          {/* Right Architectural Visual Anchor */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] overflow-hidden rounded-xl border border-white/10 bg-[#0E121A]">
              {!imageFailed ? (
                <img
                  src={ASSETS.heroBroadcast}
                  alt="Digital Roundabout broadcast automation and AI monitoring control studio"
                  referrerPolicy="no-referrer"
                  onError={() => setImageFailed(true)}
                  className="h-full w-full object-cover object-center lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center bg-gradient-to-br from-[#0E121A] via-[#131823] to-[#0A0E17] p-8 text-center">
                  <Radio className="h-10 w-10 text-[#3B82F6]" aria-hidden="true" />
                  <p className="mt-4 font-display text-lg font-medium text-white">
                    DRPulse 360 Broadcast Control
                  </p>
                </div>
              )}

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07090D]/90 via-[#07090D]/20 to-transparent"
              />

              <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-4 p-6">
                <div>
                  <p className="text-xs font-medium text-slate-300">
                    Unified Broadcast &amp; Localization Architecture
                  </p>
                  <p className="mt-1 font-display text-lg font-semibold text-white">
                    From Intake &amp; Inpainting to SRT Affiliate Playout
                  </p>
                </div>
                <span className="font-mono text-xs tabular-nums text-slate-300">
                  8 Software Systems · 1 E-Note Platform
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Scale & Proof Strip Below Hero */}
        <div
          id="architecture"
          className="mt-12 grid grid-cols-1 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0E121A] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
        >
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
