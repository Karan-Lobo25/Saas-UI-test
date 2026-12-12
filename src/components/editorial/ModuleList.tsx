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
      className="relative isolate z-[1] bg-[#EFECE6] section-rhythm text-[#141414]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Column: Headline + Filter Toggles + Inline Simulation Preview */}
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
              002 / SOFTWARE SUITE &amp; WORKFLOWS
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Eight modules.
              <br />
              One core.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#141414]/78">
              Hover or focus any module to inspect its workflow simulator inline, or open full
              tenant controls.
            </p>

            {/* Minimal Mono Text Toggle Filter Row */}
            <div className="mt-7 border-y border-[#141414]/16 py-3.5">
              <div
                role="tablist"
                aria-label="Filter DRPulse 360 modules"
                className="flex flex-wrap items-center gap-3"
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
                      className={`btn-interactive inline-flex h-9 items-center gap-1.5 rounded-[4px] px-2.5 font-mono text-xs uppercase tracking-[0.06em] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E] ${
                        selected
                          ? 'bg-[#141414] font-medium text-[#EFECE6]'
                          : 'text-[#141414]/76 hover:bg-[#141414]/[0.06] hover:text-[#141414]'
                      }`}
                    >
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />}
                      <span>{tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Underline Search */}
              <div className="mt-3 flex items-center gap-2.5 border-t border-[#141414]/14 pt-3">
                <Search className="h-4 w-4 text-[#141414]/76" aria-hidden="true" />
                <label htmlFor="catalog-search" className="sr-only">
                  Search software solutions
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH BY MODULE, FORMAT OR STACK..."
                  className="h-9 w-full bg-transparent font-mono text-xs uppercase tracking-[0.06em] text-[#141414] placeholder:text-[#141414]/65 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear module search"
                    onClick={() => setQuery('')}
                    className="btn-interactive inline-flex h-9 w-9 items-center justify-center rounded-[4px] text-[#141414]/76 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Live Inline Simulation Preview of Focused Module */}
            <div className="mt-6 rounded-[4px] border border-[#141414]/20 bg-[#141414] p-4 text-[#EFECE6]">
              <div className="mb-3 flex items-center justify-between border-b border-[#EFECE6]/14 pb-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
                  00{previewProduct.index.replace(/^0/, '')} / {previewProduct.name}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
                  <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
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
              <div className="animate-crossfade rounded-[4px] border border-[#141414]/18 p-10 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.06em] text-[#141414]">
                  No matching software solutions
                </p>
                <p className="mt-2 text-[15px] text-[#141414]/76">
                  Clear your filter query to restore all 8 DRPulse 360 modules.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('ALL');
                    setQuery('');
                  }}
                  className="btn-interactive mt-5 inline-flex h-10 items-center rounded-[4px] border border-[#141414]/30 px-4 font-mono text-xs uppercase tracking-[0.06em] text-[#141414] hover:border-[#141414] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A7B5E]"
                >
                  RESET FILTERS
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#141414]/16 border-y border-[#141414]/16">
                {filtered.map((product) => {
                  const isFocused = previewProduct.id === product.id;
                  const idxNum = `00${product.index.replace(/^0/, '')}`;
                  return (
                    <article
                      key={product.id}
                      data-reveal
                      onMouseEnter={() => setPreviewProduct(product)}
                      onFocus={() => setPreviewProduct(product)}
                      className={`group px-4 py-6 transition-colors duration-200 sm:px-5 ${
                        isFocused ? 'bg-[#141414]/[0.04]' : 'hover:bg-[#141414]/[0.04]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
                          <span className="font-medium text-[#141414]">{idxNum}</span>
                          <span>/</span>
                          <span>{product.category}</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.08em] text-[#141414]">
                          <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#0A7B5E]" />
                          <span>{product.staticShowcase ? 'SHOWCASE' : 'LIVE'}</span>
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-1 items-end gap-5 sm:grid-cols-[1fr_auto]">
                        <div className="min-w-0 max-w-[54ch]">
                          <h3 className="text-2xl font-medium tracking-[-0.02em] text-[#141414]">
                            {product.name}
                          </h3>
                          <p className="mt-2 line-clamp-2 min-h-[2.85em] text-[15px] leading-relaxed text-[#141414]/78">
                            {product.overview}
                          </p>
                          <div className="mt-3.5 flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
                            {product.metrics.slice(0, 2).map((m) => (
                              <span key={m.label}>
                                <strong className="font-medium text-[#141414]">{m.value}</strong>{' '}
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
                            className="link-editorial inline-flex min-h-11 items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.06em] text-[#141414] hover:text-[#0A7B5E] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7B5E]"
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
