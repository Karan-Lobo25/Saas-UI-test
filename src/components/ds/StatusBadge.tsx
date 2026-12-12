import React from 'react';

interface StatusBadgeProps {
  kind: 'live' | 'featured' | 'showcase';
  className?: string;
}

/**
 * Clean non-pill typographic signal indicators adhering strictly to 60-30-10 ember restraint.
 * Avoids decorative CSS animate-pulse blinking dots.
 */
export function StatusBadge({ kind, className = '' }: StatusBadgeProps) {
  if (kind === 'featured') {
    return (
      <span
        className={`relative inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.14em] text-[var(--text-hi)] ${className}`}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-80"
          style={{
            padding: '1px',
            background: 'var(--signal-spectrum)',
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--pulse)]" aria-hidden="true" />
        <span>FEATURED</span>
      </span>
    );
  }

  if (kind === 'showcase') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.12em] text-[var(--cobalt)] ${className}`}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--cobalt)]" aria-hidden="true" />
        <span>LIVE · SHOWCASE</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-[var(--ember)] ${className}`}
    >
      <span
        className="h-2 w-2 rounded-full bg-[var(--ember)] shadow-[0_0_10px_rgba(255,138,61,0.75)]"
        aria-hidden="true"
      />
      <span>LIVE</span>
    </span>
  );
}
