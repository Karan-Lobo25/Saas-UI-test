import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Menu, Minus, Plus, X } from 'lucide-react';
import { PortalRoute } from '../../data/catalog';
import { prefersReducedMotion } from '../../utils/motion';
import { DrPulse360Mark } from '../Logos';

interface NavProps {
  currentRoute: PortalRoute;
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
  onOpenQuickIndex: () => void;
  onScrollToTop: () => void;
}

const SECTION_LINKS: Array<{
  id: string;
  label: string;
  route: PortalRoute;
  sectionId?: string;
  previewCode: string;
}> = [
  { id: 'roundabout', label: 'Roundabout', route: '/', sectionId: 'stats', previewCode: 'CORE TELEMETRY' },
  { id: 'solutions', label: 'Solutions', route: '/', sectionId: 'solutions', previewCode: '001–008 MODULES' },
  { id: 'architecture', label: 'Architecture', route: '/', sectionId: 'architecture', previewCode: '05 STAGES · SRT' },
  { id: 'e-note', label: 'd-Kagaz E-Note', route: '/e-note', previewCode: '10.3" MOBIUS' },
  { id: 'design-system', label: 'Design System', route: '/design-system', previewCode: 'TOKENS · SPEC' },
];

const TICKER_ITEMS = [
  '50K+ HRS SUBTITLED',
  '99.999% SRT UPTIME',
  '20+ INPRINTING SERVERS',
  '24X7 EBOX AI PLAYOUT',
  '100+ ACTIVE SUBTITLERS',
  'D-KAGAZ <400G E-INK',
];

export function Nav({ currentRoute, onNavigate, onOpenQuickIndex, onScrollToTop }: NavProps) {
  const [activeId, setActiveId] = useState<string>('roundabout');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [learnOpen, setLearnOpen] = useState(false);
  const [scrolledPast10, setScrolledPast10] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const drawerOpenRef = useRef(false);
  drawerOpenRef.current = mobileOpen || learnOpen;

  // Scroll progress bar (GPU scaleX), header hide/show direction, scrolled blur state, back-to-top
  useEffect(() => {
    let rafId = 0;

    const updateScrollState = () => {
      rafId = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, y / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      setScrolledPast10(y > 10);
      setShowBackToTop(y > window.innerHeight);

      const delta = y - lastScrollYRef.current;
      if (drawerOpenRef.current || y < 80) {
        setHeaderHidden(false);
      } else if (delta > 6) {
        setHeaderHidden(true);
      } else if (delta < -6) {
        setHeaderHidden(false);
      }
      lastScrollYRef.current = y;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateScrollState);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  // Route & IntersectionObserver scroll-spy
  useEffect(() => {
    if (currentRoute === '/e-note') {
      setActiveId('e-note');
      return;
    }
    if (currentRoute === '/design-system') {
      setActiveId('design-system');
      return;
    }

    const targets: Array<{ id: string; el: HTMLElement }> = [];
    const lookupIds = [
      { id: 'roundabout', dom: 'hero' },
      { id: 'roundabout', dom: 'stats' },
      { id: 'solutions', dom: 'solutions' },
      { id: 'architecture', dom: 'architecture' },
      { id: 'e-note', dom: 'e-note' },
    ];
    for (const item of lookupIds) {
      const el = document.getElementById(item.dom);
      if (el) targets.push({ id: item.id, el });
    }

    if (targets.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const match = targets.find((t) => t.el === entry.target);
            if (match) setActiveId(match.id);
          }
        }
      },
      { rootMargin: '-30% 0px -52% 0px', threshold: 0.01 },
    );

    targets.forEach((t) => io.observe(t.el));
    return () => io.disconnect();
  }, [currentRoute]);

  const handleLink = (
    e: React.MouseEvent,
    id: string,
    targetRoute: PortalRoute,
    sectionId?: string,
  ) => {
    e.preventDefault();
    setMobileOpen(false);
    setActiveId(id);
    onNavigate(targetRoute, sectionId);
  };

  const activeMeta = SECTION_LINKS.find((s) => s.id === activeId) ?? SECTION_LINKS[0];

  const surfaceChrome = scrolledPast10
    ? 'border-[#EFECE6]/16 bg-[#141414]/90 backdrop-blur-md'
    : 'border-transparent bg-[#141414]/88';

  return (
    <>
      {/* Top GPU-only scroll progress bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#2EF2C0]"
      />

      <header
        style={{
          transform: headerHidden ? 'translate3d(0, -120%, 0)' : 'translate3d(0, 0, 0)',
          transition: prefersReducedMotion()
            ? 'none'
            : 'transform 200ms cubic-bezier(0.23, 1, 0.32, 1)',
        }}
        onFocus={() => setHeaderHidden(false)}
        className="pointer-events-none fixed inset-x-0 top-3 z-50 px-4 sm:px-6"
      >
        <div className="pointer-events-auto mx-auto flex max-w-[1440px] items-center justify-between gap-3">
          {/* Top-left compact wordmark chip */}
          <a
            href="/"
            onClick={(e) => handleLink(e, 'roundabout', '/')}
            className={`btn-interactive flex h-10 shrink-0 items-center gap-2 rounded-[4px] border px-3 text-[#EFECE6] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${surfaceChrome}`}
          >
            <DrPulse360Mark className="h-4 w-4 text-[#EFECE6]" />
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em]">
              DRPULSE 360
            </span>
          </a>

          {/* Center Floating Nav + Attached 1-Line Mono Announcement Ticker */}
          <div className="hidden min-w-0 flex-col items-center lg:flex">
            <nav
              aria-label="Primary navigation"
              className={`flex items-center gap-1 rounded-[6px] border px-2 py-1 transition-colors ${surfaceChrome}`}
            >
              {SECTION_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.sectionId ? `/#${item.sectionId}` : item.route}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => handleLink(e, item.id, item.route, item.sectionId)}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[4px] px-3 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                      isActive
                        ? 'bg-[#EFECE6]/12 text-[#EFECE6]'
                        : 'text-[#EFECE6]/65 hover:text-[#EFECE6]'
                    }`}
                  >
                    {isActive && (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]"
                        aria-hidden="true"
                      />
                    )}
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>

            {/* Attached 1-Line Mono Announcement Ticker */}
            <div
              className={`mt-1 w-full max-w-[460px] overflow-hidden rounded-[4px] border py-1 transition-colors ${surfaceChrome}`}
            >
              <div className="animate-drp-ticker font-mono text-[10px] uppercase tracking-[0.08em] text-[#EFECE6]/65">
                {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
                  <span key={`${item}-${i}`} className="mx-3 inline-flex items-center gap-3">
                    <span className="h-1 w-1 rounded-full bg-[#2EF2C0]" aria-hidden="true" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Top-right Live Section Thumbnail Chip + Schedule Demo + Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2">
            <div
              className={`hidden items-center gap-2 rounded-[4px] border px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/75 xl:inline-flex ${surfaceChrome}`}
            >
              <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
              <span>{activeMeta.previewCode}</span>
            </div>

            <div className="hidden sm:block">
              <button
                type="button"
                data-cursor="CLICK"
                onClick={(e) => handleLink(e, 'solutions', currentRoute, 'contact')}
                className={`btn-interactive inline-flex h-10 shrink-0 items-center justify-center rounded-[4px] border px-3.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${surfaceChrome}`}
              >
                SCHEDULE DEMO
              </button>
            </div>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className={`btn-interactive inline-flex h-11 w-11 items-center justify-center rounded-[4px] border text-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] lg:hidden ${surfaceChrome}`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Compact Menu Drawer */}
        {mobileOpen && (
          <div className="animate-crossfade pointer-events-auto mx-auto mt-2 max-w-[1440px] rounded-[6px] border border-[#EFECE6]/15 bg-[#141414] p-4 lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#EFECE6]/10">
              {SECTION_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.sectionId ? `/#${item.sectionId}` : item.route}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => handleLink(e, item.id, item.route, item.sectionId)}
                    className="flex min-h-11 items-center justify-between font-mono text-xs uppercase tracking-[0.06em] text-[#EFECE6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                  >
                    <span className="inline-flex items-center gap-2">
                      {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />}
                      <span>{item.label}</span>
                    </span>
                    <span className="text-[10px] text-[#EFECE6]/50">{item.previewCode}</span>
                  </a>
                );
              })}
            </nav>
            <div className="mt-3 pt-2">
              <button
                type="button"
                onClick={(e) => handleLink(e, 'solutions', currentRoute, 'contact')}
                className="btn-interactive flex h-10 w-full items-center justify-center rounded-[4px] bg-[#EFECE6] font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414]"
              >
                SCHEDULE DEMO
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Bottom-Right Fixed Back-to-Top + LEARN MORE Toggle */}
      <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
        {learnOpen && (
          <div className="animate-crossfade w-64 rounded-[4px] border border-[#EFECE6]/20 bg-[#141414] p-4 text-[#EFECE6]">
            <div className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#2EF2C0]">
              DRPULSE 360 INDEX
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#EFECE6]/75">
              Eight broadcast &amp; AI modules plus the d-Kagaz 10.3&quot; Mobius E-Note.
            </p>
            <div className="mt-3 flex flex-col gap-1.5 border-t border-[#EFECE6]/12 pt-3">
              <button
                type="button"
                onClick={() => {
                  setLearnOpen(false);
                  onOpenQuickIndex();
                }}
                className="btn-interactive flex min-h-9 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>Open Command Index</span>
                <span>⌘K</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLearnOpen(false);
                  onNavigate('/design-system');
                }}
                className="btn-interactive flex min-h-9 items-center justify-between rounded-[4px] border border-[#EFECE6]/18 px-2.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <span>Token Spec</span>
                <span>→</span>
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          {showBackToTop && (
            <button
              type="button"
              aria-label="Back to top"
              onClick={onScrollToTop}
              className="animate-crossfade btn-interactive inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#EFECE6]/20 bg-[#141414] text-[#EFECE6] hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            aria-expanded={learnOpen}
            onClick={() => setLearnOpen((prev) => !prev)}
            className="btn-interactive inline-flex h-9 items-center gap-2 rounded-[4px] border border-[#EFECE6]/20 bg-[#141414] px-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
          >
            <span>LEARN MORE</span>
            {learnOpen ? (
              <Minus className="h-3 w-3 text-[#2EF2C0]" aria-hidden="true" />
            ) : (
              <Plus className="h-3 w-3 text-[#2EF2C0]" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </>
  );
}
