import React from 'react';

interface SpotlightCardProps {
  featured?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function SpotlightCard({
  featured = false,
  className = '',
  children,
}: SpotlightCardProps) {
  return (
    <div
      className={`card-interactive rounded-2xl border bg-[var(--indigo)] transition-colors ${
        featured
          ? 'border-[var(--pulse)]/45 hover:border-[var(--pulse)]'
          : 'border-[var(--line)] hover:border-[var(--line-strong)]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
