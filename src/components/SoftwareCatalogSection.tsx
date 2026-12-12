import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Search, SlidersHorizontal } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  FilterCategory,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  filterSoftwareProducts,
  getCategoryCounts,
} from '../data/catalog';
import { fetchCatalogFromApi } from '../utils/api';
import { SpotlightSurface } from './ui/InteractivePrimitives';

interface SoftwareCatalogSectionProps {
  onSelectProduct: (product: SoftwareProduct) => void;
}

const FILTER_OPTIONS: FilterCategory[] = [
  'All',
  'AI & Automation',
  'Media & Subtitles',
  'Digital Media',
];

export function SoftwareCatalogSection({ onSelectProduct }: SoftwareCatalogSectionProps) {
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

  return (
    <section id="solutions" className="bg-[#07090D] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-medium text-[#60A5FA]">01. Software Solutions</p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Eight production systems built for broadcasters and OTT teams.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-slate-400">
            Select any product to inspect its live workflow, interactive technical simulation,
            quantified scale metrics, and portal auto-sign-in architecture.
          </p>
        </div>

        {/* Filter & Search Toolbar with Framer Motion layoutId active indicator */}
        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label="Filter software solutions by category"
            className="flex flex-wrap items-center gap-1 rounded-lg border border-white/10 bg-[#0E121A] p-1"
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
                  className={`relative shrink-0 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] ${
                    isActive ? 'text-white' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-category-tab"
                      transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-md bg-[#2563EB]"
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

          <div className="relative w-full lg:w-80">
            <label htmlFor="solution-search" className="sr-only">
              Search software solutions
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="solution-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search solutions, formats, or stack..."
              className="w-full rounded-lg border border-white/10 bg-[#0E121A] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
            />
          </div>
        </div>

        {/* Asymmetric Bento Grid with Spotlight Surface */}
        {products.length === 0 && !isLoading ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0E121A] px-6 py-16 text-center">
            <SlidersHorizontal className="h-8 w-8 text-slate-500" aria-hidden="true" />
            <p className="mt-4 font-display text-lg font-medium text-white">
              No matching software solutions
            </p>
            <p className="mt-1.5 text-sm text-slate-400">
              Try clearing your search query or switching back to All categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className="mt-6 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-white/5"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => {
              const spanClass =
                product.featured && selectedCategory === 'All' && !searchQuery
                  ? 'lg:col-span-2'
                  : 'col-span-1';

              return (
                <article
                  key={product.id}
                  className={`rounded-xl border border-white/10 bg-[#0E121A] transition-colors duration-150 hover:border-white/25 ${spanClass}`}
                >
                  <SpotlightSurface className="h-full rounded-xl p-6">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-slate-300">{product.index}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.category}</span>
                        </div>
                        <span className="font-mono text-slate-300">
                          {product.staticShowcase ? 'LIVE · SHOWCASE' : product.status}
                        </span>
                      </div>

                      <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
                        {product.name}
                      </h3>

                      <p className="mt-2.5 text-sm font-medium leading-relaxed text-[#93C5FD]">
                        {product.tagline}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-slate-400">
                        {product.overview}
                      </p>

                      {product.featured && (
                        <ul className="mt-5 grid grid-cols-1 gap-2 border-t border-white/10 pt-5 text-sm text-slate-300 sm:grid-cols-2">
                          {product.capabilities.slice(0, 4).map((cap) => (
                            <li key={cap} className="leading-snug text-slate-300">
                              {cap}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="mt-6 border-t border-white/10 pt-5">
                      <div className="flex flex-wrap gap-x-6 gap-y-3">
                        {product.metrics.map((metric) => (
                          <div key={metric.label}>
                            <div className="font-mono text-base font-medium tabular-nums text-white">
                              {metric.value}
                            </div>
                            <div className="text-xs text-slate-400">{metric.label}</div>
                          </div>
                        ))}
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <p className="max-w-xs truncate text-xs text-slate-500">
                          {product.techStack.join(' · ')}
                        </p>

                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          aria-label={`Inspect ${product.name}`}
                          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-4 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:border-[#3B82F6] hover:bg-[#2563EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6]"
                        >
                          <span>{product.demoLabel}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </SpotlightSurface>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
