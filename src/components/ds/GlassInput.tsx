import React from 'react';

interface GlassInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  hint?: string;
  error?: string;
  disabled?: boolean;
  type?: string;
}

export function GlassInput({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  disabled = false,
  type = 'text',
}: GlassInputProps) {
  return (
    <div className="card-surface-dark p-[var(--space-16)]">
      <label
        htmlFor={id}
        className="type-mono block text-[var(--text-on-dark-muted)]"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        className={`mt-[var(--space-8)] h-12 w-full border-b-2 bg-transparent text-[length:var(--text-body)] text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? 'border-[var(--accent)] focus:border-[var(--accent)]'
            : 'border-[var(--line-dark-strong)] focus:border-[var(--accent)]'
        }`}
      />
      {error ? (
        <p role="alert" className="type-mono mt-[var(--space-8)] text-[var(--accent)]">
          {error}
        </p>
      ) : hint ? (
        <p className="type-small mt-[var(--space-8)] text-[var(--text-on-dark-muted)]">{hint}</p>
      ) : null}
    </div>
  );
}
