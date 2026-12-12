import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { PortalRoute } from '../data/catalog';
import { MagneticButton } from './ds/MagneticButton';
import { DrPulse360Mark } from './Logos';

interface HeaderProps {
  currentRoute: PortalRoute;
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeNavId, setActiveNavId] = useState<string>('solutions');
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 28);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (currentRoute === '/e-note') setActiveNavId('e-note');
    else if (currentRoute === '/design-system') setActiveNavId('design-system');
    else if (activeNavId === 'e-note' || activeNavId === 'design-system') {
      setActiveNavId('solutions');
    }
  }, [currentRoute, activeNavId]);

  const handleNavClick = (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    navId: string,
    route: PortalRoute,
    sectionId?: string,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    setActiveNavId(navId);
    onNavigate(route, sectionId);
  };

  const navItems: Array<{
    id: string;
    label: string;
    href: string;
    route: PortalRoute;
    sectionId?: string;
  }> = [
    { id: 'solutions', label: 'Solutions', href: '/#solutions', route: '/', sectionId: 'solutions' },
    { id: 'roundabout', label: 'Roundabout', href: '/#roundabout', route: '/', sectionId: 'roundabout' },
    { id: 'architecture', label: 'Architecture', href: '/#architecture', route: '/', sectionId: 'architecture' },
    { id: 'e-note', label: 'd-Kagaz E-Note', href: '/e-note', route: '/e-note' },
    { id: 'design-system', label: 'Design System', href: '/design-system', route: '/design-system' },
  ];

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 sm:px-6">
      <div
        className={`liquid-glass liquid-glass-1 mx-auto flex max-w-[1280px] items-center justify-between gap-4 rounded-2xl px-4 transition-all duration-300 sm:px-6 ${
          scrolled ? 'h-14 shadow-2xl' : 'h-16'
        }`}
      >
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleNavClick(e, 'solutions', '/')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-base font-bold tracking-tight text-[var(--text-hi)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--pulse)] sm:text-lg"
        >
          <DrPulse360Mark className="h-7 w-7 text-[var(--text-hi)]" />
          <span>DRPulse 360</span>
        </a>

        {/* Zone 2: Concise Single-Line Navigation Links with Motion Droplet Morph */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = activeNavId === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id, item.route, item.sectionId)}
                className={`relative shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
                  isActive
                    ? 'text-[var(--text-hi)]'
                    : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-droplet"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 180, damping: 24 }
                    }
                    className="liquid-glass-2 absolute inset-0 rounded-xl border border-[var(--pulse)]/35 bg-[var(--pulse)]/10"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex shrink-0 items-center gap-2.5">
          <div className="hidden sm:block">
            <MagneticButton
              variant="primary"
              size="sm"
              onClick={(e) => handleNavClick(e, 'contact', currentRoute, 'contact')}
            >
              Schedule Demo
            </MagneticButton>
          </div>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--line-strong)] text-[var(--text-hi)] transition-colors hover:border-[var(--pulse)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="liquid-glass liquid-glass-3 mx-auto mt-2 max-w-[1280px] rounded-2xl p-5 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.id, item.route, item.sectionId)}
                className={`flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
                  activeNavId === item.id
                    ? 'bg-[var(--pulse)]/12 text-[var(--pulse)]'
                    : 'text-[var(--text-hi)] hover:bg-white/5'
                }`}
              >
                {item.label}
              </a>
            ))}
            <div className="pt-2">
              <MagneticButton
                variant="primary"
                className="w-full"
                onClick={(e) => handleNavClick(e, 'contact', currentRoute, 'contact')}
              >
                Schedule Demo
              </MagneticButton>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
