import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound } from 'lucide-react';
import { SoftwareProduct } from '../data/catalog';
import { DemoLaunchResponse, provisionDemoSession } from '../utils/api';
import { GlassModal } from './ds/GlassModal';
import { ProductSimulator } from './InteractiveSimulators';

interface ProductModalProps {
  product: SoftwareProduct | null;
  onClose: () => void;
  onRequestDemo: (productName: string) => void;
}

export function ProductModal({ product, onClose, onRequestDemo }: ProductModalProps) {
  const [sessionInfo, setSessionInfo] = useState<DemoLaunchResponse | null>(null);
  const [provisioning, setProvisioning] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);

  useEffect(() => {
    setSessionInfo(null);
    setProvisioning(false);
    setCopiedToken(false);
  }, [product]);

  const handleProvisionDemo = async () => {
    if (!product) return;
    setProvisioning(true);
    const data = await provisionDemoSession(product.id);
    setSessionInfo(data);
    setProvisioning(false);
  };

  const externalHref = product?.demoUrl || product?.externalProductUrl;

  return (
    <GlassModal
      open={Boolean(product)}
      onClose={onClose}
      titleId="product-modal-title"
      header={
        product ? (
          <div>
            <div className="type-mono flex flex-wrap items-center justify-between gap-[var(--space-12)] text-[var(--text-on-dark-muted)]">
              <div className="flex items-center gap-[var(--space-8)]">
                <span className="text-[var(--accent)]">00{product.index.replace(/^0/, '')}</span>
                <span>/</span>
                <span>{product.category}</span>
                {product.featured && (
                  <>
                    <span>·</span>
                    <span className="text-[var(--text-on-dark)]">FEATURED</span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-[var(--space-8)] text-[var(--text-on-dark)]">
                <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                <span>{product.staticShowcase ? 'SHOWCASE' : 'LIVE'}</span>
              </span>
            </div>

            <h2
              id="product-modal-title"
              className="type-h3 mt-[var(--space-8)] text-[var(--text-on-dark)]"
            >
              {product.name}
            </h2>
            <p className="type-mono mt-[var(--space-4)] text-[var(--accent)]">
              {product.tagline}
            </p>
          </div>
        ) : null
      }
    >
      {product && (
        <div className="space-y-[var(--space-24)]">
          <p className="type-body text-[var(--text-on-dark-muted)]">{product.overview}</p>

          <ProductSimulator product={product} />

          {/* Node.js Demo Sign-In Session Provisioning */}
          {sessionInfo && (
            <div
              role="status"
              className="card-surface-dark flex flex-wrap items-center justify-between gap-[var(--space-16)] border-[var(--accent)] px-[var(--space-16)] py-[var(--space-16)]"
            >
              <div>
                <div className="type-mono text-[var(--accent)]">
                  PORTAL SESSION PROVISIONED: {sessionInfo.sessionCode}
                </div>
                <div className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
                  Auto-sign-in lease valid for {sessionInfo.expiresInMinutes} minutes
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-[var(--space-8)]">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(sessionInfo.sessionCode).catch(() => {});
                    setCopiedToken(true);
                    window.setTimeout(() => setCopiedToken(false), 1800);
                  }}
                  className="btn-secondary-dark !px-[var(--space-12)]"
                >
                  {copiedToken ? (
                    <Check className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiedToken ? 'COPIED' : 'COPY TOKEN'}</span>
                </button>

                {sessionInfo.launchUrl && (
                  <a
                    href={sessionInfo.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-editorial type-mono inline-flex min-h-11 items-center gap-[var(--space-4)] text-[var(--accent)]"
                  >
                    <span>OPEN {sessionInfo.productName}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Hairline Metrics Readout */}
          <div className="grid grid-cols-1 divide-y divide-[var(--line-dark)] border-y border-[var(--line-dark)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {product.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`py-[var(--space-16)] ${idx > 0 ? 'sm:pl-[var(--space-24)]' : ''} ${idx < 2 ? 'sm:pr-[var(--space-24)]' : ''}`}
              >
                <div className="type-h3 font-mono tabular-nums text-[var(--text-on-dark)]">
                  {metric.value}
                </div>
                <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>

          {/* Key Capabilities */}
          <div>
            <h3 className="type-mono text-[var(--text-on-dark-muted)]">
              KEY CAPABILITIES
            </h3>
            <ul className="mt-[var(--space-12)] grid grid-cols-1 gap-[var(--space-12)] sm:grid-cols-2">
              {product.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="type-small flex items-start gap-[var(--space-12)] text-[var(--text-on-dark)]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack & Actions */}
          <div className="flex flex-col justify-between gap-[var(--space-16)] border-t border-[var(--line-dark)] pt-[var(--space-24)] sm:flex-row sm:items-center">
            <div className="type-mono text-[var(--text-on-dark-muted)]">
              <span className="text-[var(--text-on-dark)]">STACK: </span>
              <span>{product.techStack.join(' · ')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-12)]">
              <button
                type="button"
                disabled={provisioning}
                onClick={handleProvisionDemo}
                className="btn-secondary-dark disabled:opacity-50"
              >
                <KeyRound className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{provisioning ? 'GENERATING SESSION...' : 'GENERATE DEMO SESSION'}</span>
              </button>

              {externalHref && (
                <a
                  href={externalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-dark"
                >
                  <span>LAUNCH LIVE APP</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onRequestDemo(product.name);
                }}
                className="btn-primary-dark"
              >
                REQUEST GUIDED DEMO
              </button>
            </div>
          </div>
        </div>
      )}
    </GlassModal>
  );
}
