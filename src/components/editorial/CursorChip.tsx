import React, { useEffect, useState } from 'react';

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
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let rafId = 0;
    let targetX = -100;
    let targetY = -100;
    let curX = -100;
    let curY = -100;
    let currentLabel = '';
    let isVisible = false;

    const onMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      isVisible = true;
      const targetEl = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cursor]');
      const nextLabel = targetEl?.dataset.cursor || '';
      if (nextLabel !== currentLabel) {
        currentLabel = nextLabel;
        setLabel(nextLabel);
      }
    };

    const onLeave = () => {
      isVisible = false;
      setPos((prev) => ({ ...prev, visible: false }));
    };

    const tick = () => {
      curX += (targetX - curX) * 0.28;
      curY += (targetY - curY) * 0.28;
      if (isVisible) {
        setPos({ x: curX, y: curY, visible: true });
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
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
        <div className="flex items-center gap-1.5 rounded-[4px] border border-[#EFECE6]/25 bg-[#141414] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#EFECE6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
          <span>{label}</span>
        </div>
      ) : (
        <div className="h-2 w-2 rounded-full border border-[#141414]/60 bg-[#2EF2C0]" />
      )}
    </div>
  );
}
