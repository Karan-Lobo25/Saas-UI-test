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
    <div ref={containerRef} className="bg-[var(--paper)] text-[var(--text-on-light)]">
      {/* Hardware Hero in calm E Ink Paper aesthetic */}
      <section className="section-shell section-light border-b border-[var(--line-light)] pb-[var(--space-64)] pt-[var(--space-96)] lg:pb-[var(--space-96)] lg:pt-[var(--space-128)]">
        <div className="container-grid">
          <button
            type="button"
            onClick={onBackToSoftware}
            className="type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-8)] text-[var(--text-on-light-muted)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:text-[var(--text-on-light)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to DRPulse 360 Control Room</span>
          </button>

          <div className="mt-[var(--space-32)] grid grid-cols-1 items-stretch gap-[var(--space-32)] lg:grid-cols-12 lg:gap-[var(--space-48)]">
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <div className="type-mono flex flex-wrap items-center gap-[var(--space-12)] text-[var(--text-on-light-muted)]">
                  <DKagazMark className="h-6 w-6 text-[var(--text-on-light)]" />
                  <span>Digital Roundabout Hardware</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-[var(--space-8)] text-[var(--text-on-light)]">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-light)]"
                    />
                    E-Note Platform
                  </span>
                </div>

                <h1 className="type-display mt-[var(--space-24)] text-[var(--text-on-light)]">
                  d-Kagaz: Digital paper that lasts over four weeks.
                </h1>

                <p className="type-body mt-[var(--space-24)] text-[var(--text-on-light-muted)]">
                  A 10.3-inch non-reflective Mobius E Ink tablet built without fragile glass,
                  paired with a battery-free Wacom 4,096 pressure-level stylus and the Kloud Note
                  software suite.
                </p>

                <div className="mt-[var(--space-32)] flex flex-wrap items-center gap-[var(--space-12)]">
                  <a
                    href={DKAGAZ_AVAILABILITY.amazonUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-light"
                  >
                    <span>Order on Amazon Singapore</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => setWalkthroughOpen(true)}
                    className="btn-secondary-light"
                  >
                    <Play className="h-3.5 w-3.5 text-[var(--accent-light)]" aria-hidden="true" />
                    <span>Watch Walkthrough</span>
                  </button>
                </div>
              </div>

              <div className="mt-[var(--space-48)] grid grid-cols-1 gap-[var(--space-16)] border-t border-[var(--line-light)] pt-[var(--space-24)] sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-[var(--line-light)]">
                <div className="sm:pr-[var(--space-16)]">
                  <div className="type-h3 font-mono tabular-nums text-[var(--text-on-light)]">
                    10.3&quot;
                  </div>
                  <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-light-muted)]">
                    Plastic Mobius TFT
                  </div>
                </div>
                <div className="sm:px-[var(--space-16)]">
                  <div className="type-h3 font-mono tabular-nums text-[var(--text-on-light)]">
                    &lt;400 g
                  </div>
                  <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-light-muted)]">
                    Glass-free durability
                  </div>
                </div>
                <div className="sm:pl-[var(--space-16)]">
                  <div className="type-h3 font-mono tabular-nums text-[var(--text-on-light)]">
                    4,096
                  </div>
                  <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-light-muted)]">
                    Stylus pressure levels
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-[var(--space-12)] lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-8)]">
                <span className="type-mono text-[var(--text-on-light-muted)]">
                  Orbit 360° · Hover Stylus &amp; Explode Mobius Stack
                </span>
                <div className="inline-flex shrink-0 rounded-[var(--radius-btn)] border border-[var(--line-light-strong)] bg-[var(--paper)] p-[var(--space-4)]">
                  <button
                    type="button"
                    onClick={() => setHeroMode('3d')}
                    className={`type-mono inline-flex min-h-11 shrink-0 items-center gap-[var(--space-8)] whitespace-nowrap rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
                      heroMode === '3d'
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--text-on-light-muted)] hover:text-[var(--text-on-light)]'
                    }`}
                  >
                    <Box className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>3D Hardware Stack</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroMode('photo')}
                    className={`type-mono inline-flex min-h-11 shrink-0 items-center gap-[var(--space-8)] whitespace-nowrap rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
                      heroMode === 'photo'
                        ? 'bg-[var(--ink)] text-[var(--paper)]'
                        : 'text-[var(--text-on-light-muted)] hover:text-[var(--text-on-light)]'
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
                  <div className="mono-gallery-frame h-full min-h-[400px] overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-light-strong)] bg-[var(--ink)]">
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
                      <div className="flex h-full min-h-[400px] flex-col items-center justify-center text-[var(--text-on-dark-muted)]">
                        <Tablet className="h-12 w-12" aria-hidden="true" />
                        <span className="type-mono mt-[var(--space-12)]">
                          d-Kagaz 10.3&quot; Hardware
                        </span>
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
      <section data-reveal className="section-shell section-light section-rhythm border-b border-[var(--line-light)]">
        <div className="container-grid">
          <div className="flex flex-col justify-between gap-[var(--space-16)] pb-[var(--space-32)] lg:flex-row lg:items-end">
            <div>
              <p className="type-mono flex items-center gap-[var(--space-8)] text-[var(--text-on-light-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-light)]"
                />
                <span>01 · Kloud Note Studio</span>
              </p>
              <h2 className="type-h2 mt-[var(--space-12)] text-[var(--text-on-light)]">
                Sketch in ink and test Mask privacy hover reveal.
              </h2>
            </div>
            <p className="type-small max-w-md text-[var(--text-on-light-muted)]">
              Draw directly on the E Ink canvas below, switch templates, or engage Mask Mode and
              hover to reveal hidden notes.
            </p>
          </div>

          <KloudNoteInteractivePad />
        </div>
      </section>

      {/* Hardware Specifications Matrix & Kloud Note Capabilities */}
      <section className="section-shell section-light section-rhythm">
        <div className="container-grid">
          <div className="grid grid-cols-1 gap-[var(--space-48)] lg:grid-cols-12">
            <div data-reveal className="lg:col-span-5">
              <p className="type-mono flex items-center gap-[var(--space-8)] text-[var(--text-on-light-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-light)]"
                />
                <span>02 · Hardware Specifications</span>
              </p>
              <h2 className="type-h3 mt-[var(--space-12)] text-[var(--text-on-light)]">
                Engineered for zero-glare endurance.
              </h2>

              <dl className="card-surface-light mt-[var(--space-24)] divide-y divide-[var(--line-light)]">
                {DKAGAZ_SPECS.map((spec) => (
                  <div key={spec.label} className="px-[var(--space-24)] py-[var(--space-16)]">
                    <dt className="type-mono text-[var(--text-on-light-muted)]">
                      {spec.label}
                    </dt>
                    <dd className="type-small mt-[var(--space-8)] text-[var(--text-on-light)]">
                      {spec.detail}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-[var(--space-24)]">
                <MagneticButton
                  variant="primary"
                  className="btn-primary-light w-full"
                  onClick={() => onRequestDemo('d-Kagaz E-Note Enterprise Deployment')}
                >
                  Request Bulk / Enterprise Quote
                </MagneticButton>
              </div>
            </div>

            <div data-reveal className="lg:col-span-7">
              <p className="type-mono flex items-center gap-[var(--space-8)] text-[var(--text-on-light-muted)]">
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--accent-light)]"
                />
                <span>03 · Kloud Note Software Suite</span>
              </p>
              <h2 className="type-h3 mt-[var(--space-12)] text-[var(--text-on-light)]">
                Annotation, privacy masking, and instant cloud sync.
              </h2>

              <div className="mt-[var(--space-24)] grid grid-cols-1 gap-[var(--space-24)] sm:grid-cols-2">
                {KLOUD_NOTE_FEATURES.map((group) => (
                  <article
                    key={group.id}
                    className="card-surface-light card-interactive p-[var(--space-24)] hover:border-[var(--line-light-strong)]"
                  >
                    <div className="type-mono text-[var(--text-on-light-muted)]">{group.index}</div>
                    <h3 className="type-h3 mt-[var(--space-8)] text-[var(--text-on-light)]">
                      {group.title}
                    </h3>
                    <p className="type-small mt-[var(--space-8)] text-[var(--text-on-light-muted)]">
                      {group.summary}
                    </p>
                    <ul className="type-small mt-[var(--space-16)] space-y-[var(--space-8)] border-t border-[var(--line-light)] pt-[var(--space-16)] text-[var(--text-on-light)]">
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
              className="type-h3 text-[var(--text-on-dark)]"
            >
              d-Kagaz &amp; Kloud Note Walkthrough
            </h3>
            <p className="type-mono mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
              Reference Video ID: {DKAGAZ_AVAILABILITY.youtubeId}
            </p>
          </div>
        }
      >
        <div className="space-y-[var(--space-24)]">
          <p className="type-body text-[var(--text-on-dark)]">
            Inspect the official d-Kagaz hardware walkthrough showcasing 4,096-level Wacom writing
            latency, over 30 built-in note templates, stylus-hover Mask privacy mode, QR code
            mobile syncing, and direct screen casting.
          </p>
          <div className="flex flex-wrap gap-[var(--space-12)]">
            <a
              href={DKAGAZ_AVAILABILITY.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary-dark"
            >
              <span>Watch Walkthrough on YouTube</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <a
              href={DKAGAZ_AVAILABILITY.amazonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary-dark"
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
    ctx.strokeStyle = '#141414';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.moveTo(48, 72);
    ctx.lineTo(240, 72);
    ctx.stroke();

    ctx.font = '600 18px "Inter Tight", sans-serif';
    ctx.fillStyle = '#141414';
    ctx.fillText('d-Kagaz · Kloud Note Architecture Notes', 48, 56);

    ctx.font = '400 14px "Inter Tight", sans-serif';
    ctx.fillStyle = 'rgba(20, 20, 20, 0.68)';
    ctx.fillText('• 10.3" Mobius TFT with zero power draw while reading', 48, 114);
    ctx.fillText('• Toggle Mask Privacy Mode above & hover to peek', 48, 142);

    ctx.beginPath();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#0E8F70';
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
      ctx.strokeStyle = '#141414';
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
            'linear-gradient(to right, var(--line-light) 1px, transparent 1px), linear-gradient(to bottom, var(--line-light) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }
      : template === 'ruled'
        ? {
            backgroundImage: 'linear-gradient(to bottom, var(--line-light) 1px, transparent 1px)',
            backgroundSize: '100% 28px',
          }
        : undefined;

  return (
    <div className="card-surface-light overflow-hidden border-[var(--line-light-strong)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-16)] border-b border-[var(--line-light)] px-[var(--space-24)] py-[var(--space-16)]">
        <div className="flex flex-wrap items-center gap-[var(--space-8)]">
          <button
            type="button"
            onClick={() => setTool('fineliner')}
            aria-pressed={tool === 'fineliner'}
            className={`type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
              tool === 'fineliner'
                ? 'bg-[var(--ink)] text-[var(--paper)]'
                : 'border border-[var(--line-light-strong)] text-[var(--text-on-light-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--text-on-light)]'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Fineliner</span>
          </button>

          <button
            type="button"
            onClick={() => setTool('calligraphy')}
            aria-pressed={tool === 'calligraphy'}
            className={`type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
              tool === 'calligraphy'
                ? 'bg-[var(--ink)] text-[var(--paper)]'
                : 'border border-[var(--line-light-strong)] text-[var(--text-on-light-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--text-on-light)]'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Bold Pen</span>
          </button>

          <button
            type="button"
            onClick={() => setTool('eraser')}
            aria-pressed={tool === 'eraser'}
            className={`type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
              tool === 'eraser'
                ? 'bg-[var(--ink)] text-[var(--paper)]'
                : 'border border-[var(--line-light-strong)] text-[var(--text-on-light-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--text-on-light)]'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Eraser</span>
          </button>

          <span aria-hidden="true" className="mx-[var(--space-4)] hidden h-4 w-px bg-[var(--line-light-strong)] sm:inline-block" />

          {(['grid', 'ruled', 'blank'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setTemplate(mode)}
              className={`type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
                template === mode
                  ? 'border border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                  : 'border border-transparent text-[var(--text-on-light-muted)] hover:bg-[var(--paper-hover)] hover:text-[var(--text-on-light)]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-[var(--space-8)]">
          <button
            type="button"
            onClick={() => setMasked((prev) => !prev)}
            aria-pressed={masked}
            className={`type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] px-[var(--space-16)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9 ${
              masked
                ? 'border border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]'
                : 'border border-[var(--line-light-strong)] text-[var(--text-on-light)] hover:bg-[var(--paper-hover)]'
            }`}
          >
            {masked ? (
              <>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 rounded-[var(--radius-pill)] bg-[var(--accent)]"
                />
                <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{masked ? 'Mask Active (Hover to Reveal)' : 'Enable Mask Privacy'}</span>
          </button>

          <button
            type="button"
            onClick={handleRestoreSample}
            className="type-mono inline-flex min-h-11 items-center gap-[var(--space-8)] rounded-[var(--radius-btn)] border border-[var(--line-light-strong)] px-[var(--space-12)] text-[var(--text-on-light)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--paper-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Sample</span>
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="type-mono min-h-11 rounded-[var(--radius-btn)] border border-[var(--line-light-strong)] px-[var(--space-12)] text-[var(--text-on-light)] transition-colors duration-[var(--dur-micro)] ease-[var(--ease-out)] hover:bg-[var(--paper-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-light)] sm:min-h-9"
          >
            Clear Page
          </button>
        </div>
      </div>

      <div className="p-[var(--space-16)] sm:p-[var(--space-24)]">
        <div
          style={backgroundPattern}
          onMouseLeave={() => setHoverPos(null)}
          className="relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-light-strong)] bg-[var(--paper)]"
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
                  ? `radial-gradient(circle 90px at ${hoverPos.x}px ${hoverPos.y}px, rgba(239,236,230,0) 0%, rgba(239,236,230,0.97) 75%, rgba(239,236,230,0.99) 100%)`
                  : 'rgba(239,236,230,0.98)',
              }}
              className="pointer-events-none absolute inset-0 flex items-center justify-center p-[var(--space-16)] transition-opacity duration-[var(--dur-micro)] ease-[var(--ease-out)]"
            >
              {!hoverPos && (
                <div className="type-mono rounded-[var(--radius-sm)] border border-[var(--line-light-strong)] bg-[var(--paper)] px-[var(--space-16)] py-[var(--space-8)] text-center text-[var(--text-on-light)]">
                  Page Masked · hover pointer above the surface to reveal hidden notes
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
