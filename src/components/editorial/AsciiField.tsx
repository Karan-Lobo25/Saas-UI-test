import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../utils/motion';

interface AsciiFieldProps {
  className?: string;
}

const GLYPHS = ['.', ':', '+', '*', '0', '1', '-', '·'];

export function AsciiField({ className = '' }: AsciiFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let isVisible = true;
    const mouse = { x: -9999, y: -9999 };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    io.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let rafId = 0;
    let frameTick = 0;

    // Subtle max 10% decorative vertical parallax
    let scrollOffset = 0;
    const onScroll = () => {
      if (!isVisible) return;
      const rect = canvas.getBoundingClientRect();
      const viewportCenter = window.innerHeight * 0.5;
      const progress = (viewportCenter - (rect.top + rect.height * 0.5)) / window.innerHeight;
      scrollOffset = Math.max(-18, Math.min(18, progress * 16));
      canvas.style.transform = `translate3d(0, ${scrollOffset.toFixed(1)}px, 0)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const render = () => {
      if (isVisible && !document.hidden && width > 0 && height > 0) {
        frameTick += 0.025;
        ctx.clearRect(0, 0, width, height);
        ctx.font = '11px "JetBrains Mono", monospace';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';

        const cell = window.innerWidth < 768 ? 38 : 30;
        const cols = Math.ceil(width / cell);
        const rows = Math.ceil(height / cell);

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = c * cell + cell * 0.5;
            const y = r * cell + cell * 0.5;
            const dx = x - mouse.x;
            const dy = y - mouse.y;
            const dist = Math.hypot(dx, dy);
            const near = dist < 130 ? 1 - dist / 130 : 0;

            const wave = Math.sin(c * 0.35 + frameTick) * Math.cos(r * 0.35 - frameTick * 0.8);
            const glyphIdx = Math.abs(Math.floor((c * 3 + r * 5 + wave * 3 + near * 4) % GLYPHS.length));

            if (near > 0.28) {
              ctx.fillStyle = `rgba(46, 242, 192, ${(0.08 + near * 0.14).toFixed(3)})`;
            } else {
              ctx.fillStyle = `rgba(239, 236, 230, ${(0.045 + Math.max(0, wave) * 0.025).toFixed(3)})`;
            }
            ctx.fillText(GLYPHS[glyphIdx], x, y);
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
