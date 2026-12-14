import React from 'react';

interface ToastBannerProps {
  tone: 'signal' | 'neutral' | 'ember';
  title: string;
  description: string;
  action?: React.ReactNode;
}

export function ToastBanner({ tone, title, description, action }: ToastBannerProps) {
  const isNeutral = tone === 'ember' || tone === 'neutral';
  return (
    <div
      className={`card-surface-dark flex flex-col justify-between gap-[var(--space-16)] p-[var(--space-16)] sm:flex-row sm:items-center ${
        isNeutral ? 'border-[var(--line-dark-strong)]' : 'border-[var(--accent)]'
      }`}
    >
      <div className="min-w-0">
        <div
          className={`type-mono font-medium ${
            isNeutral ? 'text-[var(--text-on-dark)]' : 'text-[var(--accent)]'
          }`}
        >
          {title}
        </div>
        <p className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
