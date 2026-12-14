import React, { useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PortalRoute, SHOWCASE_PANELS } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';
import { ParticleImage } from '../particles/ParticleImage';

type ShowcasePanel = (typeof SHOWCASE_PANELS)[number];

interface ProductPanelProps {
  onSelectProductById: (id: string) => void;
  onNavigate: (route: PortalRoute) => void;
}

function ShowcaseCard({
  panel,
  onSelect,
}: {
  panel: ShowcasePanel;
  onSelect: () => void;
}) {
  const [captionVisible, setCaptionVisible] = useState(false);

  return (
    <button
      type="button"
      data-reveal
      data-cursor="VIEW"
      onClick={onSelect}
      className="card-interactive group relative flex flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-light-strong)] bg-[var(--ink)] text-left hover:border-[var(--ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-light)]"
    >
      <ParticleImage
        src={panel.image}
        alt={panel.alt}
        onSettledChange={setCaptionVisible}
        className="aspect-[4/3] w-full"
      />

      <div
        className={`flex w-full items-center justify-between gap-[var(--space-16)] border-t border-[var(--line-dark)] bg-[var(--ink)] px-[var(--space-24)] py-[var(--space-16)] text-[var(--text-on-dark)] transition-all duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
          captionVisible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
        }`}
      >
        <div className="min-w-0">
          <div className="type-mono truncate text-[var(--text-on-dark)]">
            {panel.index} / {panel.name}
          </div>
          <div className="type-mono mt-[var(--space-4)] truncate text-[var(--text-on-dark-muted)]">
            {panel.year} · {panel.category}
          </div>
        </div>
        <ArrowUpRight
          className="h-4 w-4 shrink-0 text-[var(--text-on-dark-muted)] transition-transform duration-[var(--dur-micro)] ease-[var(--ease-out)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]"
          aria-hidden="true"
        />
      </div>
    </button>
  );
}

export function ProductPanel({ onSelectProductById, onNavigate }: ProductPanelProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealOnce(sectionRef);

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="section-shell section-light section-rhythm z-[var(--z-base)]"
    >
      <div className="container-grid">
        <div
          data-reveal
          className="flex flex-col justify-between gap-[var(--space-24)] border-b border-[var(--line-light)] pb-[var(--space-32)] lg:flex-row lg:items-end"
        >
          <div>
            <p className="type-mono text-[var(--text-on-light-muted)]">
              <span className="font-medium text-[var(--text-on-light)]">004</span> / STUDIO &amp; HARDWARE
            </p>
            <ParticleHeadline
              text="Software suites & edge appliances."
              color="#141414"
              className="type-h2 mt-[var(--space-16)] text-[var(--text-on-light)]"
            />
          </div>
          <p className="type-body text-[var(--text-on-light-muted)]">
            Hover any frame to resolve full colour detail and open its technical specification.
          </p>
        </div>

        <div className="mt-[var(--space-32)] grid grid-cols-1 gap-[var(--space-24)] md:grid-cols-2">
          {SHOWCASE_PANELS.map((panel) => (
            <ShowcaseCard
              key={panel.id}
              panel={panel}
              onSelect={() => {
                if (panel.routeTarget) onNavigate(panel.routeTarget);
                else if (panel.productId) onSelectProductById(panel.productId);
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
