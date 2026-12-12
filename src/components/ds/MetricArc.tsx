import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';

const GLYPHS = '0123456789ABCDEF%+.';

interface DecryptedTextProps {
  text: string;
  className?: string;
}

/**
 * React Bits-style signal scramble/decode effect for live metrics and labels.
 * Immediately renders static final text under prefers-reduced-motion.
 */
export function DecryptedText({ text, className = '' }: DecryptedTextProps) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const hasPlayed = useRef(false);

  useEffect(() => {
    if (reduceMotion) {
      setDisplay(text);
      return;
    }
    if (hasPlayed.current) {
      setDisplay(text);
      return;
    }
    hasPlayed.current = true;
    let step = 0;
    const totalSteps = 10;
    const interval = window.setInterval(() => {
      step += 1;
      const ratio = step / totalSteps;
      const resolvedCount = Math.floor(text.length * ratio);
      const next = text
        .split('')
        .map((char, idx) => {
          if (idx < resolvedCount || char === ' ') return char;
          return GLYPHS[(idx * 7 + step) % GLYPHS.length];
        })
        .join('');
      setDisplay(next);
      if (step >= totalSteps) {
        window.clearInterval(interval);
        setDisplay(text);
      }
    }, 32);

    return () => window.clearInterval(interval);
  }, [text, reduceMotion]);

  return <span className={className}>{display}</span>;
}

interface MetricArcProps {
  value: string;
  label: string;
  progress?: number; // 0..100 for the 360 degree progress arc
  accent?: 'pulse' | 'cobalt' | 'ember';
  size?: 'sm' | 'md';
  overWebgl?: boolean;
}

/**
 * Monospace metric counter paired with a 360-degree signal progress ring.
 */
export function MetricArc({
  value,
  label,
  progress = 88,
  accent = 'pulse',
  size = 'md',
  overWebgl = false,
}: MetricArcProps) {
  const radius = size === 'sm' ? 16 : 21;
  const circumference = 2 * Math.PI * radius;
  const pct = progress <= 1 ? progress * 100 : progress;
  const dashOffset = circumference * (1 - Math.max(0, Math.min(100, pct)) / 100);
  const strokeColor =
    accent === 'ember'
      ? 'var(--ember)'
      : accent === 'cobalt'
        ? 'var(--cobalt)'
        : 'var(--pulse)';

  return (
    <div
      className={`flex items-center gap-3.5 ${overWebgl ? 'rounded-xl bg-[var(--indigo)]/95 px-3.5 py-2.5' : ''}`}
    >
      <div className="relative flex shrink-0 items-center justify-center">
        <svg
          width={radius * 2 + 8}
          height={radius * 2 + 8}
          viewBox={`0 0 ${radius * 2 + 8} ${radius * 2 + 8}`}
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx={radius + 4}
            cy={radius + 4}
            r={radius}
            fill="none"
            stroke="var(--line-strong)"
            strokeWidth="2.5"
          />
          <circle
            cx={radius + 4}
            cy={radius + 4}
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <span
          className="absolute font-mono text-[10px] font-medium tabular-nums text-[var(--text-lo)]"
          aria-hidden="true"
        >
          360
        </span>
      </div>

      <div className="min-w-0">
        <div
          className={`font-mono font-medium tracking-tight tabular-nums text-[var(--text-hi)] ${
            size === 'sm' ? 'text-base' : 'text-xl sm:text-2xl'
          }`}
        >
          <DecryptedText text={value} />
        </div>
        <div className="mt-0.5 text-xs leading-snug text-[var(--text-lo)]">{label}</div>
      </div>
    </div>
  );
}
