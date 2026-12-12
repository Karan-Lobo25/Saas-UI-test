import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Desktop-only subtle custom cursor: inner aqua dot + lagging orbital ring
 * that expands into a Liquid Glass inspection lens over [data-cursor-lens="true"] regions.
 * Automatically disabled on touch devices and when prefers-reduced-motion is active.
 */
export function CustomCursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lensLabel, setLensLabel] = useState<string | null>(null);
  const [pos, setPos] = useState({ x: -100, y: -100 });
  const [ringPos, setRingPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    if (reduceMotion || typeof window === 'undefined') {
      setEnabled(false);
      return;
    }
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;

    setEnabled(true);
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const handleMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setPos({ x: targetX, y: targetY });
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const lensEl = target?.closest('[data-cursor-lens="true"]') as HTMLElement | null;
      if (lensEl) {
        setLensLabel(lensEl.dataset.cursorLabel || 'Inspect');
      } else {
        setLensLabel(null);
      }
    };

    const handleLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.18;
      currentY += (targetY - currentY) * 0.18;
      setRingPos({ x: currentX, y: currentY });
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
    };
  }, [reduceMotion]);

  if (!enabled || !visible) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Precision inner signal dot */}
      <div
        style={{
          transform: `translate3d(${pos.x - 3}px, ${pos.y - 3}px, 0)`,
        }}
        className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-[var(--pulse)] shadow-[0_0_8px_rgba(46,242,208,0.85)]"
      />

      {/* Lagging orbital ring / glass inspection lens */}
      <div
        style={{
          transform: `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`,
          width: lensLabel ? 72 : 28,
          height: lensLabel ? 72 : 28,
        }}
        className={`absolute left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-200 ${
          lensLabel
            ? 'border-[var(--pulse)]/70 bg-[var(--pulse)]/12 backdrop-blur-xs'
            : 'border-[var(--cobalt)]/50 bg-transparent'
        }`}
      >
        {lensLabel && (
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[var(--pulse)]">
            {lensLabel}
          </span>
        )}
      </div>
    </div>
  );
}
