import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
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
 * Monochrome flat instrument modal container with 1px hairline framing,
 * focus trap & trigger focus restoration, Escape dismissal, and zero drop shadows.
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
          animate={{ opacity: 1, transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] } }}
          exit={
            reduceMotion
              ? undefined
              : { opacity: 0, transition: { duration: 0.15, ease: [0.55, 0, 1, 0.45] } }
          }
          onClick={onClose}
          className="fixed inset-0 z-[var(--z-overlay)] flex items-center justify-center bg-[var(--ink-scrim)] p-[var(--space-16)] sm:p-[var(--space-24)]"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.24, ease: [0.16, 1, 0.3, 1] } }
            }
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.98,
                    y: 6,
                    transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className={`w-full focus:outline-none ${maxWidthClass}`}
          >
            <div className="max-h-[90vh] overflow-y-auto rounded-[var(--radius-card)] border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark)]">
              <div className="sticky top-0 z-[var(--z-sticky)] flex items-start justify-between gap-[var(--space-16)] border-b border-[var(--line-dark)] bg-[var(--ink)] px-[var(--space-24)] py-[var(--space-16)] sm:px-[var(--space-32)] sm:py-[var(--space-24)]">
                <div className="min-w-0 flex-1">{header}</div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="btn-secondary-dark !w-11 !px-0 sm:!w-10"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-[var(--space-24)] sm:p-[var(--space-32)]">{children}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
