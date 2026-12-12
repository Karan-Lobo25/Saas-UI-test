import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Command, Search, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  FilterCategory,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  filterSoftwareProducts,
  getCategoryCounts,
} from '../data/catalog';
import { fetchCatalogFromApi } from '../utils/api';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';
import { DecryptedText } from './ds/MetricArc';
import { SpotlightCard } from './ds/SpotlightCard';
import { StatusBadge } from './ds/StatusBadge';
import { ProductSimulator } from './InteractiveSimulators';

interface SoftwareCatalogSectionProps {
  onSelectProduct: (product: SoftwareProduct) => void;
  onOpenCommandPalette?: () => void;
}

const FILTER_OPTIONS: FilterCategory[] = [
  'All',
  'AI & Automation',
  'Media & Subtitles',
  'Digital Media',
];

export function SoftwareCatalogSection({
  onSelectProduct,
  onOpenCommandPalette,
}: SoftwareCatalogSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<FilterCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [products, setProducts] = useState<SoftwareProduct[]>(SOFTWARE_PRODUCTS);
  const [isLoading, setIsLoading] = useState(false);
  const reduceMotion = useReducedMotion();

  const categoryCounts = useMemo(() => getCategoryCounts(SOFTWARE_PRODUCTS), []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    fetchCatalogFromApi(selectedCategory, searchQuery)
      .then((items) => {
        if (!cancelled) {
          setProducts(items);
          setIsLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProducts(filterSoftwareProducts(SOFTWARE_PRODUCTS, selectedCategory, searchQuery));
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCategory, searchQuery]);

  const showSplitFeatured =
    selectedCategory === 'All' && !searchQuery.trim();

  const featuredProducts = showSplitFeatured
    ? products.filter((p) => p.featured)
    : [];
  const remainingProducts = showSplitFeatured
    ? products.filter((p) => !p.featured)
    : products;

  return (
    <section id="solutions" className="relative scroll-mt-24 bg-[var(--void)] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--line)] pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--pulse)]">
              02 · Software Solutions
            </p>
            <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-hi)] sm:text-4xl">
              Eight{' '}
              <span className="font-editorial text-signal-spectrum font-normal">
                live
              </span>{' '}
              systems built for broadcasters and OTT teams.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-lo)]">
            Inspect interactive simulations right inside our featured editorial modules or launch
            any workspace to generate demo credentials.
          </p>
        </div>

        {/* Filter & Search Toolbar with Droplet Morph & ⌘K Command Trigger */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter software solutions by category"
            className="liquid-glass liquid-glass-1 flex flex-wrap items-center gap-1 rounded-2xl p-1"
          >
            {FILTER_OPTIONS.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`relative shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)] ${
                    isActive
                      ? 'text-[var(--text-hi)]'
                      : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-category-tab"
                      transition={
                        reduceMotion
                          ? { duration: 0 }
                          : { type: 'spring', stiffness: 180, damping: 24 }
                      }
                      className="liquid-glass-2 absolute inset-0 rounded-xl border border-[var(--pulse)]/45 bg-[var(--pulse)]/14"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">
                    {category} ({categoryCounts[category]})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center gap-2.5 lg:w-auto">
            <div className="relative flex-1 lg:w-72">
              <label htmlFor="solution-search" className="sr-only">
                Search software solutions
              </label>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-lo)]"
                aria-hidden="true"
              />
              <input
                id="solution-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter modules, formats, stack..."
                className="liquid-glass liquid-glass-1 w-full rounded-xl border border-[var(--line-strong)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-hi)] placeholder:text-[var(--text-lo)] focus:border-[var(--pulse)] focus:outline-none"
              />
            </div>

            {onOpenCommandPalette && (
              <button
                type="button"
                onClick={onOpenCommandPalette}
                aria-label="Open Command Palette (Ctrl or Command + K)"
                className="liquid-glass liquid-glass-1 hidden shrink-0 items-center gap-1.5 rounded-xl border border-[var(--line-strong)] px-3 py-2.5 font-mono text-xs text-[var(--text-lo)] transition-colors hover:border-[var(--pulse)]/55 hover:text-[var(--text-hi)] sm:inline-flex"
              >
                <Command className="h-3.5 w-3.5 text-[var(--pulse)]" aria-hidden="true" />
                <span>⌘K</span>
              </button>
            )}
          </div>
        </div>

        {/* Empty State */}
        {products.length === 0 && !isLoading ? (
          <LiquidGlass depth={2} className="mt-10 rounded-2xl px-6 py-16 text-center">
            <SlidersHorizontal
              className="mx-auto h-8 w-8 text-[var(--text-lo)]"
              aria-hidden="true"
            />
            <p className="mt-4 font-display text-lg font-medium text-[var(--text-hi)]">
              No matching software solutions
            </p>
            <p className="mt-1.5 text-sm text-[var(--text-lo)]">
              Try clearing your search query or switching back to All categories.
            </p>
            <div className="mt-6 flex justify-center">
              <MagneticButton
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </MagneticButton>
            </div>
          </LiquidGlass>
        ) : (
          <div className="mt-8 space-y-6">
            {/* Editorial Asymmetric Featured Split Cards with Live Mini-Demos */}
            {featuredProducts.length > 0 && (
              <div className="space-y-6">
                {featuredProducts.map((product, fIdx) => (
                  <SpotlightCard
                    key={product.id}
                    featured
                    tiltMaxDeg={2.5}
                    className="p-6 sm:p-8"
                  >
                    <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                      <div
                        className={`lg:col-span-6 ${fIdx % 2 === 1 ? 'lg:order-2' : ''}`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2 font-mono text-xs text-[var(--text-lo)]">
                            <span className="text-[var(--pulse)]">{product.index}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.category}</span>
                          </div>
                          <div className="flex items-center gap-2.5">
                            <StatusBadge kind="featured" />
                            <StatusBadge kind="live" />
                          </div>
                        </div>

                        <h3 className="mt-4 font-display text-2xl font-bold tracking-tight text-[var(--text-hi)] sm:text-3xl">
                          {product.name}
                        </h3>
                        <p className="mt-2 font-editorial text-lg text-[var(--pulse)]">
                          &ldquo;{product.tagline}&rdquo;
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-[var(--text-lo)]">
                          {product.overview}
                        </p>

                        <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 border-y border-[var(--line)] py-4">
                          {product.metrics.map((metric) => (
                            <div key={metric.label}>
                              <div className="font-mono text-lg font-medium tabular-nums text-[var(--text-hi)]">
                                <DecryptedText text={metric.value} />
                              </div>
                              <div className="text-xs text-[var(--text-lo)]">
                                {metric.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                          <p className="max-w-xs truncate font-mono text-[11px] text-[var(--text-lo)]">
                            {product.techStack.join(' · ')}
                          </p>
                          <MagneticButton
                            variant="primary"
                            size="sm"
                            onClick={() => onSelectProduct(product)}
                            aria-label={`Inspect ${product.name}`}
                          >
                            <span>{product.demoLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </MagneticButton>
                        </div>
                      </div>

                      <div
                        className={`lg:col-span-6 ${fIdx % 2 === 1 ? 'lg:order-1' : ''}`}
                      >
                        <ProductSimulator product={product} />
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            )}

            {/* Asymmetric Bento Grid (Mixed 2x1 / 1x1 sizing — never uniform cookie-cutter) */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {remainingProducts.map((product, idx) => {
                const isWideBento =
                  remainingProducts.length >= 6
                    ? idx === 1 || idx === 3
                    : idx === 0 && remainingProducts.length > 2;

                return (
                  <SpotlightCard
                    key={product.id}
                    featured={Boolean(product.featured)}
                    className={`p-6 ${isWideBento ? 'lg:col-span-2' : 'col-span-1'}`}
                  >
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-lo)]">
                          <div className="flex items-center gap-2 font-mono">
                            <span className="text-[var(--pulse)]">{product.index}</span>
                            <span aria-hidden="true">·</span>
                            <span>{product.category}</span>
                          </div>
                          <StatusBadge
                            kind={product.staticShowcase ? 'showcase' : 'live'}
                          />
                        </div>

                        <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-[var(--text-hi)] sm:text-2xl">
                          {product.name}
                        </h3>

                        <p className="mt-2 font-editorial text-base text-[var(--pulse)]">
                          {product.tagline}
                        </p>

                        <p className="mt-3 text-sm leading-relaxed text-[var(--text-lo)]">
                          {product.overview}
                        </p>

                        {isWideBento && (
                          <ul className="mt-4 grid grid-cols-1 gap-2 border-t border-[var(--line)] pt-4 text-xs text-[var(--text-hi)] sm:grid-cols-2">
                            {product.capabilities.slice(0, 4).map((cap) => (
                              <li key={cap} className="leading-snug">
                                {cap}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <div className="mt-6 border-t border-[var(--line)] pt-5">
                        <div className="flex flex-wrap gap-x-6 gap-y-3">
                          {product.metrics.map((metric) => (
                            <div key={metric.label}>
                              <div className="font-mono text-base font-medium tabular-nums text-[var(--text-hi)]">
                                <DecryptedText text={metric.value} />
                              </div>
                              <div className="text-xs text-[var(--text-lo)]">
                                {metric.label}
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                          <p className="max-w-[200px] truncate font-mono text-[11px] text-[var(--text-lo)]">
                            {product.techStack.join(' · ')}
                          </p>

                          <MagneticButton
                            variant="secondary"
                            size="sm"
                            onClick={() => onSelectProduct(product)}
                            aria-label={`Inspect ${product.name}`}
                          >
                            <span>{product.demoLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </MagneticButton>
                        </div>
                      </div>
                    </div>
                  </SpotlightCard>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
