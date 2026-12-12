import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PortalRoute } from '../data/catalog';
import { DrPulse360Mark } from './Logos';

interface HeaderProps {
  currentRoute: PortalRoute;
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    route: PortalRoute,
    sectionId?: string,
  ) => {
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07090D]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap font-display text-lg font-semibold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
        >
          <DrPulse360Mark className="h-7 w-7 text-white" />
          <span>DRPulse 360</span>
        </a>

        {/* Zone 2: 4 Concise Single-Line Navigation Links */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          <a
            href="/#solutions"
            onClick={(e) => handleLinkClick(e, '/', 'solutions')}
            className={`shrink-0 whitespace-nowrap border-b pb-0.5 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6] ${
              currentRoute === '/'
                ? 'border-[#3B82F6] text-white'
                : 'border-transparent text-slate-300 hover:border-white/40 hover:text-white'
            }`}
          >
            Solutions
          </a>
          <a
            href="/#architecture"
            onClick={(e) => handleLinkClick(e, '/', 'architecture')}
            className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 text-sm font-medium text-slate-300 transition-colors duration-150 hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
          >
            Architecture
          </a>
          <a
            href="/e-note"
            onClick={(e) => handleLinkClick(e, '/e-note')}
            className={`shrink-0 whitespace-nowrap border-b pb-0.5 text-sm font-medium tracking-[0.015em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6] ${
              currentRoute === '/e-note'
                ? 'border-[#3B82F6] text-white'
                : 'border-transparent text-slate-300 hover:border-white/40 hover:text-white'
            }`}
          >
            d-Kagaz E-Note
          </a>
          <a
            href="#contact"
            onClick={(e) => handleLinkClick(e, currentRoute, 'contact')}
            className="shrink-0 whitespace-nowrap border-b border-transparent pb-0.5 text-sm font-medium text-slate-300 transition-colors duration-150 hover:border-white/40 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B82F6]"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Drawer Toggle */}
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={(e) => handleLinkClick(e, currentRoute, 'contact')}
            className="hidden shrink-0 whitespace-nowrap rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] sm:inline-flex"
          >
            Schedule Demo
          </button>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-slate-200 transition-colors hover:bg-white/5 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-white/10 bg-[#0B0E14] px-6 py-4 md:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-3">
            <a
              href="/#solutions"
              onClick={(e) => handleLinkClick(e, '/', 'solutions')}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Solutions
            </a>
            <a
              href="/#architecture"
              onClick={(e) => handleLinkClick(e, '/', 'architecture')}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Architecture
            </a>
            <a
              href="/e-note"
              onClick={(e) => handleLinkClick(e, '/e-note')}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              d-Kagaz E-Note
            </a>
            <a
              href="#contact"
              onClick={(e) => handleLinkClick(e, currentRoute, 'contact')}
              className="py-2 text-sm font-medium text-slate-200 hover:text-white"
            >
              Contact
            </a>
            <button
              type="button"
              onClick={(e) => handleLinkClick(e, currentRoute, 'contact')}
              className="mt-1 w-full rounded-lg bg-[#2563EB] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#1D4ED8]"
            >
              Schedule Demo
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
