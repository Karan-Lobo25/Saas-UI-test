import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LiquidGlass } from './LiquidGlass';

interface GlassModalProps {
  open: boolean;
  onClose: () => void;
  titleId: string;
  header: React.ReactNode;
  maxWidthClass?: string;
  children: React.ReactNode;
}

/**
 * Elevation depth-3 Liquid Glass modal container with blurred dimmed backdrop,
 * spring entry/exit transitions, Escape dismissal, and sticky refractive header.
 */
export function GlassModal({
  open,
  onClose,
  titleId,
  header,
  maxWidthClass = 'max-w-4xl',
  children,
}: GlassModalProps) {
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96, y: 12 }}
            transition={
              reduceMotion
                ? { duration: 0.1 }
                : { type: 'spring', stiffness: 220, damping: 26 }
            }
            onClick={(e) => e.stopPropagation()}
            className={`w-full ${maxWidthClass}`}
          >
            <LiquidGlass
              depth={3}
              spectrumBorder
              className="max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl"
            >
              <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-[var(--line)] bg-[var(--abyss)]/85 px-5 py-4 backdrop-blur-xl sm:px-7 sm:py-5">
                <div className="min-w-0 flex-1">{header}</div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line-strong)] text-[var(--text-lo)] transition-colors hover:border-[var(--pulse)]/60 hover:text-[var(--text-hi)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 sm:p-7">{children}</div>
            </LiquidGlass>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
