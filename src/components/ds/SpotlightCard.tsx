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
      className={`card-surface-dark card-interactive ${
        featured
          ? 'border-[var(--accent)]'
          : 'hover:border-[var(--line-dark-strong)]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
