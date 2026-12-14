import React from 'react';
import { Loader2 } from 'lucide-react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ember' | 'ghost';
  size?: 'sm' | 'md';
  loading?: boolean;
  children: React.ReactNode;
}

export function MagneticButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  children,
  ...rest
}: MagneticButtonProps) {
  const isDisabled = disabled || loading;

  const variantClass =
    variant === 'primary'
      ? 'btn-primary-dark'
      : variant === 'ghost'
        ? 'link-editorial type-mono min-h-11 px-[var(--space-8)] text-[var(--text-on-dark)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]'
        : variant === 'ember'
          ? 'btn-secondary-dark border-[var(--accent)] text-[var(--accent)]'
          : 'btn-secondary-dark';

  const sizeClass =
    variant === 'ghost'
      ? ''
      : size === 'sm'
        ? '!min-h-11 sm:!min-h-10 !px-[var(--space-16)]'
        : '!min-h-11 sm:!min-h-10 !px-[var(--space-24)]';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`${variantClass} ${sizeClass} disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
