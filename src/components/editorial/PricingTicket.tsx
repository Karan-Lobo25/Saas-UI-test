import React, { useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { DEPLOYMENT_EDITIONS } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';

interface PricingTicketProps {
  onScheduleEdition: (editionName: string) => void;
}

export function PricingTicket({ onScheduleEdition }: PricingTicketProps) {
  const [editionId, setEditionId] = useState<'cloud' | 'edge'>('cloud');
  const sectionRef = useRef<HTMLElement | null>(null);
  const active =
    DEPLOYMENT_EDITIONS.find((e) => e.id === editionId) ?? DEPLOYMENT_EDITIONS[0];

  useRevealOnce(sectionRef);

  return (
    <section
      id="pricing"
      ref={sectionRef}
      className="bg-[#EFECE6] py-16 text-[#141414] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        {/* Ticket Card with Notched Semicircle Edge Cutouts */}
        <div
          data-reveal
          className="relative overflow-hidden rounded-[2px] border border-[#141414] bg-[#141414] p-7 text-[#EFECE6] sm:p-12 lg:p-14"
        >
          {/* Left & Right Ticket Notch Cutouts matching #EFECE6 background */}
          <span
            aria-hidden="true"
            className="absolute -left-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full bg-[#EFECE6] sm:block"
          />
          <span
            aria-hidden="true"
            className="absolute -right-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full bg-[#EFECE6] sm:block"
          />

          <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
            {/* Left Side: Edition Title, Toggle & Actions */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EFECE6]/12 pb-6">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
                  007 / DEPLOYMENT EDITIONS
                </span>

                {/* Edition Toggle */}
                <div
                  role="tablist"
                  aria-label="Select deployment edition"
                  className="inline-flex rounded-[4px] border border-[#EFECE6]/18 p-0.5"
                >
                  {DEPLOYMENT_EDITIONS.map((ed) => {
                    const selected = ed.id === editionId;
                    return (
                      <button
                        key={ed.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        onClick={() => setEditionId(ed.id)}
                        className={`min-h-9 rounded-[2px] px-3 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                          selected
                            ? 'bg-[#EFECE6] font-medium text-[#141414]'
                            : 'text-[#EFECE6]/68 hover:text-[#EFECE6]'
                        }`}
                      >
                        {ed.tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div key={active.id} className="animate-crossfade mt-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  {active.code} · {active.pricingModel}
                </div>
                <h2
                  className="mt-3 font-medium tracking-[-0.03em] text-[#EFECE6]"
                  style={{ fontSize: 'var(--text-h2)', lineHeight: 1.03 }}
                >
                  {active.headline}
                </h2>
                <p className="mt-5 max-w-[48ch] text-[15px] leading-relaxed text-[#EFECE6]/72">
                  {active.summary}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    data-cursor="CLICK"
                    onClick={() => onScheduleEdition(active.headline)}
                    className="btn-interactive inline-flex h-10 items-center justify-center rounded-[4px] bg-[#EFECE6] px-5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                  >
                    {active.primaryCta}
                  </button>

                  {active.secondaryHref && (
                    <a
                      href={active.secondaryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-interactive inline-flex h-10 items-center justify-center gap-2 rounded-[4px] border border-[#EFECE6]/25 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                    >
                      <span>{active.secondaryCta}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Right Side: Numbered 01-05 Mono Checklist */}
            <div
              key={`${active.id}-list`}
              className="animate-crossfade lg:col-span-6 lg:border-l lg:border-dashed lg:border-[#EFECE6]/18 lg:pl-12"
            >
              <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                INCLUDED IN {active.code}
              </div>

              <ol className="mt-6 divide-y divide-[#EFECE6]/12 border-y border-[#EFECE6]/12">
                {active.checklist.map((row) => (
                  <li key={row.index} className="flex items-start gap-5 py-4">
                    <span className="font-mono text-xs text-[#2EF2C0]">{row.index}</span>
                    <span className="text-[15px] leading-snug text-[#EFECE6]/88">{row.text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
