import React from 'react';

interface LiquidGlassProps {
  depth?: 1 | 2 | 3;
  spectrumBorder?: boolean;
  refract?: boolean;
  overWebgl?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function LiquidGlass({
  depth = 1,
  spectrumBorder = false,
  refract: _refract = false,
  overWebgl = false,
  className = '',
  children,
}: LiquidGlassProps) {
  const surfaceClass = overWebgl || depth === 1
    ? 'bg-[var(--ink)] border border-[var(--line-dark)]'
    : 'bg-[var(--ink-2)] border border-[var(--line-dark-strong)]';

  const borderOverride = spectrumBorder ? 'border-[var(--accent)]' : '';

  return (
    <div className={`rounded-[var(--radius-card)] ${surfaceClass} ${borderOverride} ${className}`}>
      {children}
    </div>
  );
}
