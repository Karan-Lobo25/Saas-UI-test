import React, { useEffect } from 'react';
import { Check, ExternalLink, X } from 'lucide-react';
import { SoftwareProduct } from '../data/catalog';
import { ProductSimulator } from './InteractiveSimulators';

interface ProductModalProps {
  product: SoftwareProduct | null;
  onClose: () => void;
  onRequestDemo: (productName: string) => void;
}

export function ProductModal({ product, onClose, onRequestDemo }: ProductModalProps) {
  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const externalHref = product.demoUrl || product.externalProductUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-white/15 bg-[#0E121A] p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Metadata & Close */}
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-mono text-slate-300">{product.index}</span>
              <span aria-hidden="true">·</span>
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-slate-300">{product.status}</span>
            </div>
            <h2
              id="product-modal-title"
              className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
            >
              {product.name}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#93C5FD]">{product.tagline}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${product.name} modal`}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Overview & Interactive Simulator */}
        <div className="mt-4 space-y-5">
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">{product.overview}</p>

          <ProductSimulator product={product} />

          {/* Metrics Row */}
          <div className="grid grid-cols-1 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#090C11] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {product.metrics.map((metric) => (
              <div key={metric.label} className="px-5 py-4">
                <div className="font-mono text-xl font-medium tabular-nums text-white">
                  {metric.value}
                </div>
                <div className="mt-1 text-xs text-slate-400">{metric.label}</div>
              </div>
            ))}
          </div>

          {/* Key Capabilities */}
          <div>
            <h3 className="font-display text-base font-semibold text-white">Key Capabilities</h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-sm leading-snug text-slate-300"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack & Actions */}
          <div className="flex flex-col justify-between gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
            <div className="text-xs text-slate-400">
              <span className="font-medium text-slate-300">Architecture Stack: </span>
              <span>{product.techStack.join(' · ')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {externalHref && (
                <a
                  href={externalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/5"
                >
                  <span>Launch Live Application</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDemo(product.name);
                }}
                className="inline-flex shrink-0 items-center whitespace-nowrap rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
              >
                Request Guided Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
