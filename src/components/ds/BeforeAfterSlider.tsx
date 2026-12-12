import React, { useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface BeforeAfterSliderProps {
  value?: number;
  onChange?: (nextPercent: number) => void;
  leftLabel?: string;
  rightLabel?: string;
  renderLeft: React.ReactNode;
  renderRight: React.ReactNode;
  ariaLabel?: string;
  className?: string;
}

/**
 * Interactive Liquid Glass before/after comparison viewport with pointer dragging,
 * keyboard slider support, and refracting center handle.
 */
export function BeforeAfterSlider({
  value,
  onChange,
  leftLabel = 'Original National Feed',
  rightLabel = 'AI Reconstructed Regional',
  renderLeft,
  renderRight,
  ariaLabel = 'Compare before and after video frames',
  className = '',
}: BeforeAfterSliderProps) {
  const [internalPct, setInternalPct] = useState(54);
  const pct = value ?? internalPct;
  const setPct = (next: number) => {
    const clamped = Math.max(5, Math.min(95, Math.round(next)));
    setInternalPct(clamped);
    onChange?.(clamped);
  };

  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setPct(ratio);
  };

  return (
    <div
      ref={trackRef}
      data-cursor-lens="true"
      onPointerDown={(e) => {
        draggingRef.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        updateFromClientX(e.clientX);
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        updateFromClientX(e.clientX);
      }}
      onPointerUp={(e) => {
        draggingRef.current = false;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }}
      className={`relative aspect-video w-full select-none overflow-hidden rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)] touch-none cursor-ew-resize ${className}`}
    >
      {/* Right (underlying / reconstructed) layer */}
      <div className="absolute inset-0">{renderRight}</div>

      {/* Left (original / clipped) layer */}
      <div
        aria-hidden="true"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
        className="absolute inset-0"
      >
        {renderLeft}
      </div>

      {/* Corner telemetry captions */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-[var(--line-strong)] bg-[var(--void)]/85 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--ember)]">
        {leftLabel}
      </div>
      <div className="pointer-events-none absolute right-3 top-3 rounded-md border border-[var(--line-strong)] bg-[var(--void)]/85 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[var(--pulse)]">
        {rightLabel}
      </div>

      {/* Divider beam + Liquid Glass refracting drag knob */}
      <div
        aria-hidden="true"
        style={{ left: `${pct}%` }}
        className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
      >
        <div className="h-full w-px bg-gradient-to-b from-[var(--pulse)] via-white to-[var(--cobalt)] shadow-[0_0_14px_rgba(46,242,208,0.6)]" />
        <div className="liquid-glass liquid-glass-2 absolute left-1/2 top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--pulse)]/70 shadow-lg">
          <MoveHorizontal className="h-4 w-4 text-[var(--pulse)]" />
        </div>
      </div>

      {/* Accessible range control */}
      <input
        type="range"
        min={5}
        max={95}
        value={pct}
        aria-label={ariaLabel}
        onChange={(e) => setPct(Number(e.target.value))}
        className="sr-only"
      />
    </div>
  );
}
