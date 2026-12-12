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
  refract = false,
  overWebgl = false,
  className = '',
  children,
}: LiquidGlassProps) {
  const surfaceClass = overWebgl
    ? 'bg-[#141414] border border-[#EFECE6]/16'
    : depth === 3
      ? 'bg-[#1A1A1A]/95 backdrop-blur-xl border border-[#EFECE6]/22'
      : depth === 2
        ? 'bg-[#1A1A1A]/85 backdrop-blur-lg border border-[#EFECE6]/16'
        : 'bg-[#1A1A1A]/72 backdrop-blur-md border border-[#EFECE6]/12';

  const borderOverride = spectrumBorder
    ? 'border-[#2EF2C0]/45 ring-1 ring-inset ring-[#4C7DFF]/25'
    : '';

  const refractAccent = refract ? 'shadow-[inset_0_1px_0_rgba(239,236,230,0.12)]' : '';

  return (
    <div className={`${surfaceClass} ${borderOverride} ${refractAccent} ${className}`}>
      {children}
    </div>
  );
}
