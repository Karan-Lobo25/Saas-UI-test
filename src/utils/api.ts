import {
  FilterCategory,
  InquiryFormInput,
  InquiryValidationErrors,
  SOFTWARE_PRODUCTS,
  SoftwareProduct,
  filterSoftwareProducts,
} from '../data/catalog';

export interface InquirySubmissionResponse {
  referenceId: string;
  submittedAt: string;
  productInterest: string;
  organization: string;
}

export interface DemoLaunchResponse {
  productId: string;
  productName: string;
  sessionCode: string;
  expiresInMinutes: number;
  launchUrl: string | null;
  autoSignInSupported: boolean;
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

export const FALLBACK_PIPELINE_STAGES: PipelineStage[] = [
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

export async function fetchArchitecturePipeline(): Promise<PipelineStage[]> {
  try {
    const res = await fetch('/api/architecture/pipeline');
    if (!res.ok) throw new Error('Pipeline fetch failed');
    const data = (await res.json()) as { stages?: PipelineStage[] };
    return Array.isArray(data.stages) && data.stages.length > 0
      ? data.stages
      : FALLBACK_PIPELINE_STAGES;
  } catch {
    return FALLBACK_PIPELINE_STAGES;
  }
}

export async function fetchCatalogFromApi(
  category: FilterCategory,
  searchQuery: string,
): Promise<SoftwareProduct[]> {
  try {
    const params = new URLSearchParams();
    if (category !== 'All') params.set('category', category);
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    const qs = params.toString();
    const res = await fetch(`/api/catalog${qs ? `?${qs}` : ''}`);
    if (!res.ok) {
      throw new Error('Catalog endpoint returned non-OK status');
    }
    const data = (await res.json()) as { products?: SoftwareProduct[] };
    return Array.isArray(data.products) ? data.products : filterSoftwareProducts(SOFTWARE_PRODUCTS, category, searchQuery);
  } catch {
    return filterSoftwareProducts(SOFTWARE_PRODUCTS, category, searchQuery);
  }
}

export async function submitInquiryToApi(
  input: InquiryFormInput,
): Promise<{ ok: true; data: InquirySubmissionResponse } | { ok: false; fields?: InquiryValidationErrors; message: string }> {
  const res = await fetch('/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const payload = (await res.json().catch(() => ({}))) as {
    referenceId?: string;
    submittedAt?: string;
    productInterest?: string;
    organization?: string;
    error?: string;
    fields?: InquiryValidationErrors;
  };

  if (!res.ok) {
    return {
      ok: false,
      fields: payload.fields,
      message: payload.error || 'Could not submit inquiry.',
    };
  }

  return {
    ok: true,
    data: {
      referenceId: payload.referenceId || 'DRP-LOGGED',
      submittedAt: payload.submittedAt || new Date().toISOString(),
      productInterest: payload.productInterest || input.productInterest,
      organization: payload.organization || input.organization,
    },
  };
}

export async function provisionDemoSession(productId: string): Promise<DemoLaunchResponse | null> {
  try {
    const res = await fetch(`/api/demo-launch/${encodeURIComponent(productId)}`, {
      method: 'POST',
    });
    if (!res.ok) return null;
    return (await res.json()) as DemoLaunchResponse;
  } catch {
    return null;
  }
}
