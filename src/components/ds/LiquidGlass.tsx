import React, { useRef, useState } from 'react';

interface LiquidGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  depth?: 1 | 2 | 3;
  refract?: boolean;
  spectrumBorder?: boolean;
  overWebgl?: boolean;
  children: React.ReactNode;
}

/**
 * DRPulse 360 signature Liquid Glass material.
 * Supports 3 blur/elevation depths, optional edge refraction SVG filter,
 * specular top-left rim light, pointer-reactive sheen (--mx, --my),
 * and an automatic backdrop-filter-free solid fallback over WebGL canvases.
 */
export function LiquidGlass({
  depth = 2,
  refract = false,
  spectrumBorder = false,
  overWebgl = false,
  className = '',
  children,
  onPointerMove,
  onPointerLeave,
  ...rest
}: LiquidGlassProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [pointer, setPointer] = useState({ x: 50, y: 20, active: false });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setPointer({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      });
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    setPointer((prev) => ({ ...prev, active: false }));
    onPointerLeave?.(e);
  };

  const depthClass = overWebgl
    ? 'liquid-glass-solid'
    : depth === 1
      ? 'liquid-glass-1'
      : depth === 3
        ? 'liquid-glass-3'
        : 'liquid-glass-2';

  return (
    <div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        ['--mx' as string]: `${pointer.x}px`,
        ['--my' as string]: `${pointer.y}px`,
      }}
      className={`liquid-glass ${depthClass} overflow-hidden rounded-2xl ${className}`}
      {...rest}
    >
      {/* Subtle Signal Spectrum gradient hairline border (30% opacity) */}
      {spectrumBorder && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-30"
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

      {/* Optional edge-only SVG refraction rim */}
      {refract && !overWebgl && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-25"
          style={{
            filter: 'url(#drpulse-glass-refract)',
            border: '1px solid rgba(46, 242, 208, 0.25)',
          }}
        />
      )}

      {/* Cursor-reactive sheen layer */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: pointer.active ? 1 : 0,
          background:
            'radial-gradient(360px circle at var(--mx, 50%) var(--my, 20%), rgba(46, 242, 208, 0.11), rgba(76, 125, 255, 0.05) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/**
 * Mounts once at application root to supply the SVG feTurbulence edge-refraction filter
 * referenced by LiquidGlass.
 */
export function LiquidGlassFilters() {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
      width="0"
      height="0"
    >
      <defs>
        <filter id="drpulse-glass-refract" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.014 0.018"
            numOctaves="2"
            seed="11"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="6"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}
