import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { SoftwareProduct } from '../../data/catalog';

export function angleForIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return (index / total) * 360;
}

export function normalizeDegrees(deg: number): number {
  const m = deg % 360;
  const res = m < 0 ? m + 360 : m;
  return res === 0 ? 0 : res;
}

export function nearestIndexFromRotation(rotationDeg: number, total: number): number {
  if (total <= 0) return 0;
  // Dial rotates clockwise while spoke i sits at angle (i / total) * 360.
  // Aligning spoke i to top (0 deg) corresponds to rotation = -(i / total) * 360.
  const step = 360 / total;
  const targetAngle = normalizeDegrees(-rotationDeg);
  return Math.round(targetAngle / step) % total;
}

export function computeEffectiveDialSize(
  requestedSize: number,
  availableWidth?: number | null,
): number {
  if (!availableWidth || availableWidth <= 0) return requestedSize;
  return Math.max(240, Math.min(requestedSize, Math.floor(availableWidth - 8)));
}

interface RoundaboutDialProps {
  products: SoftwareProduct[];
  selectedId: string;
  onSelect: (product: SoftwareProduct) => void;
  size?: number;
}

/**
 * Interactive 360-degree Roundabout selector dial.
 * Supports drag rotation, mouse-wheel detents, click-to-snap, and Left/Right Arrow keys.
 */
export function RoundaboutDial({
  products,
  selectedId,
  onSelect,
  size = 380,
}: RoundaboutDialProps) {
  const reduceMotion = useReducedMotion();
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const dialRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startAngleRef = useRef(0);
  const startRotationRef = useRef(0);
  const [availableWidth, setAvailableWidth] = useState<number | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;
    const syncWidth = () => {
      const parentWidth = wrapper.parentElement?.clientWidth || wrapper.clientWidth;
      if (parentWidth > 0) setAvailableWidth(parentWidth);
    };
    syncWidth();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncWidth) : null;
    if (ro && wrapper.parentElement) ro.observe(wrapper.parentElement);
    window.addEventListener('resize', syncWidth);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', syncWidth);
    };
  }, []);

  const effectiveSize = computeEffectiveDialSize(size, availableWidth);

  const selectedIndex = Math.max(
    0,
    products.findIndex((p) => p.id === selectedId),
  );
  const targetRotation = -angleForIndex(selectedIndex, products.length);
  const [dragRotation, setDragRotation] = useState<number | null>(null);

  const activeRotation = dragRotation !== null ? dragRotation : targetRotation;

  const getPointerAngleDeg = useCallback((clientX: number, clientY: number) => {
    const el = dialRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  }, []);

  const stepSelection = useCallback(
    (delta: number) => {
      if (products.length === 0) return;
      const nextIdx = (selectedIndex + delta + products.length) % products.length;
      onSelect(products[nextIdx]);
    },
    [onSelect, products, selectedIndex],
  );

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const current = getPointerAngleDeg(e.clientX, e.clientY);
      const delta = current - startAngleRef.current;
      const nextRot = startRotationRef.current + delta;
      setDragRotation(nextRot);
      const idx = nearestIndexFromRotation(nextRot, products.length);
      if (products[idx] && products[idx].id !== selectedId) {
        onSelect(products[idx]);
      }
    };

    const handleUp = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setDragRotation(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };
  }, [getPointerAngleDeg, onSelect, products, selectedId]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button[data-spoke="true"]')) return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    startAngleRef.current = getPointerAngleDeg(e.clientX, e.clientY);
    startRotationRef.current = activeRotation;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      stepSelection(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      stepSelection(-1);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 12 && Math.abs(e.deltaX) < 12) return;
    if (e.deltaY > 0 || e.deltaX > 0) stepSelection(1);
    else stepSelection(-1);
  };

  const activeProduct = products[selectedIndex] ?? products[0];
  const radius = effectiveSize * 0.375;

  return (
    <div ref={wrapperRef} className="flex w-full flex-col items-center">
      <div
        ref={dialRef}
        role="listbox"
        tabIndex={0}
        aria-label="DRPulse 360 Roundabout product dial. Use arrow keys or drag to rotate"
        onPointerDown={handlePointerDown}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
          }
        }}
        onKeyDown={handleKeyDown}
        onWheel={handleWheel}
        style={{ width: effectiveSize, height: effectiveSize }}
        className="relative max-w-full select-none touch-pan-y rounded-full focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[var(--pulse)]"
      >
        {/* Outer static graduated ring */}
        <svg
          viewBox="0 0 400 400"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="roundabout-arc-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--pulse)" />
              <stop offset="55%" stopColor="var(--cobalt)" />
              <stop offset="100%" stopColor="var(--ion)" />
            </linearGradient>
          </defs>
          <circle
            cx="200"
            cy="200"
            r="186"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1"
            strokeDasharray="3 6"
          />
          <circle
            cx="200"
            cy="200"
            r="164"
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.25"
          />
          {/* Top active alignment notch */}
          <path
            d="M194 12 L206 12 L200 22 Z"
            fill="var(--pulse)"
          />
          {/* Active 360-degree sweep indicator */}
          <circle
            cx="200"
            cy="200"
            r="128"
            fill="none"
            stroke="url(#roundabout-arc-grad)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="100 680"
            transform="rotate(-90 200 200)"
          />
        </svg>

        {/* Rotating radial spokes + product nodes */}
        <motion.div
          animate={{ rotate: activeRotation }}
          transition={
            dragRotation !== null || reduceMotion
              ? { duration: 0 }
              : { type: 'spring', stiffness: 160, damping: 24 }
          }
          className="absolute inset-0"
        >
          {products.map((product, index) => {
            const angleDeg = angleForIndex(index, products.length) - 90;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = effectiveSize / 2 + Math.cos(angleRad) * radius;
            const y = effectiveSize / 2 + Math.sin(angleRad) * radius;
            const isSelected = product.id === selectedId;

            return (
              <React.Fragment key={product.id}>
                {/* Radial spoke */}
                <span
                  aria-hidden="true"
                  style={{
                    left: '50%',
                    top: '50%',
                    width: radius - 26,
                    transform: `rotate(${angleDeg}deg)`,
                    transformOrigin: '0% 50%',
                  }}
                  className={`pointer-events-none absolute h-px transition-colors duration-200 ${
                    isSelected
                      ? 'bg-gradient-to-r from-transparent via-[var(--pulse)] to-[var(--pulse)]'
                      : 'bg-[var(--line)] opacity-60'
                  }`}
                />

                {/* Orbital node button counter-rotated to stay upright */}
                <motion.button
                  data-spoke="true"
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-label={`${product.index} ${product.name}`}
                  onClick={() => onSelect(product)}
                  animate={{ rotate: -activeRotation }}
                  transition={
                    dragRotation !== null || reduceMotion
                      ? { duration: 0 }
                      : { type: 'spring', stiffness: 160, damping: 24 }
                  }
                  style={{
                    left: x,
                    top: y,
                    marginLeft: -22,
                    marginTop: -22,
                  }}
                  className={`absolute flex h-11 w-11 items-center justify-center rounded-full font-mono text-xs font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
                    isSelected
                      ? 'border border-[var(--pulse)] bg-[var(--pulse)] text-[var(--pulse-ink)] shadow-[0_0_24px_rgba(46,242,208,0.45)] scale-110'
                      : 'liquid-glass liquid-glass-1 border border-[var(--line-strong)] text-[var(--text-hi)] hover:border-[var(--pulse)]/70'
                  }`}
                >
                  {product.index}
                </motion.button>
              </React.Fragment>
            );
          })}
        </motion.div>

        {/* Center Core Readout */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className={`liquid-glass liquid-glass-2 flex flex-col items-center justify-center rounded-full border border-[var(--line-strong)] text-center ${
              effectiveSize < 330 ? 'h-32 w-32 p-3' : 'h-40 w-40 p-4'
            }`}
          >
            <span className="font-mono text-[11px] tracking-[0.16em] text-[var(--pulse)]">
              NODE {activeProduct?.index} / 0{products.length}
            </span>
            <span className="mt-1.5 line-clamp-2 font-display text-sm font-semibold leading-snug text-[var(--text-hi)]">
              {activeProduct?.name}
            </span>
            <span className="mt-1 font-mono text-[10px] text-[var(--text-lo)]">
              {activeProduct?.category}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle step controls below dial for non-drag accessibility */}
      <div className="mt-7 flex items-center gap-3 text-xs text-[var(--text-lo)]">
        <button
          type="button"
          onClick={() => stepSelection(-1)}
          aria-label="Previous Roundabout node"
          className="inline-flex min-h-11 items-center rounded-lg border border-[var(--line-strong)] px-3.5 font-mono text-[11px] text-[var(--text-hi)] transition-colors duration-150 hover:border-[var(--pulse)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] active:scale-[0.97]"
        >
          ← Prev
        </button>
        <span className="font-mono text-[11px] tracking-wider">
          Drag or scroll dial
        </span>
        <button
          type="button"
          onClick={() => stepSelection(1)}
          aria-label="Next Roundabout node"
          className="inline-flex min-h-11 items-center rounded-lg border border-[var(--line-strong)] px-3.5 font-mono text-[11px] text-[var(--text-hi)] transition-colors duration-150 hover:border-[var(--pulse)]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] active:scale-[0.97]"
        >
          Next →
        </button>
      </div>
    </div>
  );
}
