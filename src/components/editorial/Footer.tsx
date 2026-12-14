import React from 'react';
import { PortalRoute } from '../../data/catalog';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { DigitalRoundaboutMark } from '../Logos';

interface FooterProps {
  onNavigate: (route: PortalRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { userReduceEffects, toggleReduceEffects } = useParticleDirector();

  return (
    <footer className="section-shell section-dark z-[var(--z-base)] border-t border-[var(--line-dark)]">
      <div className="container-grid flex flex-col items-start justify-between gap-[var(--space-24)] pb-[var(--space-96)] pt-[var(--space-32)] sm:flex-row sm:items-center sm:pb-[var(--space-48)] sm:pr-[var(--space-96)]">
        <div className="type-mono flex items-center gap-[var(--space-12)] text-[var(--text-on-dark)]">
          <DigitalRoundaboutMark className="h-4 w-4 shrink-0 text-[var(--text-on-dark)]" />
          <span>DRPULSE 360 · DIGITAL ROUNDABOUT</span>
        </div>

        <nav
          aria-label="Footer navigation"
          className="type-mono flex flex-wrap items-center gap-x-[var(--space-24)] gap-y-[var(--space-8)] text-[var(--text-on-dark-muted)]"
        >
          <a
            href="/#solutions"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'solutions');
            }}
            className="link-editorial inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Solutions
          </a>
          <a
            href="/#architecture"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'architecture');
            }}
            className="link-editorial inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Architecture
          </a>
          <a
            href="/e-note"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/e-note');
            }}
            className="link-editorial inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            d-Kagaz Studio
          </a>
          <a
            href="/design-system"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/design-system');
            }}
            className="link-editorial inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Design System
          </a>
          <a
            href="https://digital-roundabout.com/digital-media"
            target="_blank"
            rel="noopener noreferrer"
            className="link-editorial inline-flex min-h-11 items-center hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Digital Media
          </a>
          <a
            href="/#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/', 'contact');
            }}
            className="link-editorial inline-flex min-h-11 items-center text-[var(--text-on-dark)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
          >
            Schedule Demo
          </a>
          <button
            type="button"
            aria-pressed={userReduceEffects}
            onClick={toggleReduceEffects}
            className="type-mono inline-flex min-h-11 items-center rounded-[var(--radius-btn)] border border-[var(--line-dark-strong)] px-[var(--space-12)] text-[var(--text-on-dark-muted)] transition-colors duration-[var(--dur-micro)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
          >
            Reduce effects: {userReduceEffects ? 'ON' : 'OFF'}
          </button>
        </nav>
      </div>
    </footer>
  );
}
