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
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#141414]/82 p-4 sm:p-6"
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial={reduceMotion ? false : { opacity: 0, scale: 0.98, y: 8 }}
            animate={
              reduceMotion
                ? { opacity: 1 }
                : { opacity: 1, scale: 1, y: 0, transition: { duration: 0.22, ease: [0.16, 1, 0.3, 1] } }
            }
            exit={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    scale: 0.98,
                    y: 6,
                    transition: { duration: 0.15, ease: [0.55, 0, 1, 0.45] },
                  }
            }
            onClick={(e) => e.stopPropagation()}
            className={`w-full focus:outline-none ${maxWidthClass}`}
          >
            <div className="max-h-[90vh] overflow-y-auto rounded-[4px] border border-[#EFECE6]/20 bg-[#141414] text-[#EFECE6]">
              <div className="sticky top-0 z-20 flex items-start justify-between gap-4 border-b border-[#EFECE6]/14 bg-[#141414] px-5 py-4 sm:px-7 sm:py-5">
                <div className="min-w-0 flex-1">{header}</div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#EFECE6]/20 text-[#EFECE6]/70 transition-colors duration-150 hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-5 sm:p-7">{children}</div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
