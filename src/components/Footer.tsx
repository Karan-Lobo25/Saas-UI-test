import React from 'react';
import { PortalRoute } from '../data/catalog';
import { DigitalRoundaboutMark, DrPulse360Mark } from './Logos';

interface FooterProps {
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[var(--line)] bg-[var(--abyss)] py-12">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <DigitalRoundaboutMark className="h-6 w-6 text-[var(--text-hi)]" />
            <DrPulse360Mark className="h-6 w-6 text-[var(--text-hi)]" />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-[var(--text-hi)]">
              DRPulse 360 · Digital Roundabout
            </div>
            <p className="text-xs text-[var(--text-lo)]">
              Broadcast automation, media localisation, EBox edge intelligence, and d-Kagaz E-Note.
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-6 text-xs text-[var(--text-lo)]"
        >
          <a
            href="/#solutions"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'solutions');
            }}
            className="transition-colors hover:text-[var(--pulse)]"
          >
            Software Solutions
          </a>
          <a
            href="/e-note"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/e-note');
            }}
            className="transition-colors hover:text-[var(--pulse)]"
          >
            d-Kagaz E-Note
          </a>
          <a
            href="/design-system"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/design-system');
            }}
            className="transition-colors hover:text-[var(--pulse)]"
          >
            Design System
          </a>
          <a
            href="https://digital-roundabout.com/digital-media"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--pulse)]"
          >
            Digital Media
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'contact');
            }}
            className="transition-colors hover:text-[var(--pulse)]"
          >
            Request Demo
          </a>
        </nav>
      </div>
    </footer>
  );
}
