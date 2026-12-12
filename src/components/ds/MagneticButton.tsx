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

  const sizeClass =
    size === 'sm' ? 'min-h-9 px-3.5 py-2 text-xs' : 'min-h-11 px-5 py-2.5 text-sm';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--pulse,#2EF2C0)] text-[var(--pulse-ink,#0B1915)] hover:brightness-105'
      : variant === 'ember'
        ? 'bg-[var(--ember,#FF8A3D)] text-[#141414] hover:brightness-105'
        : variant === 'ghost'
          ? 'bg-transparent text-[var(--text-hi,#EFECE6)] underline decoration-[var(--pulse,#2EF2C0)]/60 underline-offset-4 hover:text-[var(--pulse,#2EF2C0)]'
          : 'border border-[var(--line-strong,rgba(239,236,230,0.28))] bg-[var(--surface-dark,#1A1A1A)] text-[var(--text-hi,#EFECE6)] hover:border-[var(--pulse,#2EF2C0)]';

  return (
    <button
      type={type}
      disabled={isDisabled}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse,#2EF2C0)] disabled:cursor-not-allowed disabled:opacity-50 ${sizeClass} ${variantClass} ${className}`}
      {...rest}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}
