import React from 'react';

interface StatusBadgeProps {
  kind: 'live' | 'featured' | 'showcase';
}

export function StatusBadge({ kind }: StatusBadgeProps) {
  if (kind === 'featured') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#4C7DFF]/45 bg-[#4C7DFF]/15 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]">
        FEATURED
      </span>
    );
  }
  if (kind === 'showcase') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#EFECE6]/22 bg-[#1A1A1A] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/80">
        SHOWCASE
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#2EF2C0]/45 bg-[#2EF2C0]/12 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#2EF2C0]">
      <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
      LIVE
    </span>
  );
}
