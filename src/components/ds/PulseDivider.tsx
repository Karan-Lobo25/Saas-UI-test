import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface PulseDividerProps {
  className?: string;
}

/**
 * Thin luminous broadcast pulse waveform drawn between sections.
 */
export function PulseDivider({ className = '' }: PulseDividerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div aria-hidden="true" className={`relative mx-auto w-full max-w-[1280px] px-6 ${className}`}>
      <div className="relative flex h-8 items-center">
        <div className="h-px w-full bg-[var(--line)]" />
        <svg
          viewBox="0 0 640 32"
          className="pointer-events-none absolute left-1/2 h-8 w-[340px] -translate-x-1/2 sm:w-[540px]"
          fill="none"
        >
          <defs>
            <linearGradient id="pulse-divider-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="var(--pulse)" stopOpacity="0" />
              <stop offset="30%" stopColor="var(--pulse)" stopOpacity="0.95" />
              <stop offset="65%" stopColor="var(--cobalt)" stopOpacity="0.95" />
              <stop offset="100%" stopColor="var(--ion)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <motion.path
            d="M0 16 H235 L252 16 L262 6 L274 26 L286 4 L298 25 L308 12 L318 19 L328 16 H640"
            stroke="url(#pulse-divider-grad)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={reduceMotion ? false : { pathLength: 0.25, opacity: 0.55 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          />
        </svg>
      </div>
    </div>
  );
}
