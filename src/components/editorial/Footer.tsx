import React from 'react';
import { PortalRoute } from '../../data/catalog';
import { DigitalRoundaboutMark } from '../Logos';

interface FooterProps {
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-[#EFECE6]/12 bg-[#141414] text-[#EFECE6]">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-6 px-5 pb-20 pt-8 sm:flex-row sm:items-center sm:px-8 sm:pb-8 sm:pr-56">
        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/85">
          <DigitalRoundaboutMark className="h-4 w-4 text-[#EFECE6]" />
          <span>DRPULSE 360 · DIGITAL ROUNDABOUT</span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/65"
        >
          <a
            href="/#solutions"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'solutions');
            }}
            className="link-editorial py-1 hover:text-[#EFECE6]"
          >
            Solutions
          </a>
          <a
            href="/e-note"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/e-note');
            }}
            className="link-editorial py-1 hover:text-[#EFECE6]"
          >
            d-Kagaz E-Note
          </a>
          <a
            href="/design-system"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/design-system');
            }}
            className="link-editorial py-1 hover:text-[#EFECE6]"
          >
            Design System
          </a>
          <a
            href="https://digital-roundabout.com/digital-media"
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial py-1 hover:text-[#EFECE6]"
          >
            Digital Media
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'contact');
            }}
            className="link-editorial py-1 text-[#EFECE6]"
          >
            Request Demo
          </a>
        </nav>
      </div>
    </footer>
  );
}
