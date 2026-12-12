import React, { useEffect, useState } from 'react';
import { isTouchDevice, prefersReducedMotion } from '../../utils/motion';

const ALLOWED_LABELS = new Set(['DRAG', 'VIEW', 'HOLD']);

export function CursorChip() {
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string>('');
  const [pos, setPos] = useState<{ x: number; y: number; visible: boolean }>({
    x: -100,
    y: -100,
    visible: false,
  });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || isTouchDevice() || prefersReducedMotion()) return;

    setEnabled(true);

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let currentLabel = '';
    let isVisible = false;

    const tick = () => {
      rafId = 0;
      if (!isVisible) return;

      const dx = targetX - curX;
      const dy = targetY - curY;
      curX += dx * 0.36;
      curY += dy * 0.36;
      setPos({ x: curX, y: curY, visible: true });

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafId = requestAnimationFrame(tick);
      } else {
        curX = targetX;
        curY = targetY;
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        isVisible = false;
        setEnabled(false);
        return;
      }
      targetX = e.clientX;
      targetY = e.clientY;
      if (!isVisible) {
        curX = targetX;
        curY = targetY;
        isVisible = true;
      }
      const targetEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const raw = (targetEl?.dataset.cursor || '').toUpperCase();
      const nextLabel = ALLOWED_LABELS.has(raw) ? raw : '';
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setLabel(nextLabel);
      }
      scheduleTick();
    };

    const onLeave = () => {
      isVisible = false;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      setPos((prev) => ({ ...prev, visible: false }));
    };

    const onTouchStart = () => {
      isVisible = false;
      setEnabled(false);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  if (!enabled || !pos.visible) return null;

  return (
    <div
      aria-hidden="true"
      style={{
        transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
      }}
      className="pointer-events-none fixed left-0 top-0 z-[90] -translate-x-1/2 -translate-y-1/2"
    >
      {label ? (
        <div className="flex items-center gap-1.5 rounded-full border border-[#EFECE6]/25 bg-[#141414]/94 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
          <span>{label}</span>
        </div>
      ) : (
        <div className="h-2 w-2 rounded-full bg-[#2EF2C0] opacity-85" />
      )}
    </div>
  );
}
