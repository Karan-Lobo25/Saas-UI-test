import crypto from 'node:crypto';
import path from 'node:path';
import express, { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  DKAGAZ_SPECS,
  FilterCategory,
  InquiryFormInput,
  KLOUD_NOTE_FEATURES,
  PLATFORM_SCALE_METRICS,
  SOFTWARE_PRODUCTS,
  filterSoftwareProducts,
  validateInquiryForm,
} from './src/data/catalog';

interface StoredInquiry extends InquiryFormInput {
  referenceId: string;
  submittedAt: string;
}

const VALID_CATEGORIES = new Set<FilterCategory>([
  'All',
  'Media & Subtitles',
  'AI & Automation',
  'Digital Media',
]);

const MAX_RECORDS = 200;
const MAX_RATE_CLIENTS = 500;
const inquiryStore: StoredInquiry[] = [];

export interface RateLimiterOptions {
  maxRequests: number;
  windowMs: number;
  now?: () => number;
}

export function createRateLimiter({
  maxRequests,
  windowMs,
  now = () => Date.now(),
}: RateLimiterOptions): (clientKey: string) => boolean {
  const hits = new Map<string, number[]>();

  return (clientKey: string): boolean => {
    const current = now();
    const cutoff = current - windowMs;
    const key = clientKey || 'unknown';
    const recent = (hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= maxRequests) {
      hits.set(key, recent);
      return false;
    }

    if (!hits.has(key) && hits.size >= MAX_RATE_CLIENTS) {
      const oldestKey = hits.keys().next().value;
      if (oldestKey !== undefined) hits.delete(oldestKey);
    }

    recent.push(current);
    hits.set(key, recent);
    return true;
  };
}

function normalizeField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, maxLength);
}

export interface PipelineStage {
  id: string;
  step: string;
  title: string;
  protocol: string;
  latency: string;
  throughput: string;
  summary: string;
  productIds: string[];
}

export const BROADCAST_PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 'intake-subtitles',
    step: '01',
    title: 'Multi-Language Intake & QC',
    protocol: 'SRT / VTT / EBU-STL / TTML',
    latency: '14–16 CPS QC',
    throughput: '50K+ hrs processed',
    summary:
      'Bulk CSV/Excel title intake, role-based assignments across 100+ subtitlers, and waveform-synchronized browser QC.',
    productIds: ['subtitle-management', 'subtitle-studio'],
  },
  {
    id: 'ai-stem-inpaint',
    step: '02',
    title: 'AI Audio Stems & Video Inpainting',
    protocol: 'Demucs / PyTorch / OpenCV',
    latency: '1-Shot Segregation',
    throughput: '10K+ assets · 20+ servers',
    summary:
      'Separates vocals and third-party music stems while AI background reconstruction removes national logos for regional resale.',
    productIds: ['music-replacement', 'inprinting'],
  },
  {
    id: 'metadata-ocr',
    step: '03',
    title: 'Vision Character & OCR Indexing',
    protocol: 'Tesseract OCR / OpenCV Index',
    latency: 'Sub-second Lookup',
    throughput: '100+ characters indexed',
    summary:
      'Tags every frame by character and on-screen text to power automated promos, reels, shorts, and OTT discovery rails.',
    productIds: ['character-recognition'],
  },
  {
    id: 'srt-distribution',
    step: '04',
    title: 'SRT Affiliate Distribution',
    protocol: 'Secure Reliable Transport (SRT)',
    latency: '18–31 ms RTT',
    throughput: '2,000+ drop-off points',
    summary:
      'Delivers 12+ live broadcast channels with over-the-air updates, RBAC spaces, and 99.999% measured uptime.',
    productIds: ['srt-delivery'],
  },
  {
    id: 'ebox-monetization',
    step: '05',
    title: 'EBox Edge Playout & Ad Swap',
    protocol: 'Embedded Watermark · Zero SCTE-35',
    latency: '24x7 Real-Time Edge',
    throughput: '3-in-1 Station Playout',
    summary:
      'Detects embedded watermarks and fingerprints at affiliate edge sites to swap national ads or long-form blocks locally.',
    productIds: ['localised-revenue', 'watermark-lfr'],
  },
];

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const allowInquiry = createRateLimiter({ maxRequests: 30, windowMs: 10 * 60 * 1000 });
  const allowDemoLaunch = createRateLimiter({ maxRequests: 60, windowMs: 10 * 60 * 1000 });

  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob:; connect-src 'self' ws: wss:; object-src 'none'; base-uri 'self'; frame-ancestors *",
    );
    if (req.secure) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use('/api', (_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(express.json({ limit: '32kb' }));
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && err.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'drpulse-360-portal' });
  });

  app.get('/api/architecture/pipeline', (_req: Request, res: Response) => {
    res.json({ stages: BROADCAST_PIPELINE_STAGES });
  });

  app.get('/api/catalog', (req: Request, res: Response) => {
    const rawCategory = normalizeField(req.query.category, 40) as FilterCategory;
    const category: FilterCategory = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'All';
    const search = normalizeField(req.query.q, 100);

    const products = filterSoftwareProducts(SOFTWARE_PRODUCTS, category, search);

    res.json({
      products,
      totalCatalogCount: SOFTWARE_PRODUCTS.length,
      scaleMetrics: PLATFORM_SCALE_METRICS,
      dKagazSpecs: DKAGAZ_SPECS,
      kloudNoteFeatures: KLOUD_NOTE_FEATURES,
    });
  });

  app.get('/api/inquiries/summary', (_req: Request, res: Response) => {
    res.json({ totalSubmitted: inquiryStore.length });
  });

  app.post('/api/inquiries', (req: Request, res: Response) => {
    if (!allowInquiry(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many requests in a short window. Please wait a minute and try again.' });
      return;
    }
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      res.status(400).json({ error: 'Invalid request payload.' });
      return;
    }

    const input: InquiryFormInput = {
      fullName: normalizeField(body.fullName, 120),
      workEmail: normalizeField(body.workEmail, 160),
      organization: normalizeField(body.organization, 140),
      productInterest: normalizeField(body.productInterest, 120) || 'DRPulse 360 Full Platform',
      notes: normalizeField(body.notes, 1000),
    };

    const validationErrors = validateInquiryForm(input);
    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({ error: 'Validation failed.', fields: validationErrors });
      return;
    }

    const referenceId = `DRP-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const record: StoredInquiry = {
      ...input,
      referenceId,
      submittedAt: new Date().toISOString(),
    };

    if (inquiryStore.length >= MAX_RECORDS) {
      inquiryStore.shift();
    }
    inquiryStore.push(record);

    res.status(201).json({
      referenceId: record.referenceId,
      submittedAt: record.submittedAt,
      productInterest: record.productInterest,
      organization: record.organization,
    });
  });

  app.post('/api/demo-launch/:productId', (req: Request, res: Response) => {
    if (!allowDemoLaunch(req.ip || 'unknown')) {
      res.status(429).json({ error: 'Too many demo requests in a short window. Please try again shortly.' });
      return;
    }
    const productId = normalizeField(req.params.productId, 80);
    const product = SOFTWARE_PRODUCTS.find((item) => item.id === productId);

    if (!product) {
      res.status(404).json({ error: 'Requested product does not exist.' });
      return;
    }

    const sessionCode = `SSO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const targetUrl = product.demoUrl || product.externalProductUrl || null;

    res.json({
      productId: product.id,
      productName: product.name,
      sessionCode,
      expiresInMinutes: 30,
      launchUrl: targetUrl,
      autoSignInSupported: Boolean(product.demoUrl),
    });
  });

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  return app;
}

async function startServer() {
  const app = createApp();
  const port = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`DRPulse 360 Node.js server listening on port ${port}`);
  });
}

const entryFile = process.argv[1] ? path.basename(process.argv[1]) : '';
const isDirectRun = entryFile === 'server.ts' || entryFile === 'server.js';

if (isDirectRun) {
  startServer().catch((err) => {
    console.error('Failed to start DRPulse 360 server:', err);
    process.exit(1);
  });
}
