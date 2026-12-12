import crypto from 'node:crypto';
import path from 'node:path';
import express, { Request, Response } from 'express';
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
const inquiryStore: StoredInquiry[] = [];

function normalizeField(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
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
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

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
    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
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
