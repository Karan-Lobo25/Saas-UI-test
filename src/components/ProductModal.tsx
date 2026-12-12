import React, { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, KeyRound } from 'lucide-react';
import { SoftwareProduct } from '../data/catalog';
import { DemoLaunchResponse, provisionDemoSession } from '../utils/api';
import { GlassModal } from './ds/GlassModal';
import { MagneticButton } from './ds/MagneticButton';
import { MetricArc } from './ds/MetricArc';
import { StatusBadge } from './ds/StatusBadge';
import { ToastBanner } from './ds/ToastBanner';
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
            <div className="flex flex-wrap items-center justify-between gap-2.5 text-xs text-[var(--text-lo)]">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[var(--pulse)]">{product.index}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                {product.featured && (
                  <>
                    <span aria-hidden="true">·</span>
                    <StatusBadge kind="featured" />
                  </>
                )}
              </div>
              <StatusBadge kind={product.staticShowcase ? 'showcase' : 'live'} />
            </div>
            <h2
              id="product-modal-title"
              className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[var(--text-hi)] sm:text-3xl"
            >
              {product.name}
            </h2>
            <p className="mt-1 font-editorial text-lg text-[var(--pulse)]">
              {product.tagline}
            </p>
          </div>
        ) : null
      }
    >
      {product && (
        <div className="space-y-6">
          <p className="text-sm leading-relaxed text-[var(--text-lo)] sm:text-base">
            {product.overview}
          </p>

          <ProductSimulator product={product} />

          {/* Node.js Demo Sign-In Session Provisioning */}
          {sessionInfo && (
            <ToastBanner
              tone="signal"
              title={`Portal Session Provisioned: ${sessionInfo.sessionCode}`}
              description={`Auto-sign-in lease valid for ${sessionInfo.expiresInMinutes} minutes`}
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(sessionInfo.sessionCode).catch(() => {});
                      setCopiedToken(true);
                      window.setTimeout(() => setCopiedToken(false), 1800);
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line-strong)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-hi)] hover:border-[var(--pulse)]"
                  >
                    {copiedToken ? (
                      <Check className="h-3 w-3 text-[var(--pulse)]" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span>{copiedToken ? 'Copied' : 'Copy Token'}</span>
                  </button>

                  {sessionInfo.launchUrl && (
                    <a
                      href={sessionInfo.launchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[var(--pulse)] hover:underline"
                    >
                      <span>Open {sessionInfo.productName}</span>
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              }
            />
          )}

          {/* 360-degree Metric Arcs Row */}
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-4 sm:grid-cols-3">
            {product.metrics.map((metric, idx) => (
              <MetricArc
                key={metric.label}
                value={metric.value}
                label={metric.label}
                progress={0.78 + idx * 0.08}
                accent={idx === 1 ? 'cobalt' : 'pulse'}
              />
            ))}
          </div>

          {/* Key Capabilities */}
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-hi)]">
              Key Capabilities
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-sm leading-snug text-[var(--text-hi)]"
                >
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pulse)]"
                    aria-hidden="true"
                  />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack & Actions */}
          <div className="flex flex-col justify-between gap-4 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center">
            <div className="font-mono text-xs text-[var(--text-lo)]">
              <span className="font-semibold text-[var(--text-hi)]">Architecture Stack: </span>
              <span>{product.techStack.join(' · ')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <MagneticButton
                variant="secondary"
                size="sm"
                loading={provisioning}
                onClick={handleProvisionDemo}
              >
                <KeyRound className="h-3.5 w-3.5 text-[var(--pulse)]" aria-hidden="true" />
                <span>{provisioning ? 'Generating Session...' : 'Generate Demo Session'}</span>
              </MagneticButton>

              {externalHref && (
                <a
                  href={externalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--line-strong)] px-4 py-2 text-xs font-medium text-[var(--text-hi)] transition-colors hover:border-[var(--pulse)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)]"
                >
                  <span>Launch Live Application</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}

              <MagneticButton
                variant="ember"
                size="sm"
                onClick={() => {
                  onClose();
                  onRequestDemo(product.name);
                }}
              >
                Request Guided Demo
              </MagneticButton>
            </div>
          </div>
        </div>
      )}
    </GlassModal>
  );
}
