import React, { useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

export type MagneticButtonVariant = 'primary' | 'ember' | 'secondary' | 'ghost';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: MagneticButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  magnetic?: boolean;
  children: React.ReactNode;
}

/**
 * Signal-language interactive button supporting default, hover, focus, active,
 * disabled, and loading states, with desktop magnetic pull and click liquid ripple.
 */
export function MagneticButton({
  variant = 'primary',
  size = 'md',
  loading = false,
  magnetic = true,
  disabled = false,
  className = '',
  children,
  onPointerMove,
  onPointerLeave,
  onClick,
  type = 'button',
  ...rest
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [ripple, setRipple] = useState<{ x: number; y: number; key: number } | null>(null);

  const isDisabled = disabled || loading;

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (magnetic && !reduceMotion && !isDisabled && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.16;
      const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.16;
      setOffset({
        x: Math.max(-7, Math.min(7, dx)),
        y: Math.max(-5, Math.min(5, dy)),
      });
    }
    onPointerMove?.(e);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLButtonElement>) => {
    setOffset({ x: 0, y: 0 });
    onPointerLeave?.(e);
  };

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (!reduceMotion && btnRef.current) {
      const rect = btnRef.current.getBoundingClientRect();
      setRipple({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        key: Date.now(),
      });
    }
    onClick?.(e);
  };

  const sizeClass =
    size === 'sm'
      ? 'px-3.5 py-2 text-xs'
      : size === 'lg'
        ? 'px-6 py-3.5 text-sm'
        : 'px-5 py-2.5 text-sm';

  const variantClass =
    variant === 'primary'
      ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold hover:brightness-110 shadow-[0_8px_28px_-10px_rgba(46,242,208,0.55)]'
      : variant === 'ember'
        ? 'bg-[var(--ember)] text-[var(--ember-ink)] font-semibold hover:brightness-110 shadow-[var(--shadow-ember)]'
        : variant === 'secondary'
          ? 'liquid-glass liquid-glass-1 text-[var(--text-hi)] font-medium border border-[var(--line-strong)] hover:border-[var(--pulse)]/60'
          : 'bg-transparent text-[var(--text-hi)] font-medium hover:text-[var(--pulse)]';

  return (
    <motion.button
      ref={btnRef}
      type={type}
      disabled={isDisabled}
      aria-disabled={isDisabled || undefined}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={handleClick}
      animate={reduceMotion ? undefined : { x: offset.x, y: offset.y }}
      whileTap={reduceMotion || isDisabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22 }}
      className={`group relative inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden whitespace-nowrap rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] disabled:cursor-not-allowed disabled:opacity-45 ${sizeClass} ${variantClass} ${className}`}
      {...(rest as Record<string, unknown>)}
    >
      {/* Spectrum rim subtle glow on secondary */}
      {variant === 'secondary' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-35 transition-opacity group-hover:opacity-75"
          style={{
            padding: '1px',
            background: 'var(--signal-spectrum)',
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            maskComposite: 'exclude',
          }}
        />
      )}

      {/* Animated underline pulse for ghost buttons */}
      {variant === 'ghost' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-1.5 left-3 right-3 h-px origin-left scale-x-0 bg-gradient-to-r from-[var(--pulse)] via-[var(--cobalt)] to-[var(--ion)] transition-transform duration-200 group-hover:scale-x-100"
        />
      )}

      {/* Click liquid ripple */}
      {ripple && !reduceMotion && (
        <motion.span
          key={ripple.key}
          aria-hidden="true"
          initial={{ opacity: 0.45, scale: 0 }}
          animate={{ opacity: 0, scale: 3.2 }}
          transition={{ duration: 0.38, ease: [0.23, 1, 0.32, 1] }}
          style={{
            left: ripple.x,
            top: ripple.y,
            width: 80,
            height: 80,
            marginLeft: -40,
            marginTop: -40,
          }}
          className="pointer-events-none absolute rounded-full bg-white/40"
        />
      )}

      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
