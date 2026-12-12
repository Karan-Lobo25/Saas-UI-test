import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LiquidGlass } from './LiquidGlass';
import { getFocusableElements, trapModalKeyDown } from './focusTrap';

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
 * focus trap & trigger focus restoration, Escape dismissal, and calibrated enter/exit curves.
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
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => {
      if (!dialogRef.current) return;
      const focusables = getFocusableElements(dialogRef.current);
      if (focusables[0]) {
        focusables[0].focus();
      } else {
        dialogRef.current.focus();
      }
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      trapModalKeyDown(e, dialogRef.current);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.22, ease: [0.23, 1, 0.32, 1] } }}
          exit={
            reduceMotion
              ? undefined
              : { opacity: 0, transition: { duration: 0.16, ease: [0.55, 0, 1, 0.45] } }
          }
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, y: 10 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: [0.23, 1, 0.32, 1] } }
            }
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.96,
                    y: 8,
                    transition: { duration: 0.17, ease: [0.55, 0, 1, 0.45] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className={`w-full focus:outline-none ${maxWidthClass}`}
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
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line-strong)] text-[var(--text-lo)] transition-colors duration-150 hover:border-[var(--pulse)]/60 hover:text-[var(--text-hi)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)]"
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
