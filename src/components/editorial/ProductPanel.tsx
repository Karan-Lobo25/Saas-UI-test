import React, { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { PortalRoute, SHOWCASE_PANELS } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';

interface ProductPanelProps {
  onSelectProductById: (id: string) => void;
  onNavigate: (route: PortalRoute) => void;
}

export function ProductPanel({ onSelectProductById, onNavigate }: ProductPanelProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  useRevealOnce(sectionRef);

  return (
    <section
      ref={sectionRef}
      className="bg-[#EFECE6] py-16 text-[#141414] lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-4 border-b border-[#141414]/12 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
              003 / HARDWARE &amp; STUDIO PANELS
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Software suites &amp; edge appliances.
            </h2>
          </div>
          <p className="max-w-[42ch] text-[15px] leading-relaxed text-[#141414]/70">
            Hover any frame to resolve optical detail and open its module.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {SHOWCASE_PANELS.map((panel) => (
            <button
              key={panel.id}
              type="button"
              data-reveal
              data-cursor="VIEW"
              onClick={() => {
                if (panel.routeTarget) onNavigate(panel.routeTarget);
                else if (panel.productId) onSelectProductById(panel.productId);
              }}
              className="card-interactive group relative flex flex-col overflow-hidden rounded-[2px] border border-[#141414]/14 bg-[#141414] text-left hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
            >
              <div className="halftone-surface aspect-[16/10] w-full bg-[#141414]">
                <img
                  src={panel.image}
                  alt={panel.alt}
                  loading="lazy"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              </div>

              <div className="flex w-full items-center justify-between gap-4 border-t border-[#EFECE6]/12 bg-[#141414] px-5 py-4 text-[#EFECE6]">
                <div className="min-w-0">
                  <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
                    {panel.index} / {panel.name}
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                    {panel.year} · {panel.category}
                  </div>
                </div>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 text-[#EFECE6]/65 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#2EF2C0]"
                  aria-hidden="true"
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
