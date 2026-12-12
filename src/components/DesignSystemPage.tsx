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
  { name: '--void', hex: '#141414', role: 'Obsidian Void Surface (60%)', swatch: 'bg-[#141414]' },
  { name: '--abyss', hex: '#161616', role: 'Section Surface', swatch: 'bg-[#161616]' },
  { name: '--surface-dark', hex: '#1A1A1A', role: 'Elevated Technical Panel (30%)', swatch: 'bg-[#1A1A1A]' },
  { name: '--pulse', hex: '#2EF2C0', role: 'Pulse Teal Signal (Primary)', swatch: 'bg-[#2EF2C0]' },
  { name: '--cobalt', hex: '#4C7DFF', role: 'Cobalt Signal (Analogous)', swatch: 'bg-[#4C7DFF]' },
  { name: '--ion', hex: '#8A7CFF', role: 'Ion Violet (Gradients Only)', swatch: 'bg-[#8A7CFF]' },
  { name: '--ember', hex: '#FF8A3D', role: 'Ember Live (<2% Focal Accent)', swatch: 'bg-[#FF8A3D]' },
  { name: '--paper', hex: '#EFECE6', role: 'Warm Editorial Paper', swatch: 'bg-[#EFECE6]' },
  { name: '--paper-alt', hex: '#E4E0D8', role: 'Paper Hover Surface', swatch: 'bg-[#E4E0D8]' },
];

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

  return (
    <div
      ref={pageRef}
      className="min-h-screen bg-[var(--void)] pb-16 pt-24 text-[var(--text-hi)] lg:pb-24 lg:pt-28"
    >
      <div className="mx-auto max-w-[1440px] space-y-16 px-5 sm:px-8">
        {/* Header Bar */}
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--line)] pb-8 lg:flex-row lg:items-end">
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg px-1 font-mono text-xs uppercase tracking-wider text-[var(--text-lo)] transition-colors hover:text-[var(--pulse)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--pulse)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Back to Portal</span>
            </button>
            <h1
              className="mt-4 font-display font-bold tracking-tight text-[var(--text-hi)]"
              style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.4rem)', lineHeight: 1.05 }}
            >
              Signal in the{' '}
              <span className="font-editorial text-signal-spectrum font-normal">
                Dark
              </span>{' '}
              Design System
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-lo)]">
              Interactive architecture reference for Digital Roundabout&apos;s DRPulse 360 and
              d-Kagaz platforms. Every token, Liquid Glass elevation depth, and UI component state
              rendered live.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <MagneticButton
              variant="secondary"
              size="sm"
              onClick={onToggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[var(--ember)]" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-[var(--cobalt)]" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? 'Preview Light Theme' : 'Return to Dark Void'}</span>
            </MagneticButton>

            <MagneticButton variant="primary" size="sm" onClick={onOpenCommandPalette}>
              <Command className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open Palette (⌘K)</span>
            </MagneticButton>
          </div>
        </div>

        {/* 1. Color System (60-30-10) & Signature Spectrum */}
        <section aria-labelledby="ds-colors">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            01 · Colour Theory &amp; Tokens
          </p>
          <h2 id="ds-colors" className="mt-2 font-display text-2xl font-bold">
            Analogous cool core + complementary ember restraint (60-30-10).
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {COLOR_TOKENS.map((t) => (
              <LiquidGlass key={t.name} depth={1} className="rounded-xl p-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`h-12 w-12 shrink-0 rounded-xl border border-[var(--line-strong)] ${t.swatch}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="font-mono text-xs font-semibold text-[var(--text-hi)]">
                      {t.name} · {t.hex}
                    </div>
                    <div className="mt-0.5 truncate text-xs text-[var(--text-lo)]">{t.role}</div>
                  </div>
                </div>
              </LiquidGlass>
            ))}
          </div>

          <LiquidGlass depth={1} spectrumBorder className="mt-4 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="break-words font-mono text-xs font-semibold text-[var(--text-hi)]">
                  --signal-spectrum: linear-gradient(120deg, #2EF2C0 0%, #4C7DFF 55%, #8A7CFF 100%)
                </div>
                <div className="mt-0.5 text-xs text-[var(--text-lo)]">
                  Used strictly on thin hairlines, rim lights, typography highlights, and GPU particles.
                </div>
              </div>
              <div
                className="h-2 w-48 rounded-full"
                style={{ background: 'var(--signal-spectrum)' }}
                aria-hidden="true"
              />
            </div>
          </LiquidGlass>
        </section>

        <PulseDivider />

        {/* 2. Typography Hierarchy */}
        <section data-reveal aria-labelledby="ds-typo">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            02 · Editorial + Technical Typography
          </p>
          <h2 id="ds-typo" className="mt-2 font-display text-2xl font-bold">
            Inter Tight Display &amp; Body · JetBrains Mono Telemetry
          </h2>

          <LiquidGlass depth={2} className="mt-6 space-y-6 rounded-2xl p-6 sm:p-8">
            <div>
              <div className="font-mono text-[11px] text-[var(--text-lo)]">
                Display Grotesque + Editorial Italic Accent
              </div>
              <p className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
                Broadcast infrastructure built for{' '}
                <span className="font-editorial text-signal-spectrum font-normal">
                  everywhere
                </span>{' '}
                at 99.999%.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-6 border-t border-[var(--line)] pt-6 sm:grid-cols-2">
              <div>
                <div className="font-mono text-[11px] text-[var(--text-lo)]">
                  UI / Body Copy (Inter Tight)
                </div>
                <p className="mt-2 text-base leading-relaxed text-[var(--text-hi)]">
                  Quiet precision controls, WCAG AA contrast across dark obsidian and warm paper,
                  built for high-focus studio engineering workflows.
                </p>
              </div>
              <div>
                <div className="font-mono text-[11px] text-[var(--text-lo)]">
                  Telemetry &amp; Timecode (JetBrains Mono · tabular-nums)
                </div>
                <p className="mt-2 font-mono text-lg tabular-nums text-[var(--pulse)]">
                  00:08:12.400 → 14.2 CPS · 50K+ HRS · EBOX-RT-99.999%
                </p>
              </div>
            </div>
          </LiquidGlass>
        </section>

        {/* 3. Liquid Glass Depths & Materials */}
        <section data-reveal aria-labelledby="ds-glass">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            03 · Liquid Glass Elevation Depths
          </p>
          <h2 id="ds-glass" className="mt-2 font-display text-2xl font-bold">
            Translucent blur, top-left specular rim, edge refraction, and WebGL solid fallback.
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <LiquidGlass depth={1} className="rounded-2xl p-5">
              <Layers className="h-5 w-5 text-[var(--pulse)]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold">Depth 1 · Nav &amp; Chips</h3>
              <p className="mt-1.5 text-xs text-[var(--text-lo)]">
                18px blur, subtle sheen, floating navigation pills and compact chips.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={2} spectrumBorder refract className="rounded-2xl p-5">
              <Radio className="h-5 w-5 text-[var(--cobalt)]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold">Depth 2 · Refractive Card</h3>
              <p className="mt-1.5 text-xs text-[var(--text-lo)]">
                24px blur + Signal Spectrum rim + subtle edge SVG displacement filter.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={3} spectrumBorder className="rounded-2xl p-5">
              <Command className="h-5 w-5 text-[var(--ion)]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold">Depth 3 · Command &amp; Modal</h3>
              <p className="mt-1.5 text-xs text-[var(--text-lo)]">
                34px blur &amp; higher contrast for modals and keyboard command palettes.
              </p>
            </LiquidGlass>

            <LiquidGlass depth={2} overWebgl className="rounded-2xl p-5">
              <Sun className="h-5 w-5 text-[var(--ember)]" aria-hidden="true" />
              <h3 className="mt-3 font-display text-base font-bold text-[#EEF2FF]">
                Over-WebGL Solid
              </h3>
              <p className="mt-1.5 text-xs text-[#8E97B5]">
                Zero backdrop-filter so live Three.js canvases never flicker or drop frames.
              </p>
            </LiquidGlass>
          </div>
        </section>

        {/* 4. Interactive Button Variants & All 6 States */}
        <section aria-labelledby="ds-buttons">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            04 · Buttons, Badges &amp; Telemetry Arcs
          </p>
          <h2 id="ds-buttons" className="mt-2 font-display text-2xl font-bold">
            Default, hover, focus, active, disabled, and loading states.
          </h2>

          <LiquidGlass depth={2} className="mt-6 space-y-6 rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-3.5">
              <MagneticButton variant="primary">Primary Aqua</MagneticButton>
              <MagneticButton variant="ember">Ember Focal CTA</MagneticButton>
              <MagneticButton variant="secondary">Secondary Glass</MagneticButton>
              <MagneticButton variant="ghost">Ghost Underline</MagneticButton>
              <MagneticButton variant="primary" loading>
                Provisioning...
              </MagneticButton>
              <MagneticButton variant="secondary" disabled>
                Disabled State
              </MagneticButton>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-[var(--line)] pt-6">
              <StatusBadge kind="live" />
              <StatusBadge kind="featured" />
              <StatusBadge kind="showcase" />
              <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/45 px-4 py-2.5">
                <MetricArc value="99.999%" label="SRT Uptime" progress={0.99} />
              </div>
              <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/45 px-4 py-2.5">
                <MetricArc value="50K+" label="Subtitle Hours" progress={0.88} accent="cobalt" />
              </div>
            </div>
          </LiquidGlass>
        </section>

        {/* 5. Form Field States & Toast Banners */}
        <section aria-labelledby="ds-forms">
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            05 · Floating-Label Inputs &amp; Feedback
          </p>
          <h2 id="ds-forms" className="mt-2 font-display text-2xl font-bold">
            All input states: default, filled, validation error, and disabled.
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
            <GlassInput
              id="ds-input-default"
              label="Stream Channel Identifier"
              value={sampleInput}
              onChange={(e) => setSampleInput(e.target.value)}
              hint="Click to inspect aqua focus underline."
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

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ToastBanner
              tone="signal"
              title="SRT Signal Verified"
              description="Node synchronization latency 18 ms across Mumbai and Singapore hubs."
            />
            <ToastBanner
              tone="ember"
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
          <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
            06 · Signature Interactive Components
          </p>
          <h2 id="ds-complex" className="mt-2 font-display text-2xl font-bold">
            360° Roundabout Dial, Spotlight Card &amp; Refracting Comparison Slider.
          </h2>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="flex justify-center lg:col-span-5">
              <RoundaboutDial
                products={SOFTWARE_PRODUCTS}
                selectedId={dialId}
                onSelect={(p) => setDialId(p.id)}
                size={320}
              />
            </div>

            <div className="space-y-5 lg:col-span-7">
              <SpotlightCard featured className="p-6">
                <div className="font-mono text-xs text-[var(--pulse)]">Spotlight Bento Card</div>
                <h3 className="mt-2 font-display text-xl font-bold">
                  Cursor-reactive 3D tilt &amp; Liquid Glass spotlight sheen
                </h3>
                <p className="mt-1.5 text-sm text-[var(--text-lo)]">
                  Move pointer across this surface to inspect subtle 4.5-degree tilt and Signal
                  Spectrum border highlights.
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
                    <div className="absolute bottom-3 left-3 rounded bg-black/75 px-3 py-1 font-mono text-xs text-[var(--ember)]">
                      Static Sponsor Graphic
                    </div>
                  </div>
                }
                renderRight={
                  <div className="relative h-full w-full">
                    <img
                      src={ASSETS.inprintingArena}
                      alt="Broadcast post-production suite showing clean reconstructed regional frame"
                      className="h-full w-full object-cover brightness-110"
                    />
                    <div className="absolute bottom-3 right-3 rounded bg-black/75 px-3 py-1 font-mono text-xs text-[var(--pulse)]">
                      Clean Reconstructed Frame
                    </div>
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
            <span className="font-mono text-xs text-[var(--pulse)]">DEPTH 3 · GLASS MODAL</span>
            <h3 id="ds-modal-sample" className="mt-1 font-display text-xl font-bold">
              Modal Elevation Specimen
            </h3>
          </div>
        }
      >
        <p className="text-sm leading-relaxed text-[var(--text-lo)]">
          GlassModal combines a dimmed blurred backdrop, Escape keyboard dismissal, sticky
          header contrast, and elevation depth-3 translucent refraction.
        </p>
        <div className="mt-6 flex justify-end">
          <MagneticButton variant="primary" size="sm" onClick={() => setModalOpen(false)}>
            Close Specimen
          </MagneticButton>
        </div>
      </GlassModal>
    </div>
  );
}
