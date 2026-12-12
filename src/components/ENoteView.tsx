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
import { DKagazMark } from './Logos';
import { DKagaz3DViewport } from './three/DKagaz3DViewport';
import { SpotlightSurface } from './ui/InteractivePrimitives';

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

  return (
    <div className="bg-[#07090D] text-white">
      {/* Hardware Hero with 3D Interactive Stack */}
      <section className="border-b border-white/10 py-10 lg:py-16">
        <div className="mx-auto max-w-[1280px] px-6">
          <button
            type="button"
            onClick={onBackToSoftware}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-300 transition-colors hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Software Solutions</span>
          </button>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="flex items-center gap-3 text-sm font-medium text-slate-300">
                  <DKagazMark className="h-6 w-6 text-white" />
                  <span>Digital Roundabout Hardware</span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-[#93C5FD]">E-Note Platform</span>
                </div>

                <h1
                  className="text-balance mt-5 font-display font-semibold tracking-tight text-white"
                  style={{ fontSize: 'clamp(2.2rem, 3.8vw, 3.5rem)', lineHeight: 1.07 }}
                >
                  d-Kagaz: Digital paper that writes like ink and lasts over four weeks.
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300">
                  A 10.3-inch non-reflective Mobius E Ink tablet built without fragile glass,
                  paired with a battery-free Wacom 4,096 pressure-level stylus and the Kloud Note
                  software suite.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <a
                    href={DKAGAZ_AVAILABILITY.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1D4ED8]"
                  >
                    <span>Order on Amazon Singapore</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setWalkthroughOpen(true)}
                    className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-white/[0.08]"
                  >
                    <Play className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    <span>Watch Walkthrough</span>
                  </button>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-3 divide-x divide-white/10 border-t border-white/10 pt-6">
                <div className="pr-4">
                  <div className="font-mono text-2xl font-medium tabular-nums text-white">10.3&quot;</div>
                  <div className="mt-1 text-xs text-slate-400">Plastic Mobius TFT</div>
                </div>
                <div className="px-4">
                  <div className="font-mono text-2xl font-medium tabular-nums text-white">&lt;400 g</div>
                  <div className="mt-1 text-xs text-slate-400">Glass-free durability</div>
                </div>
                <div className="pl-4">
                  <div className="font-mono text-2xl font-medium tabular-nums text-white">4,096</div>
                  <div className="mt-1 text-xs text-slate-400">Stylus pressure levels</div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 lg:col-span-7">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-slate-400">
                  Orbit 360° · Explode Mobius E Ink Stack
                </span>
                <div className="inline-flex rounded-lg border border-white/10 bg-[#0E121A] p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroMode('3d')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      heroMode === '3d' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D Hardware Stack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('photo')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                      heroMode === 'photo' ? 'bg-[#2563EB] text-white' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Studio Photo</span>
                  </button>
                </div>
              </div>

              <div className="min-h-[400px] flex-1">
                {heroMode === '3d' ? (
                  <DKagaz3DViewport />
                ) : (
                  <div className="h-full min-h-[400px] overflow-hidden rounded-2xl border border-white/10 bg-[#0E121A]">
                    {!imgErr ? (
                      <img
                        src={ASSETS.dKagazTablet}
                        alt="d-Kagaz 10.3-inch E Ink digital paper tablet and battery-free stylus"
                        referrerPolicy="no-referrer"
                        onError={() => setImgErr(true)}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-slate-400">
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
      <section className="border-b border-white/10 bg-[#0B0E14] py-20">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="flex flex-col justify-between gap-4 pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-medium text-[#60A5FA]">01. Interactive Kloud Note Studio</p>
              <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-white">
                Experience E Ink sketching and Mask privacy hover reveal.
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              Draw directly on the paper-matte E Ink canvas below, switch templates, or engage Mask
              Mode and hover your pointer to reveal hidden strokes beneath.
            </p>
          </div>

          <KloudNoteInteractivePad />
        </div>
      </section>

      {/* Hardware Specifications Matrix & Kloud Note Capabilities */}
      <section className="py-20">
        <div className="mx-auto max-w-[1280px] px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            {/* Left: Hardware Spec Table */}
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#60A5FA]">02. Hardware Specifications</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Engineered for zero-glare endurance.
              </h2>

              <dl className="mt-6 divide-y divide-white/10 rounded-xl border border-white/10 bg-[#0E121A]">
                {DKAGAZ_SPECS.map((spec) => (
                  <div key={spec.label} className="px-5 py-4">
                    <dt className="font-mono text-xs font-medium text-slate-400">{spec.label}</dt>
                    <dd className="mt-1.5 text-sm leading-relaxed text-white">{spec.detail}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-6">
                <button
                  type="button"
                  onClick={() => onRequestDemo('d-Kagaz E-Note Enterprise Deployment')}
                  className="w-full rounded-lg border border-white/15 bg-white/[0.03] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
                >
                  Request Bulk / Enterprise Quote
                </button>
              </div>
            </div>

            {/* Right: Kloud Note Software Suite with SpotlightSurface */}
            <div className="lg:col-span-7">
              <p className="text-sm font-medium text-[#60A5FA]">03. Kloud Note Software Suite</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Annotation, privacy masking, and instant cloud sync.
              </h2>

              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {KLOUD_NOTE_FEATURES.map((group) => (
                  <div
                    key={group.id}
                    className="rounded-xl border border-white/10 bg-[#0E121A]"
                  >
                    <SpotlightSurface className="h-full rounded-xl p-6">
                      <div>
                        <div className="font-mono text-xs text-slate-400">{group.index}</div>
                        <h3 className="mt-2 font-display text-lg font-semibold text-white">
                          {group.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-slate-400">{group.summary}</p>
                        <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm text-slate-300">
                          {group.points.map((pt) => (
                            <li key={pt} className="leading-snug">
                              {pt}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </SpotlightSurface>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Walkthrough Modal */}
      {walkthroughOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="kagaz-walkthrough-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setWalkthroughOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0E121A] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 id="kagaz-walkthrough-title" className="font-display text-xl font-semibold text-white">
                  d-Kagaz &amp; Kloud Note Walkthrough
                </h3>
                <p className="mt-1 font-mono text-xs text-slate-400">
                  Reference Video ID: {DKAGAZ_AVAILABILITY.youtubeId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWalkthroughOpen(false)}
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/10"
              >
                Close
              </button>
            </div>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#090C11] p-6">
              <p className="text-sm leading-relaxed text-slate-300">
                Inspect the official d-Kagaz hardware walkthrough showcasing 4,096-level Wacom
                writing latency, over 30 built-in note templates, stylus-hover Mask privacy mode,
                QR code mobile syncing, and direct screen casting.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={DKAGAZ_AVAILABILITY.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#1D4ED8]"
                >
                  <span>Watch Walkthrough on YouTube</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={DKAGAZ_AVAILABILITY.amazonUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-medium text-white hover:bg-white/5"
                >
                  <span>View Amazon Singapore Listing</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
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
    ctx.strokeStyle = '#18181B';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(48, 72);
    ctx.lineTo(240, 72);
    ctx.stroke();

    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#18181B';
    ctx.fillText('d-Kagaz · Kloud Note Architecture Notes', 48, 56);

    ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#3F3F46';
    ctx.fillText('• 10.3" Mobius TFT — zero power draw while reading', 48, 114);
    ctx.fillText('• Toggle Mask Privacy Mode above & hover to peek', 48, 142);

    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#2563EB';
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
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = tool === 'calligraphy' ? 4 : 2;
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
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
            'linear-gradient(to right, rgba(24,24,27,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(24,24,27,0.08) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }
      : template === 'ruled'
        ? {
            backgroundImage: 'linear-gradient(to bottom, rgba(24,24,27,0.11) 1px, transparent 1px)',
            backgroundSize: '100% 28px',
          }
        : undefined;

  return (
    <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0E121A]">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTool('fineliner')}
            aria-pressed={tool === 'fineliner'}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              tool === 'fineliner'
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 text-slate-300 hover:bg-white/5'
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
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 text-slate-300 hover:bg-white/5'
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
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 text-slate-300 hover:bg-white/5'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Eraser</span>
          </button>

          <span aria-hidden="true" className="mx-1 h-4 w-px bg-white/10" />

          {(['grid', 'ruled', 'blank'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTemplate(mode)}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition-colors ${
                template === mode
                  ? 'bg-white/15 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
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
                ? 'bg-amber-400 text-black hover:bg-amber-300'
                : 'border border-white/15 text-white hover:bg-white/5'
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Sample</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5"
          >
            Clear Page
          </button>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <div
          style={backgroundPattern}
          onMouseLeave={() => setHoverPos(null)}
          className="relative overflow-hidden rounded-xl border border-stone-300 bg-[#F3F2EC] shadow-inner"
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
                  ? `radial-gradient(circle 90px at ${hoverPos.x}px ${hoverPos.y}px, rgba(243,242,236,0) 0%, rgba(226,224,214,0.97) 75%, rgba(226,224,214,0.99) 100%)`
                  : 'rgba(226,224,214,0.98)',
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center transition-opacity duration-150"
            >
              {!hoverPos && (
                <div className="rounded-lg border border-stone-400/60 bg-[#F3F2EC]/95 px-4 py-2 text-xs font-medium text-stone-800">
                  Page Masked — Hover pointer above the surface to reveal hidden notes
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
