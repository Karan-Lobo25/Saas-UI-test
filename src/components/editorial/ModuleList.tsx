import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Search, X } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MonoFilterTab,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  filterByMonoTab,
} from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';
import { ProductSimulator } from '../InteractiveSimulators';
import { ModuleCoreCanvas } from '../particles/ModuleCoreCanvas';
import { ParticleHeadline } from '../particles/ParticleHeadline';

gsap.registerPlugin(ScrollTrigger);

interface ModuleListProps {
  onSelectProduct: (product: SoftwareProduct) => void;
}

const FILTER_TABS: MonoFilterTab[] = ['ALL', 'AI', 'MEDIA', 'DIGITAL'];

export function ModuleList({ onSelectProduct }: ModuleListProps) {
  const [activeTab, setActiveTab] = useState<MonoFilterTab>('ALL');
  const [query, setQuery] = useState('');
  const [previewProduct, setPreviewProduct] = useState<SoftwareProduct>(SOFTWARE_PRODUCTS[0]);
  const listRef = useRef<HTMLDivElement | null>(null);

  const filtered = filterByMonoTab(SOFTWARE_PRODUCTS, activeTab, query);

  useEffect(() => {
    if (filtered.length > 0 && !filtered.some((p) => p.id === previewProduct.id)) {
      setPreviewProduct(filtered[0]);
    }
  }, [filtered, previewProduct.id]);

  // Animate once when visible (40ms stagger, 300ms cap)
  useRevealOnce(listRef, [activeTab, query]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [activeTab, query, filtered.length]);

  return (
    <section
      id="solutions"
      className="section-shell section-light section-rhythm z-[var(--z-base)]"
    >
      <div className="container-grid">
        <div className="grid grid-cols-1 items-start gap-[var(--space-48)] lg:grid-cols-12 lg:gap-[var(--space-64)]">
          {/* Left Sticky Column: Headline + Filter Toggles + Inline Simulation Preview */}
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <p className="type-mono text-[var(--text-on-light-muted)]">
              <span className="font-medium text-[var(--text-on-light)]">002</span> / SOFTWARE SUITE &amp; WORKFLOWS
            </p>
            <ParticleHeadline
              text={'Eight modules.\nOne core.'}
              color="#141414"
              className="type-h2 mt-[var(--space-16)] text-[var(--text-on-light)]"
            />
            <p className="type-body mt-[var(--space-16)] text-[var(--text-on-light-muted)]">
              Hover or focus any module to inspect its workflow simulator inline, or open full
              tenant controls.
            </p>

            {/* Minimal Mono Text Toggle Filter Row */}
            <div className="mt-[var(--space-24)] border-t border-[var(--line-light)] pt-[var(--space-16)]">
              <div
                role="tablist"
                aria-label="Filter DRPulse 360 modules"
                className="flex flex-wrap items-center gap-[var(--space-8)] pb-[var(--space-16)]"
              >
                {FILTER_TABS.map((tab) => {
                  const selected = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab)}
                      className={`btn-interactive type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] ${
                        selected
                          ? 'bg-[var(--ink)] font-medium text-[var(--paper)]'
                          : 'text-[var(--text-on-light-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--text-on-light)]'
                      }`}
                    >
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />}
                      <span>{tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Underline-Only Search (48px height, AA placeholder, 2px focus ring) */}
              <div className="flex h-12 items-center gap-[var(--space-12)] border-b-2 border-[var(--line-light-strong)] border-t border-t-[var(--line-light)] focus-within:border-b-[var(--accent-light)]">
                <Search className="h-4 w-4 shrink-0 text-[var(--text-on-light-muted)]" aria-hidden="true" />
                <label htmlFor="catalog-search" className="sr-only">
                  Search software solutions
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH BY MODULE, FORMAT OR STACK..."
                  className="type-mono h-12 w-full bg-transparent text-[var(--text-on-light)] placeholder:text-[var(--text-on-light-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)]"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear module search"
                    onClick={() => setQuery('')}
                    className="btn-interactive inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-btn)] text-[var(--text-on-light-muted)] hover:text-[var(--text-on-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Persistent Core & 8 Orbiting Module Clusters */}
            <ModuleCoreCanvas
              activeIndex={Math.max(
                0,
                SOFTWARE_PRODUCTS.findIndex((p) => p.id === previewProduct.id),
              )}
              activeModuleName={previewProduct.name}
            />

            {/* Live Inline Simulation Preview of Focused Module */}
            <div className="card-surface-dark mt-[var(--space-16)] p-[var(--space-24)]">
              <div className="mb-[var(--space-12)] flex flex-wrap items-center justify-between gap-[var(--space-8)] border-b border-[var(--line-dark)] pb-[var(--space-12)]">
                <span className="type-mono text-[var(--text-on-dark)]">
                  00{previewProduct.index.replace(/^0/, '')} / {previewProduct.name}
                </span>
                <span className="type-mono inline-flex items-center gap-[var(--space-8)] text-[var(--accent)]">
                  <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                  <span>LIVE SIMULATOR</span>
                </span>
              </div>
              <div key={previewProduct.id} className="animate-crossfade">
                <ProductSimulator product={previewProduct} />
              </div>
            </div>
          </div>

          {/* Right Column: Equalized Vertical 001 - 008 Module Index List */}
          <div ref={listRef} className="lg:col-span-7">
            {filtered.length === 0 ? (
              <div className="animate-crossfade card-surface-light p-[var(--space-48)] text-center">
                <p className="type-mono text-[var(--text-on-light)]">
                  No matching software solutions
                </p>
                <p className="type-body mx-auto mt-[var(--space-8)] text-[var(--text-on-light-muted)]">
                  Clear your filter query to restore all 8 DRPulse 360 modules.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('ALL');
                    setQuery('');
                  }}
                  className="btn-secondary-light mt-[var(--space-24)]"
                >
                  RESET FILTERS
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[var(--line-light)] border-y border-[var(--line-light)]">
                {filtered.map((product) => {
                  const isFocused = previewProduct.id === product.id;
                  const idxNum = `00${product.index.replace(/^0/, '')}`;
                  return (
                    <article
                      key={product.id}
                      data-reveal
                      onMouseEnter={() => setPreviewProduct(product)}
                      onFocus={() => setPreviewProduct(product)}
                      className={`group px-[var(--space-16)] py-[var(--space-24)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] sm:px-[var(--space-24)] ${
                        isFocused ? 'bg-[var(--paper-hover)]' : 'hover:bg-[var(--paper-hover)]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-[var(--space-12)]">
                        <div className="type-mono flex items-center gap-[var(--space-12)] text-[var(--text-on-light-muted)]">
                          <span className="font-medium text-[var(--text-on-light)]">{idxNum}</span>
                          <span>/</span>
                          <span>{product.category}</span>
                        </div>
                        <span className="type-mono inline-flex items-center gap-[var(--space-8)] text-[var(--text-on-light)]">
                          <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[var(--accent-light)]" />
                          <span>{product.staticShowcase ? 'SHOWCASE' : 'LIVE'}</span>
                        </span>
                      </div>

                      <div className="mt-[var(--space-12)] grid grid-cols-1 items-end gap-[var(--space-24)] sm:grid-cols-[1fr_auto]">
                        <div className="min-w-0 max-w-[var(--measure-body)]">
                          <h3 className="type-h3 text-[var(--text-on-light)]">
                            {product.name}
                          </h3>
                          <p className="type-body mt-[var(--space-8)] line-clamp-2 min-h-[3.1em] text-[var(--text-on-light-muted)]">
                            {product.overview}
                          </p>
                          <div className="type-mono mt-[var(--space-16)] flex flex-wrap gap-x-[var(--space-24)] gap-y-[var(--space-8)] text-[var(--text-on-light-muted)]">
                            {product.metrics.slice(0, 2).map((m) => (
                              <span key={m.label}>
                                <strong className="font-medium text-[var(--text-on-light)]">
                                  {m.value}
                                </strong>{' '}
                                {m.label}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="shrink-0">
                          <button
                            type="button"
                            data-cursor="VIEW"
                            aria-label={`Open ${product.name}`}
                            onClick={() => onSelectProduct(product)}
                            className="link-editorial type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] font-medium text-[var(--text-on-light)] hover:text-[var(--accent-light)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-light)]"
                          >
                            <span>OPEN</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
