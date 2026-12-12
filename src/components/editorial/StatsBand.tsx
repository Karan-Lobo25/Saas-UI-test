import React, { useRef } from 'react';
import { PLATFORM_SCALE_METRICS } from '../../data/catalog';
import { useCountUp, useRevealOnce } from '../../utils/motion';

function AnimatedStatValue({ raw, active }: { raw: string; active: boolean }) {
  const match = raw.match(/^(\d+(?:\.\d+)?)(.*)$/);
  const target = match ? Number(match[1]) : 0;
  const decimals = match && match[1].includes('.') ? match[1].split('.')[1].length : 0;
  const suffix = match ? match[2] : raw;
  const formatted = useCountUp(target, decimals, active);

  if (!match) return <span>{raw}</span>;
  return (
    <span className="inline-block tabular-nums">
      {formatted}
      {suffix}
    </span>
  );
}

export function StatsBand() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const revealed = useRevealOnce(sectionRef);

  return (
    <section
      id="stats"
      ref={sectionRef}
      aria-label="DRPulse 360 platform telemetry"
      className="bg-[#141414] py-16 text-[#EFECE6] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-4 border-b border-[#EFECE6]/12 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              000 / MEASURED NETWORK SCALE
            </p>
            <h2
              className="mt-3 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Production telemetry across every feed.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/70">
            Continuous subtitling, AI stem isolation, and EBox edge playout across global broadcast
            networks.
          </p>
        </div>

        <dl className="mt-8 grid grid-cols-1 divide-y divide-[#EFECE6]/12 border-b border-[#EFECE6]/12 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {PLATFORM_SCALE_METRICS.map((metric, idx) => (
            <div
              key={metric.label}
              data-reveal
              className={`py-7 ${idx > 0 ? 'lg:pl-8' : ''} ${idx < PLATFORM_SCALE_METRICS.length - 1 ? 'lg:pr-8' : ''} ${
                idx >= 2 ? 'sm:border-t sm:border-[#EFECE6]/12 lg:border-t-0' : ''
              } ${idx % 2 === 1 ? 'sm:border-l sm:border-[#EFECE6]/12 sm:pl-6 lg:pl-8' : ''}`}
            >
              <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#EFECE6]/58">
                0{idx + 1} · {metric.label}
              </dt>
              <dd className="mt-3 font-mono text-3xl font-medium tabular-nums tracking-tight text-[#EFECE6] sm:text-4xl">
                <AnimatedStatValue raw={metric.value} active={revealed} />
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
