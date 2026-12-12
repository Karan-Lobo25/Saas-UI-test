import React from 'react';

interface LogoProps {
  className?: string;
}

/**
 * Digital Roundabout — Precision orbital roundabout mark representing
 * continuous multi-format signal routing and circular media intelligence.
 */
export function DigitalRoundaboutMark({ className = 'h-7 w-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="17" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.25" />
      <path
        d="M20 5.5A14.5 14.5 0 0 1 34.5 20"
        stroke="#3B82F6"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <path
        d="M20 34.5A14.5 14.5 0 0 1 5.5 20"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
      />
      <circle cx="20" cy="20" r="7.5" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="2.75" fill="#3B82F6" />
      <path d="M29.5 10.5L33 7" stroke="#3B82F6" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M7 33L10.5 29.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/**
 * DRPulse 360 — 360-degree radial pulse & broadcast waveform core mark.
 */
export function DrPulse360Mark({ className = 'h-7 w-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="3"
        y="3"
        width="34"
        height="34"
        rx="8"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="1.25"
      />
      <circle cx="20" cy="20" r="11" stroke="#3B82F6" strokeOpacity="0.4" strokeWidth="1.25" strokeDasharray="3 3" />
      <path
        d="M8.5 20H13L15.75 12.5L19.25 27.5L22.75 15L25.5 22.5L27.5 20H31.5"
        stroke="#3B82F6"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="31.5" cy="20" r="1.75" fill="currentColor" />
    </svg>
  );
}

/**
 * d-Kagaz — Matte E Ink paper sheet with folded corner & Wacom stylus nib geometry.
 */
export function DKagazMark({ className = 'h-7 w-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M9 6.5C9 5.39543 9.89543 4.5 11 4.5H24.5L31.5 11.5V33.5C31.5 34.6046 30.6046 35.5 29.5 35.5H11C9.89543 35.5 9 34.6046 9 33.5V6.5Z"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path d="M24.5 4.5V11.5H31.5" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M14.5 26.5L24 17L26.5 19.5L17 29H14.5V26.5Z" stroke="#3B82F6" strokeWidth="1.75" strokeLinejoin="round" />
      <path d="M14 15.5H21" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * EBox Edge Hardware — Machined 3-in-1 broadcast edge chassis emblem.
 */
export function EBoxMark({ className = 'h-7 w-7' }: LogoProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M20 4.5L33.5 12.25V27.75L20 35.5L6.5 27.75V12.25L20 4.5Z"
        stroke="currentColor"
        strokeOpacity="0.75"
        strokeWidth="1.75"
      />
      <path d="M20 4.5V20M20 20L33.5 12.25M20 20L6.5 12.25M20 20V35.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.25" />
      <circle cx="20" cy="20" r="3" fill="#3B82F6" />
    </svg>
  );
}

export function BrandArchitectureStrip() {
  const marks: Array<{ name: string; role: string; icon: React.ReactNode }> = [
    {
      name: 'Digital Roundabout',
      role: 'Parent Engineering Studio',
      icon: <DigitalRoundaboutMark className="h-7 w-7 text-slate-100" />,
    },
    {
      name: 'DRPulse 360',
      role: 'Broadcast & AI Suite',
      icon: <DrPulse360Mark className="h-7 w-7 text-slate-100" />,
    },
    {
      name: 'd-Kagaz',
      role: '10.3" Mobius E-Note',
      icon: <DKagazMark className="h-7 w-7 text-slate-100" />,
    },
    {
      name: 'EBox Edge',
      role: '3-in-1 Playout Appliance',
      icon: <EBoxMark className="h-7 w-7 text-slate-100" />,
    },
  ];

  return (
    <section
      aria-label="Digital Roundabout product ecosystem"
      className="border-y border-white/10 bg-[#0B0E14]"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 divide-y divide-white/10 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
        {marks.map((mark) => (
          <div key={mark.name} className="flex items-center gap-4 px-6 py-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03]">
              {mark.icon}
            </div>
            <div className="min-w-0">
              <div className="font-display text-sm font-semibold tracking-tight text-white">
                {mark.name}
              </div>
              <div className="truncate text-xs text-slate-400">{mark.role}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
