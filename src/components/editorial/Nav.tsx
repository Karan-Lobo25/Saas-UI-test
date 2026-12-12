import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, Menu, X } from 'lucide-react';
import { PortalRoute } from '../../data/catalog';
import { prefersReducedMotion } from '../../utils/motion';
import { DrPulse360Mark } from '../Logos';

interface NavProps {
  currentRoute: PortalRoute;
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
  onScrollToTop: () => void;
}

const SECTION_LINKS: Array<{
  id: string;
  label: string;
  route: PortalRoute;
  sectionId?: string;
}> = [
  { id: 'roundabout', label: 'Roundabout', route: '/', sectionId: 'stats' },
  { id: 'solutions', label: 'Solutions', route: '/', sectionId: 'solutions' },
  { id: 'architecture', label: 'Architecture', route: '/', sectionId: 'architecture' },
  { id: 'e-note', label: 'd-Kagaz E-Note', route: '/', sectionId: 'e-note' },
  { id: 'deployment', label: 'Deployment', route: '/', sectionId: 'pricing' },
];

const TICKER_ITEMS = [
  '50K+ HRS SUBTITLED',
  '99.999% SRT UPTIME',
  '20+ INPRINTING SERVERS',
  '24X7 EBOX AI PLAYOUT',
  '100+ ACTIVE SUBTITLERS',
  'D-KAGAZ <400G E-INK',
];

export function Nav({ currentRoute, onNavigate, onScrollToTop }: NavProps) {
  const [activeId, setActiveId] = useState<string>('roundabout');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [headerTopPx, setHeaderTopPx] = useState(36);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);

  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const drawerOpenRef = useRef(false);
  drawerOpenRef.current = mobileOpen;

  // Scroll progress bar (GPU scaleX), header slide offset below 28px ticker, hide/reveal direction, back-to-top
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

      // 28px top ticker sits in normal flow; header tracks cleanly below it at y=0 and glides to 12px once scrolled
      setHeaderTopPx(Math.max(12, 36 - y));

      // Show back-to-top strictly after scrolling past the hero (or 1 viewport on sub-routes)
      const heroEl = document.getElementById('hero');
      const pastHero = heroEl
        ? heroEl.getBoundingClientRect().bottom <= 64
        : y > window.innerHeight * 0.85;
      setShowBackToTop(pastHero);

      const delta = y - lastScrollYRef.current;
      if (drawerOpenRef.current || y < 84) {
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
  }, [currentRoute]);

  // Accurate IntersectionObserver scroll-spy with -45% 0px -45% 0px rootMargin
  useEffect(() => {
    if (currentRoute === '/e-note') {
      setActiveId('e-note');
      return;
    }
    if (currentRoute === '/design-system') {
      setActiveId('');
      return;
    }

    const sectionMap: Array<{ id: string; dom: string }> = [
      { id: 'roundabout', dom: 'hero' },
      { id: 'roundabout', dom: 'stats' },
      { id: 'solutions', dom: 'solutions' },
      { id: 'architecture', dom: 'architecture' },
      { id: 'solutions', dom: 'gallery' },
      { id: 'e-note', dom: 'e-note' },
      { id: 'deployment', dom: 'terminal' },
      { id: 'deployment', dom: 'pricing' },
      { id: 'deployment', dom: 'faq' },
      { id: 'deployment', dom: 'contact' },
    ];

    const targets: Array<{ id: string; el: HTMLElement }> = [];
    for (const item of sectionMap) {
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
      { rootMargin: '-45% 0px -45% 0px', threshold: 0 },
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

  return (
    <>
      {/* Top GPU-only scroll progress bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        style={{ transform: 'scaleX(0)' }}
        className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#2EF2C0]"
      />

      {/* Slim 28px static announcement ticker at the very top of the page (never overlaps nav) */}
      <div
        aria-label="Platform highlights"
        className="relative z-40 flex h-7 w-full items-center overflow-hidden border-b border-[#EFECE6]/12 bg-[#141414] text-[#EFECE6]"
      >
        <div className="animate-drp-ticker font-mono text-[11px] uppercase tracking-[0.08em] text-[#EFECE6]/78">
          {[0, 1].map((trackIdx) => (
            <div key={trackIdx} className="flex shrink-0 items-center" aria-hidden={trackIdx === 1}>
              {TICKER_ITEMS.map((item) => (
                <span key={`${trackIdx}-${item}`} className="mx-4 inline-flex items-center gap-2.5 whitespace-nowrap">
                  <span className="h-1 w-1 rounded-full bg-[#2EF2C0]" aria-hidden="true" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Single Unified Header System sharing one container width */}
      <header
        style={{
          transform: headerHidden
            ? 'translate3d(0, -140%, 0)'
            : `translate3d(0, ${headerTopPx}px, 0)`,
          transition: prefersReducedMotion()
            ? 'none'
            : 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onFocus={() => setHeaderHidden(false)}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 px-5 sm:px-8"
      >
        <div className="pointer-events-auto mx-auto flex h-12 max-w-[1440px] items-center justify-between gap-4 rounded-full border border-[#EFECE6]/16 bg-[#141414]/92 px-3.5 text-[#EFECE6] backdrop-blur-md">
          {/* Far Left: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => handleLink(e, 'roundabout', '/')}
            className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-2 py-1 text-[#EFECE6] transition-colors hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
          >
            <DrPulse360Mark className="h-4 w-4 shrink-0 text-[#EFECE6]" />
            <span className="font-mono text-xs font-medium uppercase tracking-[0.06em]">
              DRPULSE 360
            </span>
          </a>

          {/* Center: Single Pill Nav Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden min-w-0 items-center justify-center gap-1 lg:flex"
          >
            {SECTION_LINKS.map((item) => {
              const isActive = activeId === item.id;
              return (
                <a
                  key={item.id}
                  href={item.sectionId ? `/#${item.sectionId}` : item.route}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={(e) => handleLink(e, item.id, item.route, item.sectionId)}
                  className={`inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full px-3.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                    isActive
                      ? 'bg-[#EFECE6]/14 text-[#2EF2C0]'
                      : 'text-[#EFECE6]/76 hover:text-[#EFECE6]'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Far Right: Primary Action + Mobile Drawer Toggle */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={(e) => handleLink(e, 'deployment', currentRoute, 'contact')}
              className="btn-interactive hidden h-8 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-[#EFECE6] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] hover:bg-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] sm:inline-flex"
            >
              Schedule Demo
            </button>

            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EFECE6]/18 text-[#EFECE6] transition-colors hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] lg:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Compact Menu Drawer */}
        {mobileOpen && (
          <div className="animate-crossfade pointer-events-auto mx-auto mt-2 max-w-[1440px] rounded-[6px] border border-[#EFECE6]/16 bg-[#141414]/96 p-4 backdrop-blur-md lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#EFECE6]/12">
              {SECTION_LINKS.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.sectionId ? `/#${item.sectionId}` : item.route}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={(e) => handleLink(e, item.id, item.route, item.sectionId)}
                    className={`flex min-h-11 items-center justify-between font-mono text-xs uppercase tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0] ${
                      isActive ? 'text-[#2EF2C0]' : 'text-[#EFECE6]'
                    }`}
                  >
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
            <div className="mt-3 pt-2">
              <button
                type="button"
                onClick={(e) => handleLink(e, 'deployment', currentRoute, 'contact')}
                className="btn-interactive flex h-11 w-full items-center justify-center rounded-[4px] bg-[#EFECE6] font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#141414]"
              >
                Schedule Demo
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Single Small Back-to-Top Button (appears strictly after hero, 24px from bottom/right edge) */}
      {showBackToTop && (
        <button
          type="button"
          aria-label="Back to top"
          onClick={onScrollToTop}
          className="animate-crossfade btn-interactive fixed bottom-6 right-6 z-40 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EFECE6]/24 bg-[#141414]/92 text-[#EFECE6] backdrop-blur-md hover:border-[#2EF2C0] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </>
  );
}
