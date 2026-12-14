import React from 'react';

interface StatusBadgeProps {
  kind: 'live' | 'featured' | 'showcase';
}

export function StatusBadge({ kind }: StatusBadgeProps) {
  if (kind === 'featured') {
    return (
      <span className="type-mono inline-flex items-center gap-[var(--space-8)] rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink-2)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-on-dark)]" aria-hidden="true" />
        <span>FEATURED</span>
      </span>
    );
  }
  if (kind === 'showcase') {
    return (
      <span className="type-mono inline-flex items-center gap-[var(--space-8)] rounded-[var(--radius-sm)] border border-[var(--line-dark)] bg-[var(--ink-2)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark-muted)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--text-on-dark-muted)]" aria-hidden="true" />
        <span>SHOWCASE</span>
      </span>
    );
  }
  return (
    <span className="type-mono inline-flex items-center gap-[var(--space-8)] rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink-2)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]">
      <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
      <span>LIVE</span>
    </span>
  );
}
