import { RefObject, useEffect, useRef, useState } from 'react';

export const MOTION = {
  EASE_OUT: [0.16, 1, 0.3, 1] as const,
  EASE_IN_OUT: [0.77, 0, 0.175, 1] as const,
  EASE_OUT_CSS: 'cubic-bezier(0.16, 1, 0.3, 1)',
  DUR_FAST_MS: 150,
  DUR_BASE_MS: 260,
  DUR_SLOW_MS: 680,
  DUR_FAST: 0.15,
  DUR_BASE: 0.26,
  DUR_SLOW: 0.68,
  STAGGER_MS: 40,
  STAGGER_CAP_MS: 300,
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

/**
 * Progressive-enhancement scroll reveal: elements remain visible if JS fails
 * or if already inside the viewport on mount. Animates once (680ms, translateY 16px,
 * cubic-bezier(0.16, 1, 0.3, 1)), cleaning up will-change on completion.
 */
export function useRevealOnce(
  containerRef: RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = [],
): boolean {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const targets = Array.from(root.querySelectorAll<HTMLElement>('[data-reveal]'));
    const items = targets.length > 0 ? targets : [root];

    const rect = root.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      setRevealed(true);
      return;
    }

    const pending = new Set<HTMLElement>(items);
    items.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translate3d(0, 16px, 0)';
    });

    const revealItems = (toShow: HTMLElement[]) => {
      toShow.forEach((el, idx) => {
        if (!pending.has(el)) return;
        pending.delete(el);
        const delay = Math.min(idx * MOTION.STAGGER_MS, MOTION.STAGGER_CAP_MS);
        el.style.willChange = 'transform, opacity';

        if (typeof el.animate === 'function') {
          const anim = el.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 16px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            {
              duration: MOTION.DUR_SLOW_MS,
              delay,
              easing: MOTION.EASE_OUT_CSS,
              fill: 'forwards',
            },
          );
          anim.onfinish = () => {
            el.style.opacity = '';
            el.style.transform = '';
            el.style.willChange = 'auto';
            anim.cancel();
          };
        } else {
          el.style.opacity = '';
          el.style.transform = '';
          el.style.willChange = 'auto';
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        const entering = entries
          .filter((e) => e.isIntersecting)
          .map((e) => e.target as HTMLElement);
        if (entering.length > 0) {
          setRevealed(true);
          if (targets.length > 0) {
            revealItems(entering);
            entering.forEach((el) => io.unobserve(el));
          } else {
            revealItems(items);
            io.disconnect();
          }
        }
      },
      { threshold: 0.14 },
    );

    if (targets.length > 0) {
      items.forEach((el) => io.observe(el));
    } else {
      io.observe(root);
    }

    return () => {
      io.disconnect();
      pending.forEach((el) => {
        el.style.opacity = '';
        el.style.transform = '';
        el.style.willChange = 'auto';
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return revealed;
}

/**
 * Counts up a numeric value once when `active` becomes true, using requestAnimationFrame.
 */
export function useCountUp(target: number, decimals: number, active: boolean): string {
  const [display, setDisplay] = useState<string>(() => target.toFixed(decimals));
  const ranRef = useRef(false);

  useEffect(() => {
    if (!active || ranRef.current) return;
    ranRef.current = true;

    if (prefersReducedMotion()) {
      setDisplay(target.toFixed(decimals));
      return;
    }

    let rafId = 0;
    const duration = MOTION.DUR_SLOW_MS;
    const start = performance.now();

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay((target * eased).toFixed(decimals));
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(target.toFixed(decimals));
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [active, decimals, target]);

  return display;
}
