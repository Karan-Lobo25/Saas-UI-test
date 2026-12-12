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
  const strokeColor = accent === 'cobalt' ? '#4C7DFF' : '#2EF2C0';

  return (
    <div className="flex items-center gap-3">
      <svg width="46" height="46" viewBox="0 0 46 46" className="-rotate-90" aria-hidden="true">
        <circle
          cx="23"
          cy="23"
          r={r}
          fill="none"
          stroke="rgba(239, 236, 230, 0.14)"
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
        <div className="font-mono text-sm font-semibold tabular-nums text-[#EFECE6]">{value}</div>
        <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
          {label}
        </div>
      </div>
    </div>
  );
}
