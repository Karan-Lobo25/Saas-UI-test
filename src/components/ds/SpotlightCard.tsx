import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface SpotlightCardProps {
  children: React.ReactNode;
  className?: string;
  featured?: boolean;
  tiltMaxDeg?: number;
}

/**
 * Liquid Glass Bento Card with cursor spotlight border highlight
 * and subtle 3D perspective tilt (max 6 deg, disabled when reduced motion is active).
 */
export function SpotlightCard({
  children,
  className = '',
  featured = false,
  tiltMaxDeg = 4.5,
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState({
    x: 0,
    y: 0,
    rx: 0,
    ry: 0,
    active: false,
  });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (reduceMotion) {
      setState({ x, y, rx: 0, ry: 0, active: true });
      return;
    }

    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;
    const ry = px * tiltMaxDeg * 2;
    const rx = -py * tiltMaxDeg * 2;
    setState({ x, y, rx, ry, active: true });
  };

  const handlePointerLeave = () => {
    setState((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  };

  return (
    <motion.div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      animate={
        reduceMotion
          ? undefined
          : {
              rotateX: state.rx,
              rotateY: state.ry,
            }
      }
      transition={{ type: 'spring', stiffness: 160, damping: 24 }}
      style={{
        transformPerspective: 1000,
        ['--mx' as string]: `${state.x}px`,
        ['--my' as string]: `${state.y}px`,
      }}
      className={`liquid-glass liquid-glass-2 group relative overflow-hidden rounded-2xl transition-colors duration-200 ${
        featured ? 'border-[var(--pulse)]/30' : 'border-[var(--line)] hover:border-[var(--line-strong)]'
      } ${className}`}
    >
      {/* Featured Signal Spectrum rim highlight */}
      {featured && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-35"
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

      {/* Cursor spotlight border + surface sheen */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: state.active ? 1 : 0,
          background:
            'radial-gradient(420px circle at var(--mx) var(--my), rgba(46, 242, 208, 0.12), rgba(76, 125, 255, 0.06) 45%, transparent 72%)',
        }}
      />

      <div className="relative z-10 flex h-full flex-col justify-between">{children}</div>
    </motion.div>
  );
}
