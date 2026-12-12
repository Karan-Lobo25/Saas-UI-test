import React, { useState } from 'react';

interface GlassFieldBaseProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

interface GlassInputProps
  extends GlassFieldBaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'id' | 'disabled' | 'className'> {}

export function GlassInput({
  id,
  label,
  error,
  hint,
  disabled = false,
  value,
  placeholder,
  className = '',
  onFocus,
  onBlur,
  ...rest
}: GlassInputProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(value && String(value).length > 0);
  const floated = focused || hasValue || Boolean(placeholder);

  return (
    <div className={`relative ${className}`}>
      <div
        className={`liquid-glass liquid-glass-1 relative rounded-xl border transition-colors duration-150 ${
          disabled
            ? 'opacity-45 border-[var(--line)]'
            : error
              ? 'border-[var(--ember)]/80'
              : focused
                ? 'border-[var(--pulse)]/75'
                : 'border-[var(--line-strong)] hover:border-[var(--line-strong)]'
        }`}
      >
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3.5 transition-all duration-150 ${
            floated
              ? 'top-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-lo)]'
              : 'top-3.5 text-sm text-[var(--text-lo)]'
          } ${focused && !error ? '!text-[var(--pulse)]' : ''} ${
            error ? '!text-[var(--ember)]' : ''
          }`}
        >
          {label}
        </label>

        <input
          id={id}
          value={value}
          disabled={disabled}
          placeholder={focused ? placeholder : placeholder || undefined}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className="w-full bg-transparent px-3.5 pb-2.5 pt-6 text-sm text-[var(--text-hi)] placeholder:text-[var(--text-lo)]/50 focus:outline-none disabled:cursor-not-allowed"
          {...rest}
        />

        {/* Aqua focus glow underline */}
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] origin-center rounded-full bg-gradient-to-r from-[var(--pulse)] via-[var(--cobalt)] to-[var(--pulse)] transition-transform duration-200 ${
            focused && !error ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
          }`}
        />
      </div>

      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1.5 text-xs text-[var(--ember)]">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1.5 text-xs text-[var(--text-lo)]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

interface GlassTextareaProps
  extends GlassFieldBaseProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'id' | 'disabled' | 'className'> {}

export function GlassTextarea({
  id,
  label,
  error,
  hint,
  disabled = false,
  value,
  placeholder,
  className = '',
  rows = 3,
  onFocus,
  onBlur,
  ...rest
}: GlassTextareaProps) {
  const [focused, setFocused] = useState(false);
  const hasValue = Boolean(value && String(value).length > 0);
  const floated = focused || hasValue || Boolean(placeholder);

  return (
    <div className={`relative ${className}`}>
      <div
        className={`liquid-glass liquid-glass-1 relative rounded-xl border transition-colors duration-150 ${
          disabled
            ? 'opacity-45 border-[var(--line)]'
            : error
              ? 'border-[var(--ember)]/80'
              : focused
                ? 'border-[var(--pulse)]/75'
                : 'border-[var(--line-strong)]'
        }`}
      >
        <label
          htmlFor={id}
          className={`pointer-events-none absolute left-3.5 transition-all duration-150 ${
            floated
              ? 'top-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-lo)]'
              : 'top-3.5 text-sm text-[var(--text-lo)]'
          } ${focused && !error ? '!text-[var(--pulse)]' : ''}`}
        >
          {label}
        </label>

        <textarea
          id={id}
          rows={rows}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          className="w-full resize-none bg-transparent px-3.5 pb-3 pt-6 text-sm text-[var(--text-hi)] placeholder:text-[var(--text-lo)]/50 focus:outline-none disabled:cursor-not-allowed"
          {...rest}
        />

        <span
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-0 left-3 right-3 h-[2px] origin-center rounded-full bg-gradient-to-r from-[var(--pulse)] via-[var(--cobalt)] to-[var(--pulse)] transition-transform duration-200 ${
            focused && !error ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
          }`}
        />
      </div>

      {error ? (
        <p role="alert" className="mt-1.5 text-xs text-[var(--ember)]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-[var(--text-lo)]">{hint}</p>
      ) : null}
    </div>
  );
}
