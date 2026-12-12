import React from 'react';

const TICKER_ITEMS = [
  { metric: '50K+', label: 'Hours of subtitles processed' },
  { metric: '99.999%', label: 'Measured SRT feed uptime' },
  { metric: '20+', label: 'Global Inprinting GPU nodes' },
  { metric: '100+', label: 'Active subtitling specialists' },
  { metric: '2,000+', label: 'SRT affiliate drop-off points' },
  { metric: '10.3"', label: 'd-Kagaz Mobius plastic E Ink' },
  { metric: '> 4 weeks', label: 'd-Kagaz battery autonomy' },
  { metric: '24x7', label: 'AI ad fingerprinting & EBox playout' },
];

export function SignalTicker() {
  return (
    <section
      aria-label="Live DRPulse 360 verified catalog metrics"
      className="relative overflow-hidden border-y border-[var(--line)] bg-[var(--abyss)]/70 py-3.5"
    >
      <div className="flex w-max animate-signal-marquee items-center gap-10">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="flex shrink-0 items-center gap-3 whitespace-nowrap"
          >
            <span className="font-mono text-sm font-medium tabular-nums text-[var(--pulse)]">
              {item.metric}
            </span>
            <span className="text-xs text-[var(--text-lo)]">{item.label}</span>
            <span aria-hidden="true" className="ml-4 text-[var(--line-strong)]">
              /
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
