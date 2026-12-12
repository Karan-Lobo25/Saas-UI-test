import React from 'react';

interface StatusBadgeProps {
  kind: 'live' | 'featured' | 'showcase';
  className?: string;
}

/**
 * Clean unboxed typographic signal indicators adhering strictly to 60-30-10 ember restraint.
 */
export function StatusBadge({ kind, className = '' }: StatusBadgeProps) {
  if (kind === 'featured') {
    return (
      <span
        className={`font-mono text-[11px] font-semibold tracking-[0.08em] text-signal-spectrum ${className}`}
      >
        Featured
      </span>
    );
  }

  if (kind === 'showcase') {
    return (
      <span
        className={`font-mono text-[11px] font-medium tracking-[0.08em] text-[var(--cobalt)] ${className}`}
      >
        Showcase
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-[var(--ember)] ${className}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--ember)]" aria-hidden="true" />
      <span>LIVE</span>
    </span>
  );
}
