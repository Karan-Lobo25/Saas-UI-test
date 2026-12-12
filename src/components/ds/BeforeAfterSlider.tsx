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
      className={`relative aspect-video w-full select-none overflow-hidden rounded-[2px] border border-[#EFECE6]/18 bg-[#141414] touch-none cursor-ew-resize ${className}`}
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

      {/* Corner captions */}
      <div className="pointer-events-none absolute left-3 top-3 rounded-[2px] border border-[#EFECE6]/20 bg-[#141414]/92 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/85">
        {leftLabel}
      </div>
      <div className="pointer-events-none absolute right-3 top-3 rounded-[2px] border border-[#2EF2C0]/45 bg-[#141414]/92 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#2EF2C0]">
        {rightLabel}
      </div>

      {/* Crisp 1px divider & technical drag grip */}
      <div
        aria-hidden="true"
        style={{ left: `${pct}%` }}
        className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
      >
        <div className="h-full w-px bg-[#EFECE6]" />
        <div className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-[2px] border border-[#2EF2C0] bg-[#141414]">
          <MoveHorizontal className="h-4 w-4 text-[#2EF2C0]" />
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
