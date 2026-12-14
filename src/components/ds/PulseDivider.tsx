import React from 'react';

export function PulseDivider() {
  return (
    <div aria-hidden="true" className="relative flex items-center py-[var(--space-8)]">
      <div className="h-px w-full bg-[var(--line-dark)]" />
      <span className="absolute left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[var(--accent)]" />
    </div>
  );
}
