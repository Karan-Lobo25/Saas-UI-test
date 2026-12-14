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
      className="section-shell section-light section-rhythm z-[var(--z-base)]"
    >
      <div className="container-grid">
        {/* Ticket Card with Crisp Notched Semicircle Edge Cutouts */}
        <div
          data-reveal
          className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--ink)] bg-[var(--ink)] p-[var(--space-24)] text-[var(--text-on-dark)] sm:p-[var(--space-48)]"
        >
          {/* Left & Right Ticket Notch Cutouts matching paper background */}
          <span
            aria-hidden="true"
            className="absolute -left-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full border border-[var(--ink)] bg-[var(--paper)] sm:block"
          />
          <span
            aria-hidden="true"
            className="absolute -right-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 rounded-full border border-[var(--ink)] bg-[var(--paper)] sm:block"
          />

          <div className="grid grid-cols-1 items-start gap-[var(--space-48)] lg:grid-cols-12">
            {/* Left Side: Edition Title, Toggle & Actions */}
            <div className="lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-16)] border-b border-[var(--line-dark)] pb-[var(--space-24)]">
                <span className="type-mono text-[var(--text-on-dark-muted)]">
                  <span className="text-[var(--accent)]">007</span> / DEPLOYMENT EDITIONS
                </span>

                {/* Edition Toggle (min 44px height) */}
                <div
                  role="tablist"
                  aria-label="Select deployment edition"
                  className="inline-flex rounded-[var(--radius-btn)] border border-[var(--line-dark-strong)] bg-[var(--ink-2)] p-[var(--space-4)]"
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
                        className={`type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-16)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                          selected
                            ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                            : 'text-[var(--text-on-dark-muted)] hover:text-[var(--text-on-dark)]'
                        }`}
                      >
                        {ed.tabLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div key={active.id} className="animate-crossfade mt-[var(--space-32)]">
                <div className="type-mono inline-flex items-center gap-[var(--space-8)] rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                  <span>{active.code}</span>
                  <span>·</span>
                  <span>{active.pricingModel}</span>
                </div>

                <h2 className="type-h2 mt-[var(--space-16)] text-[var(--text-on-dark)]">
                  {active.headline}
                </h2>
                <p className="type-body mt-[var(--space-24)] text-[var(--text-on-dark-muted)]">
                  {active.summary}
                </p>

                <div className="mt-[var(--space-32)] flex flex-wrap items-center gap-[var(--space-12)]">
                  <button
                    type="button"
                    data-particle-btn
                    onClick={() => onScheduleEdition(active.headline)}
                    className="btn-primary-dark"
                  >
                    {active.primaryCta}
                  </button>

                  {active.secondaryHref && (
                    <a
                      href={active.secondaryHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-secondary-dark"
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
              className="animate-crossfade lg:col-span-6 lg:border-l lg:border-dashed lg:border-[var(--line-dark-strong)] lg:pl-[var(--space-48)]"
            >
              <div className="type-mono text-[var(--text-on-dark-muted)]">
                INCLUDED IN {active.code}
              </div>

              <ol className="mt-[var(--space-24)] divide-y divide-[var(--line-dark)] border-y border-[var(--line-dark)]">
                {active.checklist.map((row) => (
                  <li key={row.index} className="flex items-start gap-[var(--space-24)] py-[var(--space-16)]">
                    <span className="type-mono pt-1 text-[var(--accent)]">{row.index}</span>
                    <span className="type-body text-[var(--text-on-dark)]">{row.text}</span>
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
