import React, { useState } from 'react';
import { ArrowRight, Tablet } from 'lucide-react';
import { ASSETS, DKAGAZ_SPECS } from '../data/catalog';
import { MagneticButton } from './ds/MagneticButton';
import { DKagazMark } from './Logos';

interface ENoteSpotlightBannerProps {
  onOpenENote: () => void;
}

/**
 * Transitions the portal palette cleanly from Signal in the Dark (#04060D)
 * to calm E Ink Paper (#F4F1EA) & Ink (#16161A) for Digital Roundabout's d-Kagaz tablet.
 */
export function ENoteSpotlightBanner({ onOpenENote }: ENoteSpotlightBannerProps) {
  const [imgErr, setImgErr] = useState(false);

  return (
    <section className="relative overflow-hidden border-t border-[var(--line)] bg-[var(--paper)] py-20 text-[var(--ink)] lg:py-24">
      {/* Subtle E Ink paper rule motif */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(22,22,26,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,22,26,0.06) 1px, transparent 1px)',
          backgroundSize: '36px 36px',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-stretch overflow-hidden rounded-3xl border border-[#16161A]/15 bg-[#FAF8F3] shadow-[0_24px_70px_-30px_rgba(22,22,26,0.22)] lg:grid-cols-12">
          {/* Left Paper & Ink Copy Column */}
          <div className="flex flex-col justify-between p-8 sm:p-11 lg:col-span-6">
            <div>
              <div className="flex items-center gap-3 text-sm font-medium text-[#16161A]/75">
                <DKagazMark className="h-6 w-6 text-[#16161A]" />
                <span>Hardware &amp; Software</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#0FBFA3]">
                  d-Kagaz E-Note
                </span>
              </div>

              <h2 className="text-balance mt-5 font-display text-3xl font-bold tracking-tight text-[#16161A] sm:text-4xl">
                10.3-inch Mobius E Ink{' '}
                <span className="font-editorial font-normal text-[#2F5FE0]">
                  paper
                </span>{' '}
                built for quiet focus.
              </h2>

              <p className="mt-4 text-sm leading-relaxed text-[#16161A]/75 sm:text-base">
                Under 400 g with a shatter-resistant plastic substrate, battery-free Wacom 4,096
                pressure-level stylus, over four weeks of battery life, and the Kloud Note
                software suite with instant Mask privacy mode.
              </p>

              <dl className="mt-8 grid grid-cols-1 gap-4 border-t border-[#16161A]/12 pt-6 sm:grid-cols-2">
                {DKAGAZ_SPECS.slice(0, 4).map((spec) => (
                  <div key={spec.label}>
                    <dt className="font-mono text-[11px] uppercase tracking-wider text-[#16161A]/55">
                      {spec.label}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-[#16161A]">
                      {spec.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="mt-8">
              <MagneticButton
                variant="ember"
                size="lg"
                onClick={onOpenENote}
                className="bg-[#16161A] text-[#F4F1EA] shadow-none hover:bg-[#2A2A32]"
              >
                <span>Explore d-Kagaz &amp; Kloud Note</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </MagneticButton>
            </div>
          </div>

          {/* Right Product Photography Column */}
          <div className="relative min-h-[300px] bg-[#E8E4DA] lg:col-span-6">
            {!imgErr ? (
              <img
                src={ASSETS.dKagazTablet}
                alt="d-Kagaz 10.3-inch Mobius E Ink digital paper tablet and battery-free Wacom stylus"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="h-full w-full object-cover object-center"
              />
            ) : (
              <div className="flex h-full min-h-[300px] flex-col items-center justify-center p-8 text-[#16161A]/60">
                <Tablet className="h-10 w-10" aria-hidden="true" />
                <span className="mt-3 text-sm">d-Kagaz 10.3&quot; E-Note</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
