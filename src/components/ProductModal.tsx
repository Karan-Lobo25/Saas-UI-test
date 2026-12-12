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
            <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
              <div className="flex items-center gap-2">
                <span className="text-[#2EF2C0]">00{product.index.replace(/^0/, '')}</span>
                <span>/</span>
                <span>{product.category}</span>
                {product.featured && (
                  <>
                    <span>·</span>
                    <span className="text-[#EFECE6]">FEATURED</span>
                  </>
                )}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[#EFECE6]">
                <span className="animate-drp-live h-1.5 w-1.5 rounded-full bg-[#2EF2C0]" />
                <span>{product.staticShowcase ? 'SHOWCASE' : 'LIVE'}</span>
              </span>
            </div>

            <h2
              id="product-modal-title"
              className="mt-2 text-2xl font-medium tracking-[-0.025em] text-[#EFECE6] sm:text-3xl"
            >
              {product.name}
            </h2>
            <p className="mt-1 font-mono text-xs uppercase tracking-[0.06em] text-[#2EF2C0]">
              {product.tagline}
            </p>
          </div>
        ) : null
      }
    >
      {product && (
        <div className="space-y-6">
          <p className="text-[15px] leading-relaxed text-[#EFECE6]/75">{product.overview}</p>

          <ProductSimulator product={product} />

          {/* Node.js Demo Sign-In Session Provisioning */}
          {sessionInfo && (
            <div
              role="status"
              className="flex flex-wrap items-center justify-between gap-4 rounded-[2px] border border-[#2EF2C0]/60 bg-[#1A1A1A] px-4 py-3.5"
            >
              <div>
                <div className="font-mono text-xs uppercase tracking-[0.06em] text-[#2EF2C0]">
                  PORTAL SESSION PROVISIONED: {sessionInfo.sessionCode}
                </div>
                <div className="mt-1 text-xs text-[#EFECE6]/70">
                  Auto-sign-in lease valid for {sessionInfo.expiresInMinutes} minutes
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(sessionInfo.sessionCode).catch(() => {});
                    setCopiedToken(true);
                    window.setTimeout(() => setCopiedToken(false), 1800);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#EFECE6]/22 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0]"
                >
                  {copiedToken ? (
                    <Check className="h-3 w-3 text-[#2EF2C0]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3 w-3" aria-hidden="true" />
                  )}
                  <span>{copiedToken ? 'COPIED' : 'COPY TOKEN'}</span>
                </button>

                {sessionInfo.launchUrl && (
                  <a
                    href={sessionInfo.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0] hover:underline"
                  >
                    <span>OPEN {sessionInfo.productName}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Hairline Metrics Readout */}
          <div className="grid grid-cols-1 divide-y divide-[#EFECE6]/12 border-y border-[#EFECE6]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {product.metrics.map((metric, idx) => (
              <div
                key={metric.label}
                className={`py-4 ${idx > 0 ? 'sm:pl-5' : ''} ${idx < 2 ? 'sm:pr-5' : ''}`}
              >
                <div className="font-mono text-2xl font-medium tabular-nums text-[#EFECE6]">
                  {metric.value}
                </div>
                <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/58">
                  {metric.label}
                </div>
              </div>
            ))}
          </div>

          {/* Key Capabilities */}
          <div>
            <h3 className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
              KEY CAPABILITIES
            </h3>
            <ul className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {product.capabilities.map((capability) => (
                <li
                  key={capability}
                  className="flex items-start gap-2.5 text-sm leading-snug text-[#EFECE6]/85"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2EF2C0]" aria-hidden="true" />
                  <span>{capability}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack & Actions */}
          <div className="flex flex-col justify-between gap-4 border-t border-[#EFECE6]/14 pt-5 sm:flex-row sm:items-center">
            <div className="font-mono text-[11px] text-[#EFECE6]/65">
              <span className="uppercase tracking-[0.06em] text-[#EFECE6]">STACK: </span>
              <span>{product.techStack.join(' · ')}</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={provisioning}
                onClick={handleProvisionDemo}
                className="inline-flex h-10 items-center gap-1.5 rounded-[4px] border border-[#EFECE6]/25 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] transition-colors hover:border-[#2EF2C0] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
              >
                <KeyRound className="h-3.5 w-3.5 text-[#2EF2C0]" aria-hidden="true" />
                <span>{provisioning ? 'GENERATING SESSION...' : 'GENERATE DEMO SESSION'}</span>
              </button>

              {externalHref && (
                <a
                  href={externalHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-[4px] border border-[#EFECE6]/25 px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#EFECE6] transition-colors hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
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
                className="inline-flex h-10 items-center rounded-[4px] bg-[#EFECE6] px-4 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] transition-transform duration-150 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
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
