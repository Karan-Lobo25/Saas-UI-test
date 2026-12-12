import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Eraser,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  PenTool,
  Play,
  RotateCcw,
  Tablet,
} from 'lucide-react';
import {
  ASSETS,
  DKAGAZ_AVAILABILITY,
  DKAGAZ_SPECS,
  KLOUD_NOTE_FEATURES,
} from '../data/catalog';
import { useRevealOnce } from '../utils/motion';
import { GlassModal } from './ds/GlassModal';
import { MagneticButton } from './ds/MagneticButton';
import { DKagazMark } from './Logos';
import { DKagaz3DViewport } from './three/DKagaz3DViewport';

interface ENoteViewProps {
  onBackToSoftware: () => void;
  onRequestDemo: (productName: string) => void;
}

type TemplateMode = 'grid' | 'ruled' | 'blank';
type PenToolMode = 'fineliner' | 'calligraphy' | 'eraser';

export function ENoteView({ onBackToSoftware, onRequestDemo }: ENoteViewProps) {
  const [heroMode, setHeroMode] = useState<'3d' | 'photo'>('3d');
  const [imgErr, setImgErr] = useState(false);
  const [walkthroughOpen, setWalkthroughOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useRevealOnce(containerRef);

  return (
    <div ref={containerRef} className="bg-[var(--paper)] text-[var(--ink)]">
      {/* Hardware Hero in calm E Ink Paper aesthetic */}
      <section className="relative border-b border-[#16161A]/12 pb-16 pt-24 lg:pb-24 lg:pt-28">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <button
            type="button"
            onClick={onBackToSoftware}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-[#16161A]/75 transition-colors hover:text-[#16161A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5FE0]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to DRPulse 360 Control Room</span>
          </button>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex items-center gap-3 text-sm font-medium text-[#16161A]/75">
                  <DKagazMark className="h-6 w-6 text-[#16161A]" />
                  <span>Digital Roundabout Hardware</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-xs text-[#2F5FE0]">
                    E-Note Platform
                  </span>
                </div>

                <h1
                  className="text-balance mt-5 font-display font-bold tracking-tight text-[#16161A]"
                  style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.5rem)', lineHeight: 1.06 }}
                >
                  d-Kagaz: Digital{' '}
                  <span className="font-editorial font-normal text-[#2F5FE0]">
                    paper
                  </span>{' '}
                  that lasts over four weeks.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#16161A]/75">
                  A 10.3-inch non-reflective Mobius E Ink tablet built without fragile glass,
                  paired with a battery-free Wacom 4,096 pressure-level stylus and the Kloud Note
                  software suite.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={DKAGAZ_AVAILABILITY.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-interactive inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] bg-[#16161A] px-5 py-3 text-sm font-semibold text-[#F4F1EA] hover:bg-[#2A2A32]"
                  >
                    <span>Order on Amazon Singapore</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setWalkthroughOpen(true)}
                    className="btn-interactive inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-[4px] border border-[#16161A]/20 bg-[#FAF8F3] px-5 py-3 text-sm font-medium text-[#16161A] hover:border-[#2F5FE0]"
                  >
                    <Play className="h-4 w-4 text-[#2F5FE0]" aria-hidden="true" />
                    <span>Watch Walkthrough</span>
                  </button>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-4 border-t border-[#16161A]/15 pt-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[#16161A]/15">
                <div className="sm:pr-4">
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#16161A]">
                    10.3&quot;
                  </div>
                  <div className="mt-1 text-xs text-[#16161A]/65">Plastic Mobius TFT</div>
                </div>
                <div className="sm:px-4">
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#16161A]">
                    &lt;400 g
                  </div>
                  <div className="mt-1 text-xs text-[#16161A]/65">Glass-free durability</div>
                </div>
                <div className="sm:pl-4">
                  <div className="font-mono text-2xl font-semibold tabular-nums text-[#16161A]">
                    4,096
                  </div>
                  <div className="mt-1 text-xs text-[#16161A]/65">Stylus pressure levels</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs text-[#16161A]/65">
                  Orbit 360° · Hover Stylus &amp; Explode Mobius Stack
                </span>
                <div className="inline-flex shrink-0 rounded-xl border border-[#16161A]/15 bg-[#FAF8F3] p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroMode('3d')}
                    className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5FE0] ${
                      heroMode === '3d'
                        ? 'bg-[#16161A] text-[#F4F1EA]'
                        : 'text-[#16161A]/70 hover:text-[#16161A]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D Hardware Stack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('photo')}
                    className={`inline-flex min-h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F5FE0] ${
                      heroMode === 'photo'
                        ? 'bg-[#16161A] text-[#F4F1EA]'
                        : 'text-[#16161A]/70 hover:text-[#16161A]'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Studio Photo</span>
                  </button>
                </div>
              </div>

              <div key={heroMode} className="animate-crossfade min-h-[400px] flex-1">
                {heroMode === '3d' ? (
                  <DKagaz3DViewport />
                ) : (
                  <div className="h-full min-h-[400px] overflow-hidden rounded-2xl border border-[#16161A]/15 bg-[#E8E4DA]">
                    {!imgErr ? (
                      <img
                        src={ASSETS.dKagazTablet}
                        alt="d-Kagaz 10.3-inch E Ink digital paper tablet and battery-free stylus"
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErr(true)}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-[#16161A]/60">
                        <Tablet className="h-12 w-12" aria-hidden="true" />
                        <span className="mt-3 text-sm">d-Kagaz 10.3&quot; Hardware</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Kloud Note Canvas & Mask Privacy Sandbox */}
      <section data-reveal className="border-b border-[#16161A]/12 bg-[#ECE8DD] py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="flex flex-col justify-between gap-4 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-mono text-xs text-[#2F5FE0]">
                01 · Kloud Note Studio
              </p>
              <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[#16161A]">
                Sketch in ink and test{' '}
                <span className="font-editorial font-normal text-[#2F5FE0]">
                  Mask
                </span>{' '}
                privacy hover reveal.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#16161A]/75">
              Draw directly on the E Ink canvas below, switch templates, or engage Mask Mode and
              hover to reveal hidden notes.
            </p>
          </div>

          <KloudNoteInteractivePad />
        </div>
      </section>

      {/* Hardware Specifications Matrix & Kloud Note Capabilities */}
      <section className="py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div data-reveal className="lg:col-span-5">
              <p className="font-mono text-xs text-[#2F5FE0]">
                02 · Hardware Specifications
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#16161A] sm:text-3xl">
                Engineered for zero-glare endurance.
              </h2>

              <dl className="mt-6 divide-y divide-[#16161A]/12 rounded-2xl border border-[#16161A]/15 bg-[#FAF8F3]">
                {DKAGAZ_SPECS.map((spec) => (
                  <div key={spec.label} className="px-5 py-4">
                    <dt className="font-mono text-xs font-medium text-[#16161A]/55">
                      {spec.label}
                    </dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-[#16161A]">
                      {spec.detail}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <MagneticButton
                  variant="ember"
                  className="w-full bg-[#16161A] text-[#F4F1EA] shadow-none hover:bg-[#2A2A32]"
                  onClick={() => onRequestDemo('d-Kagaz E-Note Enterprise Deployment')}
                >
                  Request Bulk / Enterprise Quote
                </MagneticButton>
              </div>
            </div>

            <div data-reveal className="lg:col-span-7">
              <p className="font-mono text-xs text-[#2F5FE0]">
                03 · Kloud Note Software Suite
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#16161A] sm:text-3xl">
                Annotation, privacy masking, and instant cloud sync.
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {KLOUD_NOTE_FEATURES.map((group) => (
                  <article
                    key={group.id}
                    className="card-interactive rounded-2xl border border-[#16161A]/15 bg-[#FAF8F3] p-6 hover:border-[#2F5FE0]/50"
                  >
                    <div className="font-mono text-xs text-[#2F5FE0]">{group.index}</div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#16161A]">
                      {group.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#16161A]/70">
                      {group.summary}
                    </p>
                    <ul className="mt-4 space-y-2 border-t border-[#16161A]/10 pt-4 text-sm text-[#16161A]/85">
                      {group.points.map((pt) => (
                        <li key={pt} className="leading-snug">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GlassModal Walkthrough */}
      <GlassModal
        open={walkthroughOpen}
        onClose={() => setWalkthroughOpen(false)}
        titleId="kagaz-walkthrough-title"
        maxWidthClass="max-w-2xl"
        header={
          <div>
            <h3
              id="kagaz-walkthrough-title"
              className="font-display text-xl font-bold text-[var(--text-hi)]"
            >
              d-Kagaz &amp; Kloud Note Walkthrough
            </h3>
            <p className="mt-1 font-mono text-xs text-[var(--text-lo)]">
              Reference Video ID: {DKAGAZ_AVAILABILITY.youtubeId}
            </p>
          </div>
        }
      >
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-[var(--text-hi)]">
            Inspect the official d-Kagaz hardware walkthrough showcasing 4,096-level Wacom writing
            latency, over 30 built-in note templates, stylus-hover Mask privacy mode, QR code
            mobile syncing, and direct screen casting.
          </p>
          <div className="flex flex-wrap gap-3">
            <a
              href={DKAGAZ_AVAILABILITY.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--pulse)] px-4 py-2.5 text-xs font-semibold text-[var(--pulse-ink)] hover:brightness-110"
            >
              <span>Watch Walkthrough on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={DKAGAZ_AVAILABILITY.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--line-strong)] px-4 py-2.5 text-xs font-medium text-[var(--text-hi)] hover:border-[var(--pulse)]"
            >
              <span>View Amazon Singapore Listing</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </GlassModal>
    </div>
  );
}

function KloudNoteInteractivePad() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const [template, setTemplate] = useState<TemplateMode>('grid');
  const [tool, setTool] = useState<PenToolMode>('fineliner');
  const [masked, setMasked] = useState(false);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number } | null>(null);

  const seedSampleNotes = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = '#16161A';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(48, 72);
    ctx.lineTo(240, 72);
    ctx.stroke();

    ctx.font = '600 18px "Inter Tight", sans-serif';
    ctx.fillStyle = '#16161A';
    ctx.fillText('d-Kagaz · Kloud Note Architecture Notes', 48, 56);

    ctx.font = '400 14px "Inter Tight", sans-serif';
    ctx.fillStyle = '#3F3F46';
    ctx.fillText('• 10.3" Mobius TFT with zero power draw while reading', 48, 114);
    ctx.fillText('• Toggle Mask Privacy Mode above & hover to peek', 48, 142);

    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2F5FE0';
    ctx.moveTo(48, 210);
    ctx.bezierCurveTo(140, 150, 210, 270, 320, 195);
    ctx.bezierCurveTo(400, 145, 480, 245, 580, 185);
    ctx.stroke();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    seedSampleNotes(ctx, canvas.width, canvas.height);
  }, []);

  const getPointerCoords = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (masked) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const { x, y } = getPointerCoords(event);
    isDrawingRef.current = true;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setHoverPos({ x: event.clientX - rect.left, y: event.clientY - rect.top });

    if (!isDrawingRef.current || masked) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const { x, y } = getPointerCoords(event);

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = 18;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = '#16161A';
      ctx.lineWidth = tool === 'calligraphy' ? 4 : 2;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = false;
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  };

  const handleRestoreSample = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    ctx.globalCompositeOperation = 'source-over';
    seedSampleNotes(ctx, canvas.width, canvas.height);
  };

  const backgroundPattern =
    template === 'grid'
      ? {
          backgroundImage:
            'linear-gradient(to right, rgba(22,22,26,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(22,22,26,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }
      : template === 'ruled'
        ? {
            backgroundImage: 'linear-gradient(to bottom, rgba(22,22,26,0.11) 1px, transparent 1px)',
            backgroundSize: '100% 28px',
          }
        : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border border-[#16161A]/15 bg-[#FAF8F3] shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#16161A]/12 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTool('fineliner')}
            aria-pressed={tool === 'fineliner'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tool === 'fineliner'
                ? 'bg-[#16161A] text-[#F4F1EA]'
                : 'border border-[#16161A]/15 text-[#16161A]/80 hover:bg-[#16161A]/5'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fineliner</span>
          </button>

          <button
            type="button"
            onClick={() => setTool('calligraphy')}
            aria-pressed={tool === 'calligraphy'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tool === 'calligraphy'
                ? 'bg-[#16161A] text-[#F4F1EA]'
                : 'border border-[#16161A]/15 text-[#16161A]/80 hover:bg-[#16161A]/5'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bold Pen</span>
          </button>

          <button
            type="button"
            onClick={() => setTool('eraser')}
            aria-pressed={tool === 'eraser'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tool === 'eraser'
                ? 'bg-[#16161A] text-[#F4F1EA]'
                : 'border border-[#16161A]/15 text-[#16161A]/80 hover:bg-[#16161A]/5'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Eraser</span>
          </button>

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-[#16161A]/15" />

          {(['grid', 'ruled', 'blank'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTemplate(mode)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                template === mode
                  ? 'bg-[#2F5FE0] text-white'
                  : 'text-[#16161A]/65 hover:bg-[#16161A]/5'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMasked((prev) => !prev)}
            aria-pressed={masked}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
              masked
                ? 'bg-[#FF8A3D] text-[#16161A] hover:brightness-105'
                : 'border border-[#16161A]/20 text-[#16161A] hover:bg-[#16161A]/5'
            }`}
          >
            {masked ? (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{masked ? 'Mask Active (Hover to Reveal)' : 'Enable Mask Privacy'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#16161A]/15 px-3 py-1.5 text-xs font-medium text-[#16161A]/80 hover:bg-[#16161A]/5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Sample</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-[#16161A]/15 px-3 py-1.5 text-xs font-medium text-[#16161A]/80 hover:bg-[#16161A]/5"
          >
            Clear Page
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div
          style={backgroundPattern}
          onMouseLeave={() => setHoverPos(null)}
          className="relative overflow-hidden rounded-xl border border-[#16161A]/20 bg-[#F4F1EA] shadow-inner"
        >
          <canvas
            ref={canvasRef}
            width={1080}
            height={320}
            data-testid="kloud-note-canvas"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className={`block h-[260px] w-full touch-none sm:h-[320px] ${
              masked ? 'cursor-crosshair' : 'cursor-pointer'
            }`}
          />

          {masked && (
            <div
              aria-label="Mask privacy veil active; hover pointer to reveal notes underneath"
              style={{
                background: hoverPos
                  ? `radial-gradient(circle 90px at ${hoverPos.x}px ${hoverPos.y}px, rgba(244,241,234,0) 0%, rgba(226,222,211,0.97) 75%, rgba(226,222,211,0.99) 100%)`
                  : 'rgba(226,222,211,0.98)',
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-150"
            >
              {!hoverPos && (
                <div className="rounded-lg border border-[#16161A]/25 bg-[#F4F1EA]/95 px-4 py-2 text-xs font-medium text-[#16161A]">
                  Page Masked: hover pointer above the surface to reveal hidden notes
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
