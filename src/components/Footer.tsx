import React from 'react';
import { PortalRoute } from '../data/catalog';
import { DigitalRoundaboutMark, DrPulse360Mark } from './Logos';

interface FooterProps {
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-white/10 bg-[#07090D] py-12">
      <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-8 px-6 md:flex-row md:items-center">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <DigitalRoundaboutMark className="h-6 w-6 text-slate-200" />
            <DrPulse360Mark className="h-6 w-6 text-slate-200" />
          </div>
          <div>
            <div className="font-display text-sm font-semibold text-white">
              DRPulse 360 · Digital Roundabout
            </div>
            <p className="text-xs text-slate-400">
              Broadcast automation, media localization, EBox edge intelligence, and d-Kagaz E-Note.
            </p>
          </div>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
          <a
            href="/#solutions"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'solutions');
            }}
            className="hover:text-white"
          >
            Software Solutions
          </a>
          <a
            href="/e-note"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/e-note');
            }}
            className="hover:text-white"
          >
            d-Kagaz E-Note
          </a>
          <a
            href="https://digital-roundabout.com/digital-media"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white"
          >
            Digital Media
          </a>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'contact');
            }}
            className="hover:text-white"
          >
            Request Demo
          </a>
        </nav>
      </div>
    </footer>
  );
}
