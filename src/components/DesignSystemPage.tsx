import React, { useRef, useState } from 'react';
import { ArrowLeft, Command, Layers, Moon, Radio, Sun } from 'lucide-react';
import { ASSETS, PortalRoute, SOFTWARE_PRODUCTS } from '../data/catalog';
import { useRevealOnce } from '../utils/motion';
import { BeforeAfterSlider } from './ds/BeforeAfterSlider';
import { GlassInput } from './ds/GlassInput';
import { GlassModal } from './ds/GlassModal';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';
import { MetricArc } from './ds/MetricArc';
import { PulseDivider } from './ds/PulseDivider';
import { RoundaboutDial } from './ds/RoundaboutDial';
import { SpotlightCard } from './ds/SpotlightCard';
import { StatusBadge } from './ds/StatusBadge';
import { ToastBanner } from './ds/ToastBanner';

interface DesignSystemPageProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onNavigate: (route: PortalRoute) => void;
  onOpenCommandPalette: () => void;
}

const COLOR_TOKENS = [
  { name: '--paper', hex: '#EFECE6', role: 'Light Editorial Surface', cssVar: '--paper' },
  { name: '--ink', hex: '#141414', role: 'Primary Dark Surface', cssVar: '--ink' },
  { name: '--ink-2', hex: '#1C1C1C', role: 'Raised Dark Panel', cssVar: '--ink-2' },
  { name: '--text-on-dark', hex: '#F2EFE9', role: 'Primary Ink on Dark', cssVar: '--text-on-dark' },
  { name: '--accent', hex: '#2EF2C0', role: 'Teal Signal on Dark', cssVar: '--accent' },
  { name: '--accent-light', hex: '#0E8F70', role: 'Accessible Teal Mark on Light', cssVar: '--accent-light' },
] as const;

export function DesignSystemPage({
  theme,
  onToggleTheme,
  onNavigate,
  onOpenCommandPalette,
}: DesignSystemPageProps) {
  const [dialId, setDialId] = useState(SOFTWARE_PRODUCTS[0].id);
  const [modalOpen, setModalOpen] = useState(false);
  const [sampleInput, setSampleInput] = useState('SRT Affiliate Feed #04');
  const [errorInput, setErrorInput] = useState('invalid-email');
  const [sliderPct, setSliderPct] = useState(52);
  const pageRef = useRef<HTMLDivElement | null>(null);

  useRevealOnce(pageRef);

  const eyebrowClass =
    theme === 'dark' ? 'type-mono text-[var(--accent)]' : 'type-mono text-[var(--text-on-light)]';

  return (
    <div
      ref={pageRef}
      data-theme={theme}
      className="min-h-screen bg-[var(--surface-bg)] pb-[var(--space-64)] pt-[var(--space-96)] text-[var(--surface-text)] lg:pb-[var(--space-96)] lg:pt-[var(--space-128)]"
    >
      <div className="container-grid space-y-[var(--space-64)]">
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-[var(--space-24)] border-b border-[var(--surface-line)] pb-[var(--space-32)] lg:flex-row lg:items-end">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-8)] text-[var(--surface-muted)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--surface-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--surface-accent)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Portal</span>
            </button>
            <h1 className="type-display mt-[var(--space-16)] text-[var(--surface-text)]">
              Signal in the Dark Design System
            </h1>
            <p className="type-body mt-[var(--space-16)] text-[var(--surface-muted)]">
              Interactive architecture reference for Digital Roundabout&apos;s DRPulse 360 and
              d-Kagaz platforms. Every token, surface depth, and UI component state rendered live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-[var(--space-12)]">
            <MagneticButton
              variant="secondary"
              size="sm"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--accent-light)]" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? 'Preview Light Theme' : 'Return to Dark Ink'}</span>
            </MagneticButton>

            <MagneticButton variant="primary" size="sm" onClick={onOpenCommandPalette}>
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Palette (⌘K)</span>
            </MagneticButton>
          </div>
        </div>

        {/* 1. Color System */}
        <section aria-labelledby="ds-colors">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>01 · Colour System &amp; Tokens</span>
          </p>
          <h2 id="ds-colors" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            Six neutral surfaces + single teal signal accent.
          </h2>

          <div className="mt-[var(--space-24)] grid grid-cols-1 gap-[var(--space-16)] sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_TOKENS.map((t) => (
              <LiquidGlass key={t.name} depth={1} className="p-[var(--space-16)]">
                <div className="flex items-center gap-[var(--space-16)]">
                  <div
                    className="h-12 w-12 shrink-0 rounded-[var(--radius-btn)] border border-[var(--surface-line-strong)]"
                    style={{ backgroundColor: `var(${t.cssVar})` }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="type-mono truncate text-[var(--surface-text)]">
                      {t.name} · {t.hex}
                    </div>
                    <div className="type-small mt-[var(--space-4)] truncate text-[var(--surface-muted)]">
                      {t.role}
                    </div>
                  </div>
                </div>
              </LiquidGlass>
            ))}
          </div>

          <LiquidGlass depth={1} className="mt-[var(--space-16)] p-[var(--space-16)]">
            <div className="flex flex-wrap items-center justify-between gap-[var(--space-16)]">
              <div className="min-w-0">
                <div className="type-mono break-words text-[var(--surface-text)]">
                  RADII · 2px BADGES · 4px BUTTONS · 6px CARDS · 999px NAV &amp; LIVE DOTS
                </div>
                <div className="type-small mt-[var(--space-4)] text-[var(--surface-muted)]">
                  Flat 1px hairline separation with zero drop shadows; teal reserved for live dots,
                  active states, focus rings, and hairline indicators.
                </div>
              </div>
              <div className="flex items-center gap-[var(--space-12)]" aria-hidden="true">
                <span className="inline-block h-6 w-6 rounded-[var(--radius-sm)] border border-[var(--surface-line-strong)]" />
                <span className="inline-block h-6 w-10 rounded-[var(--radius-btn)] border border-[var(--surface-line-strong)]" />
                <span className="inline-block h-6 w-12 rounded-[var(--radius-card)] border border-[var(--surface-line-strong)]" />
                <span className="inline-block h-3 w-3 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]" />
              </div>
            </div>
          </LiquidGlass>
        </section>

        <PulseDivider />

        {/* 2. Typography Hierarchy */}
        <section data-reveal aria-labelledby="ds-typo">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>02 · Technical Typography</span>
          </p>
          <h2 id="ds-typo" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            Inter Tight Display &amp; Body · JetBrains Mono Telemetry
          </h2>

          <LiquidGlass depth={2} className="mt-[var(--space-24)] space-y-[var(--space-24)] p-[var(--space-24)] sm:p-[var(--space-32)]">
            <div>
              <div className="type-mono text-[var(--surface-muted)]">
                Display Grotesque (Inter Tight · 500)
              </div>
              <p className="type-h2 mt-[var(--space-8)] text-[var(--surface-text)]">
                Broadcast infrastructure built for everywhere at 99.999%.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-[var(--space-24)] border-t border-[var(--surface-line)] pt-[var(--space-24)] sm:grid-cols-2">
              <div>
                <div className="type-mono text-[var(--surface-muted)]">
                  UI / Body Copy (Inter Tight · 56ch measure)
                </div>
                <p className="type-body mt-[var(--space-8)] text-[var(--surface-text)]">
                  Quiet precision controls, WCAG AA contrast across near-black ink and warm paper,
                  built for high-focus studio engineering workflows.
                </p>
              </div>
              <div>
                <div className="type-mono text-[var(--surface-muted)]">
                  Telemetry &amp; Timecode (JetBrains Mono · tabular-nums)
                </div>
                <p
                  className={`mt-[var(--space-8)] font-mono text-lg tabular-nums ${
                    theme === 'dark' ? 'text-[var(--accent)]' : 'text-[var(--text-on-light)]'
                  }`}
                >
                  00:08:12.400 → 14.2 CPS · 50K+ HRS · EBOX-RT-99.999%
                </p>
              </div>
            </div>
          </LiquidGlass>
        </section>

        {/* 3. Surface Elevation & Layering */}
        <section data-reveal aria-labelledby="ds-glass">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>03 · Surface Elevation &amp; 5-Tier Z-Scale</span>
          </p>
          <h2 id="ds-glass" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            Hairline panels, floating nav pill, and solid WebGL-safe scrims.
          </h2>

          <div className="mt-[var(--space-24)] grid grid-cols-1 gap-[var(--space-24)] sm:grid-cols-2 lg:grid-cols-4">
            <LiquidGlass depth={1} className="p-[var(--space-24)]">
              <Layers className="h-5 w-5 text-[var(--surface-accent)]" aria-hidden="true" />
              <h3 className="type-h3 mt-[var(--space-12)] text-[var(--surface-text)]">
                Tier 1 · Nav Pill
              </h3>
              <p className="type-small mt-[var(--space-8)] text-[var(--surface-muted)]">
                92% ink with backdrop blur, 1px hairline border, floating navigation pills and chips.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={2} className="p-[var(--space-24)]">
              <Radio className="h-5 w-5 text-[var(--surface-accent)]" aria-hidden="true" />
              <h3 className="type-h3 mt-[var(--space-12)] text-[var(--surface-text)]">
                Tier 2 · Raised Panel
              </h3>
              <p className="type-small mt-[var(--space-8)] text-[var(--surface-muted)]">
                Flat 6px radius cards framed by 1px hairline borders on alternating ink/paper surfaces.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={3} className="p-[var(--space-24)]">
              <Command className="h-5 w-5 text-[var(--surface-accent)]" aria-hidden="true" />
              <h3 className="type-h3 mt-[var(--space-12)] text-[var(--surface-text)]">
                Tier 3 · Overlay
              </h3>
              <p className="type-small mt-[var(--space-8)] text-[var(--surface-muted)]">
                High-contrast scrims for modals, command palettes, and full-screen transition portals.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={2} overWebgl className="p-[var(--space-24)]">
              <Sun className="h-5 w-5 text-[var(--accent)]" aria-hidden="true" />
              <h3 className="type-h3 mt-[var(--space-12)] text-[var(--text-on-dark)]">
                Over-WebGL Solid
              </h3>
              <p className="type-small mt-[var(--space-8)] text-[var(--text-on-dark-muted)]">
                Zero backdrop-filter so live Three.js canvases never flicker or drop frames.
              </p>
            </LiquidGlass>
          </div>
        </section>

        {/* 4. Interactive Button Variants */}
        <section aria-labelledby="ds-buttons">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>04 · Buttons, Badges &amp; Telemetry Arcs</span>
          </p>
          <h2 id="ds-buttons" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            Default, hover, focus, active, disabled, and loading states.
          </h2>

          <LiquidGlass depth={2} className="mt-[var(--space-24)] space-y-[var(--space-24)] p-[var(--space-24)] sm:p-[var(--space-32)]">
            <div className="flex flex-wrap items-center gap-[var(--space-12)]">
              <MagneticButton variant="primary">Primary Action</MagneticButton>
              <MagneticButton variant="secondary">Secondary Outline</MagneticButton>
              <MagneticButton variant="ghost">Ghost Underline</MagneticButton>
              <MagneticButton variant="primary" loading>
                Provisioning...
              </MagneticButton>
              <MagneticButton variant="secondary" disabled>
                Disabled State
              </MagneticButton>
            </div>

            <div className="flex flex-wrap items-center gap-[var(--space-24)] border-t border-[var(--surface-line)] pt-[var(--space-24)]">
              <StatusBadge kind="live" />
              <StatusBadge kind="featured" />
              <StatusBadge kind="showcase" />
              <div className="rounded-[var(--radius-card)] border border-[var(--surface-line)] bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)]">
                <MetricArc value="99.999%" label="SRT Uptime" progress={0.99} />
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--surface-line)] bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)]">
                <MetricArc value="50K+" label="Subtitle Hours" progress={0.88} />
              </div>
            </div>
          </LiquidGlass>
        </section>

        {/* 5. Form Field States & Toast Banners */}
        <section aria-labelledby="ds-forms">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>05 · Underline Inputs &amp; Feedback</span>
          </p>
          <h2 id="ds-forms" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            All input states: default, filled, validation error, and disabled.
          </h2>

          <div className="mt-[var(--space-24)] grid grid-cols-1 gap-[var(--space-24)] lg:grid-cols-3">
            <GlassInput
              id="ds-input-default"
              label="Stream Channel Identifier"
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
              hint="Click to inspect teal focus underline."
            />
            <GlassInput
              id="ds-input-error"
              label="Broadcast Contact Email"
              value={errorInput}
              onChange={(e) => setErrorInput(e.target.value)}
              error="Please supply a valid corporate domain email."
            />
            <GlassInput
              id="ds-input-disabled"
              label="Hardware Allocation Key"
              value="EBOX-LOCKED-NODE-08"
              disabled
              onChange={() => {}}
              hint="Read-only hardware lease token."
            />
          </div>

          <div className="mt-[var(--space-24)] grid grid-cols-1 gap-[var(--space-16)] lg:grid-cols-2">
            <ToastBanner
              tone="signal"
              title="SRT Signal Verified"
              description="Node synchronization latency 18 ms across Mumbai and Singapore hubs."
            />
            <ToastBanner
              tone="neutral"
              title="Live Watermark Insertion Window"
              description="EBox unit EBOX-SG-14 ready for regional affiliate cut-in."
              action={
                <MagneticButton variant="secondary" size="sm" onClick={() => setModalOpen(true)}>
                  Open GlassModal Demo
                </MagneticButton>
              }
            />
          </div>
        </section>

        {/* 6. Roundabout Dial + Spotlight Card + Before/After Slider */}
        <section data-reveal aria-labelledby="ds-complex">
          <p className={`${eyebrowClass} flex items-center gap-[var(--space-8)]`}>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--surface-accent)]"
            />
            <span>06 · Signature Interactive Components</span>
          </p>
          <h2 id="ds-complex" className="type-h2 mt-[var(--space-12)] text-[var(--surface-text)]">
            360° Roundabout Dial, Spotlight Card &amp; Comparison Slider.
          </h2>

          <div className="mt-[var(--space-24)] grid grid-cols-1 items-center gap-[var(--space-32)] lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <RoundaboutDial
                products={SOFTWARE_PRODUCTS}
                selectedId={dialId}
                onSelect={(p) => setDialId(p.id)}
                size={320}
              />
            </div>

            <div className="space-y-[var(--space-24)] lg:col-span-7">
              <SpotlightCard featured className="p-[var(--space-24)]">
                <div className="type-mono text-[var(--accent)]">Spotlight Bento Card</div>
                <h3 className="type-h3 mt-[var(--space-8)] text-[var(--text-on-dark)]">
                  Cursor-reactive 3D tilt &amp; subtle spotlight sheen
                </h3>
                <p className="type-small mt-[var(--space-8)] text-[var(--text-on-dark-muted)]">
                  Move pointer across this surface to inspect subtle tilt and hairline border
                  highlights.
                </p>
              </SpotlightCard>

              <BeforeAfterSlider
                value={sliderPct}
                onChange={setSliderPct}
                leftLabel="ORIGINAL L-BAND"
                rightLabel="AI INPRINTED CLEAN FRAME"
                renderLeft={
                  <div className="relative h-full w-full">
                    <img
                      src={ASSETS.inprintingArena}
                      alt="Broadcast post-production suite showing AI video inpainting source feed"
                      className="h-full w-full object-cover"
                    />
                  </div>
                }
                renderRight={
                  <div className="relative h-full w-full">
                    <img
                      src={ASSETS.inprintingArena}
                      alt="Broadcast post-production suite showing clean reconstructed regional frame"
                      className="h-full w-full object-cover brightness-110"
                    />
                  </div>
                }
              />
            </div>
          </div>
        </section>
      </div>

      {/* Live GlassModal Sample */}
      <GlassModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        titleId="ds-modal-sample"
        maxWidthClass="max-w-lg"
        header={
          <div>
            <span className="type-mono text-[var(--accent)]">OVERLAY · GLASS MODAL</span>
            <h3 id="ds-modal-sample" className="type-h3 mt-[var(--space-4)] text-[var(--text-on-dark)]">
              Modal Elevation Specimen
            </h3>
          </div>
        }
      >
        <p className="type-body text-[var(--text-on-dark-muted)]">
          GlassModal combines a dimmed blurred backdrop, Escape keyboard dismissal, sticky
          header contrast, and 6px dark surface framing.
        </p>
        <div className="mt-[var(--space-24)] flex justify-end">
          <MagneticButton variant="primary" size="sm" onClick={() => setModalOpen(false)}>
            Close Specimen
          </MagneticButton>
        </div>
      </GlassModal>
    </div>
  );
}
