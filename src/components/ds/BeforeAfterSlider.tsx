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
 * Interactive monochrome before/after comparison viewport with pointer dragging
 * and accessible slider control.
 */
export function BeforeAfterSlider({
  value,
  onChange,
  leftLabel = 'ORIGINAL NATIONAL FEED',
  rightLabel = 'AI RECONSTRUCTED REGIONAL',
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
      data-cursor="DRAG"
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
      className={`relative aspect-video w-full select-none overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-dark-strong)] bg-[var(--ink)] touch-none cursor-ew-resize ${className}`}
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

      {/* Non-overlapping top caption bar */}
      <div className="pointer-events-none absolute inset-x-[var(--space-12)] top-[var(--space-12)] z-[var(--z-sticky)] flex items-start justify-between gap-[var(--space-8)]">
        <div className="type-mono max-w-[46%] truncate rounded-[var(--radius-sm)] border border-[var(--line-dark-strong)] bg-[var(--ink-nav)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--text-on-dark)]">
          {leftLabel}
        </div>
        <div className="type-mono max-w-[46%] truncate rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--ink-nav)] px-[var(--space-12)] py-[var(--space-4)] text-[var(--accent)]">
          {rightLabel}
        </div>
      </div>

      {/* Crisp 1px divider & technical drag grip */}
      <div
        aria-hidden="true"
        style={{ left: `${pct}%` }}
        className="pointer-events-none absolute inset-y-0 z-[var(--z-sticky)] -translate-x-1/2"
      >
        <div className="h-full w-px bg-[var(--paper)]" />
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--accent)] bg-[var(--ink)]">
          <MoveHorizontal className="h-4 w-4 text-[var(--accent)]" />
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
