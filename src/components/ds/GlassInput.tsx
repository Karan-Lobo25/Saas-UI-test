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
    <div className="rounded-xl border border-[#EFECE6]/14 bg-[#1A1A1A]/80 p-4">
      <label
        htmlFor={id}
        className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/70"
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
        className={`mt-2 w-full border-b bg-transparent py-2 text-sm text-[#EFECE6] placeholder:text-[#EFECE6]/40 focus:outline-none disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? 'border-[#FF8A3D] focus:border-[#FF8A3D]'
            : 'border-[#EFECE6]/25 focus:border-[#2EF2C0]'
        }`}
      />
      {error ? (
        <p role="alert" className="mt-2 font-mono text-[11px] text-[#FF8A3D]">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-2 text-xs text-[#EFECE6]/55">{hint}</p>
      ) : null}
    </div>
  );
}
