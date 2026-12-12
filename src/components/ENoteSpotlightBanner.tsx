import React, { useState } from 'react';
import { ArrowRight, Tablet } from 'lucide-react';
import { ASSETS, DKAGAZ_SPECS } from '../data/catalog';
import { DKagazMark } from './Logos';

interface ENoteSpotlightBannerProps {
  onOpenENote: () => void;
}

export function ENoteSpotlightBanner({ onOpenENote }: ENoteSpotlightBannerProps) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <section className="border-t border-white/10 bg-[#0B0E14] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 overflow-hidden rounded-2xl border border-white/10 bg-[#0E121A] lg:grid-cols-12">
          {/* Left Copy Column */}
          <div className="flex flex-col justify-between p-8 sm:p-10 lg:col-span-6">
            <div>
              <div className="flex items-center gap-3 text-sm font-medium text-slate-300">
                <DKagazMark className="h-6 w-6 text-slate-100" />
                <span>Hardware &amp; Software</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span className="text-[#93C5FD]">d-Kagaz E-Note</span>
              </div>

              <h2 className="text-balance mt-5 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                10.3-inch Mobius E Ink paper built for distraction-free focus.
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                Under 400 g with a shatter-resistant plastic substrate, battery-free Wacom 4,096
                pressure-level stylus, over four weeks of battery life, and the Kloud Note software
                suite with instant Mask privacy mode.
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
                {DKAGAZ_SPECS.slice(0, 4).map((spec) => (
                  <div key={spec.label}>
                    <dt className="text-xs font-medium text-slate-400">{spec.label}</dt>
                    <dd className="mt-1 text-sm text-white">{spec.detail}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={onOpenENote}
                className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
              >
                <span>Explore d-Kagaz &amp; Kloud Note</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Product Photography Column */}
          <div className="relative min-h-[280px] bg-[#090C11] lg:col-span-6">
            {!imgErr ? (
              <img
                src={ASSETS.dKagazTablet}
                alt="d-Kagaz 10.3-inch Mobius E Ink digital paper tablet and battery-free Wacom stylus"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="h-full w-full object-cover object-center lg:h-full"
              />
            ) : (
              <div className="flex h-full min-h-[280px] flex-col items-center justify-center p-8 text-slate-400">
                <Tablet className="h-10 w-10 text-slate-500" aria-hidden="true" />
                <span className="mt-3 text-sm">d-Kagaz 10.3&quot; E-Note</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
