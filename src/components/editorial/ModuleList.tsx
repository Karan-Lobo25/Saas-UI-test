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

  // Smooth scroll-linked opacity focus as numbered modules travel across viewport center
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rows = el.querySelectorAll<HTMLElement>('[data-module-row]');
    if (rows.length === 0) return;

    const ctx = gsap.context(() => {
      rows.forEach((row) => {
        gsap.fromTo(
          row,
          { opacity: 0.38 },
          {
            opacity: 1,
            duration: 0.55,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              end: 'top 38%',
              scrub: 0.35,
            },
          },
        );
      });
    }, listRef);

    return () => ctx.revert();
  }, [activeTab, query]);

  return (
    <section
      id="solutions"
      className="relative bg-[#EFECE6] py-24 text-[#141414] lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column: Headline + Filter Toggles + Inline Simulation Preview */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
              001 / SOFTWARE SUITE &amp; WORKFLOWS
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Eight modules.
              <br />
              One core.
            </h2>
            <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-[#141414]/72">
              Hover or select any module on the right to inspect its live workflow simulator inline,
              or open full multi-tenant portal controls.
            </p>

            {/* Minimal Mono Text Toggle Filter Row (no pills) */}
            <div className="mt-8 border-y border-[#141414]/12 py-3.5">
              <div
                role="tablist"
                aria-label="Filter DRPulse 360 modules"
                className="flex flex-wrap items-center gap-5"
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
                      className={`inline-flex min-h-9 items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0] ${
                        selected
                          ? 'text-[#141414] underline decoration-[#2EF2C0] decoration-2 underline-offset-4'
                          : 'text-[#141414]/55 hover:text-[#141414]'
                      }`}
                    >
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />}
                      <span>{tab}</span>
                    </button>
                  );
                })}
              </div>

              {/* Clean Underline Search */}
              <div className="mt-3 flex items-center gap-2 border-t border-[#141414]/10 pt-3">
                <Search className="h-3.5 w-3.5 text-[#141414]/55" aria-hidden="true" />
                <label htmlFor="catalog-search" className="sr-only">
                  Search software solutions
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="SEARCH BY MODULE, FORMAT OR STACK..."
                  className="w-full bg-transparent font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414] placeholder:text-[#141414]/45 focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear module search"
                    onClick={() => setQuery('')}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[2px] text-[#141414]/65 hover:text-[#141414]"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Live Inline Simulation Preview of Focused Module */}
            <div className="mt-6 rounded-[2px] border border-[#141414]/15 bg-[#141414] p-4 text-[#EFECE6]">
              <div className="mb-3 flex items-center justify-between border-b border-[#EFECE6]/12 pb-2.5">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
                  00{previewProduct.index.replace(/^0/, '')} / {previewProduct.name}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#2EF2C0]">
                  <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
                  <span>LIVE SIMULATOR</span>
                </span>
              </div>
              <ProductSimulator product={previewProduct} />
            </div>
          </div>

          {/* Right Column: Vertical 001 - 008 Module Index List */}
          <div ref={listRef} className="lg:col-span-7">
            {filtered.length === 0 ? (
              <div className="rounded-[2px] border border-[#141414]/15 p-10 text-center">
                <p className="font-mono text-xs uppercase tracking-[0.06em] text-[#141414]">
                  No matching software solutions
                </p>
                <p className="mt-2 text-sm text-[#141414]/65">
                  Clear your filter query to restore all 8 DRPulse 360 modules.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('ALL');
                    setQuery('');
                  }}
                  className="mt-5 inline-flex h-9 items-center rounded-[4px] border border-[#141414]/25 px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414] hover:border-[#141414]"
                >
                  RESET FILTERS
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#141414]/14 border-y border-[#141414]/14">
                {filtered.map((product) => {
                  const isFocused = previewProduct.id === product.id;
                  const idxNum = `00${product.index.replace(/^0/, '')}`;
                  return (
                    <article
                      key={product.id}
                      data-module-row
                      onMouseEnter={() => setPreviewProduct(product)}
                      onFocus={() => setPreviewProduct(product)}
                      className={`group py-8 transition-colors sm:py-10 ${
                        isFocused ? 'bg-[#E4E0D8]/45 px-4 sm:px-6' : 'px-1 sm:px-3'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
                          <span className="font-medium text-[#141414]">{idxNum}</span>
                          <span>/</span>
                          <span>{product.category}</span>
                        </div>
                        <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141414]">
                          <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
                          <span>{product.staticShowcase ? 'SHOWCASE' : 'LIVE'}</span>
                        </span>
                      </div>

                      <div className="mt-3 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
                        <div className="max-w-[54ch]">
                          <h3 className="text-2xl font-medium tracking-[-0.02em] text-[#141414] sm:text-3xl">
                            {product.name}
                          </h3>
                          <p className="mt-2.5 text-[15px] leading-relaxed text-[#141414]/72">
                            {product.overview}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/62">
                            {product.metrics.map((m) => (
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
                            className="link-editorial inline-flex min-h-11 items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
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
