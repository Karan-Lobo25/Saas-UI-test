import React from 'react';

interface MetricArcProps {
  value: string;
  label: string;
  progress: number;
  accent?: 'pulse' | 'cobalt';
}

export function MetricArc({ value, label, progress, accent = 'pulse' }: MetricArcProps) {
  const clamped = Math.max(0, Math.min(1, progress));
  const r = 18;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped);
  const strokeColor = accent === 'cobalt' ? 'var(--text-on-dark)' : 'var(--accent)';

  return (
    <div className="flex items-center gap-[var(--space-12)]">
      <svg width="46" height="46" viewBox="0 0 46 46" className="-rotate-90" aria-hidden="true">
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke="var(--line-dark)"
          strokeWidth="3"
        />
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div>
        <div className="type-small font-mono font-semibold tabular-nums text-[var(--text-on-dark)]">
          {value}
        </div>
        <div className="type-mono text-[var(--text-on-dark-muted)]">{label}</div>
      </div>
    </div>
  );
}
