import React from 'react';
import { AlertCircle, CheckCircle2, Radio, X } from 'lucide-react';
import { LiquidGlass } from './LiquidGlass';

interface ToastBannerProps {
  tone?: 'signal' | 'ember' | 'error';
  title: string;
  description?: string;
  onDismiss?: () => void;
  action?: React.ReactNode;
  className?: string;
}

/**
 * Floating Liquid Glass toast / notification strip adhering to Signal in the Dark hierarchy.
 */
export function ToastBanner({
  tone = 'signal',
  title,
  description,
  onDismiss,
  action,
  className = '',
}: ToastBannerProps) {
  const Icon =
    tone === 'ember' ? Radio : tone === 'error' ? AlertCircle : CheckCircle2;

  const iconColor =
    tone === 'ember' || tone === 'error'
      ? 'text-[var(--ember)]'
      : 'text-[var(--pulse)]';

  return (
    <LiquidGlass
      depth={2}
      spectrumBorder={tone === 'signal'}
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-xl px-4 py-3 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} aria-hidden="true" />
          <div>
            <div className="text-xs font-semibold text-[var(--text-hi)]">{title}</div>
            {description && (
              <div className="mt-0.5 text-xs text-[var(--text-lo)]">{description}</div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {action}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              aria-label="Dismiss notification"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--line)] text-[var(--text-lo)] transition-colors duration-150 hover:text-[var(--text-hi)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] active:scale-[0.97]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </LiquidGlass>
  );
}
