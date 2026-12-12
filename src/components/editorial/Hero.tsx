import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Play } from 'lucide-react';
import gsap from 'gsap';
import { DKAGAZ_AVAILABILITY, PortalRoute } from '../../data/catalog';
import { DigitalRoundaboutMark } from '../Logos';
import { GlassModal } from '../ds/GlassModal';

const HeroRingsCanvas = lazy(() =>
  import('../three/HeroRingsCanvas').then((mod) => ({ default: mod.HeroRingsCanvas })),
);

interface HeroProps {
  onScheduleDemo: () => void;
  onExploreSuite: () => void;
  onDiveDeeper: () => void;
  onNavigate: (route: PortalRoute) => void;
}

export function Hero({
  onScheduleDemo,
  onExploreSuite,
  onDiveDeeper,
  onNavigate,
}: HeroProps) {
  const headlineRef = useRef<HTMLDivElement | null>(null);
  const [reelOpen, setReelOpen] = useState(false);

  useEffect(() => {
    const el = headlineRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const lines = el.querySelectorAll<HTMLElement>('[data-reveal-line]');
    const ctx = gsap.context(() => {
      gsap.fromTo(
        lines,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.78,
          stagger: 0.09,
          ease: 'expo.out',
        },
      );
    }, headlineRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="relative border-b border-[#141414]/12 bg-[#EFECE6] text-[#141414]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 lg:grid-cols-12">
        {/* Left Half: Warm Off-White Editorial Panel */}
        <div className="flex flex-col justify-between px-5 pb-12 pt-28 sm:px-8 lg:col-span-6 lg:min-h-[680px] lg:pb-14 lg:pt-36">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/70">
              <DigitalRoundaboutMark className="h-4 w-4 text-[#141414]" />
              <span>BROADCAST &amp; AI AUTOMATION PLATFORM</span>
            </div>

            <div ref={headlineRef} className="mt-8">
              <h1
                className="font-medium tracking-[-0.035em] text-[#141414]"
                style={{ fontSize: 'var(--text-hero)', lineHeight: 1.01 }}
              >
                <span className="block overflow-hidden">
                  <span data-reveal-line className="block">
                    Every signal,
                  </span>
                </span>
                <span className="block overflow-hidden">
                  <span data-reveal-line className="block">
                    everywhere.
                  </span>
                </span>
              </h1>
            </div>

            <p className="mt-7 max-w-[52ch] text-[15px] leading-[1.55] text-[#141414]/72 sm:text-base">
              Eight live broadcast, media localisation, and AI automation applications united under
              DRPulse 360, alongside d-Kagaz, our 10.3-inch Mobius E Ink digital paper tablet.
            </p>

            {/* 3 Compact Mono Buttons */}
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                data-cursor="CLICK"
                onClick={onScheduleDemo}
                className="inline-flex h-10 items-center justify-center rounded-[4px] bg-[#141414] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] transition-transform duration-150 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                SCHEDULE DEMO
              </button>

              <button
                type="button"
                data-cursor="VIEW"
                onClick={onExploreSuite}
                className="inline-flex h-10 items-center justify-center rounded-[4px] border border-[#141414]/25 bg-transparent px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] transition-transform duration-150 hover:-translate-y-px hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                EXPLORE SUITE
              </button>

              <button
                type="button"
                data-cursor="CLICK"
                onClick={() => setReelOpen(true)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[4px] bg-[#E4E0D8] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] transition-transform duration-150 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <Play className="h-3 w-3" aria-hidden="true" />
                <span>WATCH REEL</span>
              </button>
            </div>
          </div>

          {/* Bottom Scroll Hint */}
          <div className="mt-12 flex items-center justify-between border-t border-[#141414]/12 pt-5">
            <button
              type="button"
              onClick={onDiveDeeper}
              className="group inline-flex min-h-11 items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/75 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#141414]/25 transition-transform duration-200 group-hover:translate-y-0.5">
                <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
              <span>SCROLL TO DIVE IN</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('/e-note')}
              className="link-editorial font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/70 hover:text-[#141414]"
            >
              <span>D-KAGAZ E-NOTE</span>
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right Half: Full-Bleed Black Interactive Three.js Typographic Rings */}
        <div className="lg:col-span-6 lg:border-l lg:border-[#141414]/12">
          <Suspense
            fallback={
              <div className="flex h-full min-h-[380px] items-center justify-center bg-[#141414] lg:min-h-[620px]">
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#EFECE6]/55">
                  INITIALIZING SIGNAL RINGS...
                </span>
              </div>
            }
          >
            <HeroRingsCanvas onHoldComplete={onDiveDeeper} />
          </Suspense>
        </div>
      </div>

      {/* Walkthrough / Reel Modal */}
      <GlassModal
        open={reelOpen}
        onClose={() => setReelOpen(false)}
        titleId="hero-reel-title"
        maxWidthClass="max-w-xl"
        header={
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              DIGITAL ROUNDABOUT · SHOWCASE REEL
            </p>
            <h2 id="hero-reel-title" className="mt-1 text-xl font-medium text-[#EFECE6]">
              DRPulse 360 &amp; d-Kagaz Platform Walkthrough
            </h2>
          </div>
        }
      >
        <div className="space-y-4 text-sm leading-relaxed text-[#EFECE6]/75">
          <p>
            Explore live interactive deployments across Digital Roundabout&apos;s broadcast suite
            or launch the official d-Kagaz hardware walkthrough.
          </p>
          <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
            <a
              href="https://subtitledemo.drmonitoring.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0]"
            >
              <span>Subtitle Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://subtitlestudio.drmonitoring.com/studio"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0]"
            >
              <span>Subtitle Studio</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href="https://srt.drmonitoring.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0]"
            >
              <span>SRT Fleet Console</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={DKAGAZ_AVAILABILITY.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0]"
            >
              <span>d-Kagaz Video</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </GlassModal>
    </section>
  );
}
