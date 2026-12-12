export type ProductCategory = 'Media & Subtitles' | 'AI & Automation' | 'Digital Media';

export type FilterCategory = 'All' | ProductCategory;

export type PortalRoute = '/' | '/e-note' | '/design-system';

export interface ProductMetric {
  value: string;
  label: string;
}

export interface SoftwareProduct {
  id: string;
  index: string;
  name: string;
  category: ProductCategory;
  status: 'LIVE';
  featured?: boolean;
  staticShowcase?: boolean;
  tagline: string;
  overview: string;
  capabilities: string[];
  metrics: ProductMetric[];
  techStack: string[];
  demoLabel: string;
  demoType: 'live-app' | 'video-walkthrough' | 'gallery-comparison' | 'side-by-side' | 'slides-walkthrough';
  demoUrl?: string;
  externalProductUrl?: string;
  simulatorKind:
    | 'subtitle-workflow'
    | 'subtitle-studio'
    | 'music-splitter'
    | 'inprinting'
    | 'character-metadata'
    | 'srt-monitoring'
    | 'localised-revenue'
    | 'watermark-lfr';
}

export interface HardwareSpec {
  label: string;
  detail: string;
}

export interface KloudNoteFeatureGroup {
  id: string;
  index: string;
  title: string;
  summary: string;
  points: string[];
}

export interface InquiryFormInput {
  fullName: string;
  workEmail: string;
  organization: string;
  productInterest: string;
  notes: string;
}

export interface InquiryValidationErrors {
  fullName?: string;
  workEmail?: string;
  organization?: string;
}

export const ASSETS = {
  heroBroadcast: '/src/assets/images/hero_broadcast_command_1797093444507.jpg',
  dKagazTablet: '/src/assets/images/dkagaz_enote_tablet_1797093445266.jpg',
  inprintingArena: '/src/assets/images/inprinting_studio_frame_1797093444433.jpg',
  eboxHardware: '/src/assets/images/ebox_edge_hardware_1797093447075.jpg',
} as const;

export const PLATFORM_SCALE_METRICS: ProductMetric[] = [
  { value: '50K+', label: 'Hours of subtitles processed' },
  { value: '99.999%', label: 'SRT broadcast feed uptime' },
  { value: '20+', label: 'Global Inprinting nodes' },
  { value: '24x7', label: 'AI ad fingerprinting & EBox playout' },
];

export const SOFTWARE_PRODUCTS: SoftwareProduct[] = [
  {
    id: 'subtitle-management',
    index: '01',
    name: 'Subtitle Management',
    category: 'Media & Subtitles',
    status: 'LIVE',
    featured: true,
    tagline: 'Every title, every language, one workflow. Subtitle at scale and go global faster.',
    overview:
      'End-to-end subtitling workflow management platform designed to take titles from intake through global multi-language delivery.',
    capabilities: [
      'Manages the full subtitling lifecycle for every title, from intake to delivery.',
      'Generates subtitles across all target languages to expand global reach.',
      'Delivers in major industry formats including SRT, VTT, STL, and more.',
      'Assigns work to individual subtitlers or teams (single-title or bulk assignment).',
      'Automated deadline tracking with email alerts and reminders.',
      'Role-based dashboards for managers, team leaders, and subtitlers.',
      'Bulk asset list import via Excel or CSV.',
      'Multi-tenant architecture: dedicated instance per client with isolated users and data.',
      'Bulk subtitle generation and delivery across entire catalogues.',
    ],
    metrics: [
      { value: '100+', label: 'Active subtitlers' },
      { value: '20+', label: 'Subtitle formats' },
      { value: '50K+', label: 'Hours processed' },
    ],
    techStack: ['Next.js 16', 'Express.js', 'Prisma ORM', 'PostgreSQL', 'Tailwind CSS v4', 'TanStack Query', 'Plyr'],
    demoLabel: 'Open Live Portal',
    demoType: 'live-app',
    demoUrl: 'https://subtitledemo.drmonitoring.com',
    simulatorKind: 'subtitle-workflow',
  },
  {
    id: 'music-replacement',
    index: '02',
    name: 'Music Replacement',
    category: 'AI & Automation',
    status: 'LIVE',
    featured: true,
    tagline: "Know every track in your content. Replace what you don't own before it costs you.",
    overview:
      'AI-powered audio stem separation and rights-clearance automation tool that isolates music, vocals, and effects from finished mixes to prevent copyright claims and reduce licensing costs.',
    capabilities: [
      'Splits any finished audio mix into separate stems (vocals, music, drums, bass, melody, and effects).',
      'Automatically generates music cue sheets.',
      "Detects where each rights holder's tracks are used across a content library.",
      'Swaps third-party music with owned library tracks or AI-generated music to avoid copyright claims.',
      'Cleans dialogue and background audio to prepare assets for subtitling and dubbing.',
      'Supports batch processing across entire catalogues.',
    ],
    metrics: [
      { value: '1-Shot', label: 'Music, vocals & speech segregation' },
      { value: '10K+', label: 'Assets processed' },
    ],
    techStack: ['Python FastAPI', 'Demucs', 'PyTorch', 'FFmpeg', 'React 19', 'Redis Queue'],
    demoLabel: 'Inspect Stem Splitter',
    demoType: 'video-walkthrough',
    simulatorKind: 'music-splitter',
  },
  {
    id: 'subtitle-studio',
    index: '03',
    name: 'Subtitle Studio',
    category: 'Media & Subtitles',
    status: 'LIVE',
    tagline: 'Edit, review and sign off subtitles in one browser tab. No installs, no back-and-forth.',
    overview:
      'Browser-based collaborative subtitle editor and Quality Control (QC) workspace combining video playback, audio waveforms, and cue editing in a single interface.',
    capabilities: [
      'Live video preview synchronized with waveform-aligned cue editing.',
      'Multi-user collaboration: multiple team members can edit and review the same file.',
      'Built-in reading speed (CPS: Characters Per Second) checks.',
      'Exports to SRT, VTT, EBU-STL, TTML, and PDF.',
      'Integrated review and sign-off workflow for QC teams.',
      'Zero-install browser execution.',
    ],
    metrics: [
      { value: '100+', label: 'Active subtitlers' },
      { value: '20+', label: 'Subtitle formats' },
      { value: '50K+', label: 'Hours processed' },
    ],
    techStack: ['Next.js', 'Plyr', 'WaveSurfer.js', 'PostgreSQL', 'WebSockets', 'S3 Storage'],
    demoLabel: 'Open Web Studio',
    demoType: 'live-app',
    demoUrl: 'https://subtitlestudio.drmonitoring.com/studio',
    simulatorKind: 'subtitle-studio',
  },
  {
    id: 'inprinting',
    index: '04',
    name: 'Inprinting',
    category: 'AI & Automation',
    status: 'LIVE',
    tagline: 'Inprint anything on screen and rebuild the background. Then sell that space, region by region.',
    overview:
      'AI video inpainting and regional monetization platform that removes existing on-screen graphics, reconstructs the underlying background, and inserts localized branding or advertising.',
    capabilities: [
      'Removes on-screen objects such as logos, L-bands, and banners.',
      'Cleanly reconstructs the background so the original shot appears untouched.',
      'Replaces removed elements with regional ads, astons, and promotions.',
      'Turns a single master asset into multiple localized, monetized regional versions.',
      'Centralized dashboard tracking every asset from queued to delivered.',
      'Bulk processing for entire content catalogues.',
    ],
    metrics: [
      { value: '20+', label: 'Distributed global servers' },
      { value: '5,000+', label: 'Hours of content processed' },
    ],
    techStack: ['Python', 'OpenCV', 'PyTorch', 'FastAPI', 'React'],
    demoLabel: 'Compare Before & After',
    demoType: 'gallery-comparison',
    simulatorKind: 'inprinting',
  },
  {
    id: 'character-recognition',
    index: '05',
    name: 'Character Recognition & Metadata Creation',
    category: 'AI & Automation',
    status: 'LIVE',
    tagline: 'Find any character or scene in seconds. Turn your archive into promos, reels and shorts.',
    overview:
      'Automated video indexing and metadata generation platform using computer vision and OCR to make large video archives instantly searchable by character, scene, and on-screen text.',
    capabilities: [
      'Indexes entire video libraries by character, scene, and on-screen text.',
      'Locates every appearance of a specific character in seconds.',
      'Accelerates creation of best-ofs, reels, and shorts for on-air and social media promotion.',
      'Powers character-wise browsing and content rails on OTT platforms.',
      'Produces structured metadata for cataloguing and compliance.',
      'Supports bulk indexing of entire archives in one pass.',
    ],
    metrics: [
      { value: '100+', label: 'Characters recognised' },
      { value: '1,000+', label: 'Assets processed' },
    ],
    techStack: ['Python', 'Tesseract OCR', 'OpenCV', 'FastAPI', 'PostgreSQL', 'React'],
    demoLabel: 'Open Metadata App',
    demoType: 'live-app',
    demoUrl: 'https://metadata.drmonitoring.com',
    simulatorKind: 'character-metadata',
  },
  {
    id: 'srt-delivery',
    index: '06',
    name: 'SRT Delivery & Monitoring',
    category: 'Media & Subtitles',
    status: 'LIVE',
    tagline: 'Deliver live channels to every affiliate over SRT. Every feed and every device, monitored from one place.',
    overview:
      'Live broadcast distribution and fleet monitoring platform for delivering channel feeds to affiliates over Secure Reliable Transport (SRT).',
    capabilities: [
      'Delivers live channel feeds to affiliates over SRT.',
      'Unified dashboard to manage channels, affiliates, and receiving edge devices.',
      'Pushes over-the-air (OTA) updates to devices deployed in the field.',
      'Role-based access control for admins, operators, and viewers.',
      'Multi-tenant spaces giving each broadcaster isolated users and data.',
      'Complete logs and activity history for every feed and user.',
    ],
    metrics: [
      { value: '12+', label: 'Channels delivered' },
      { value: '2,000+', label: 'Drop-off points' },
      { value: '99.999%', label: 'Measured uptime' },
    ],
    techStack: ['SRT', 'Express.js', 'PostgreSQL', 'React'],
    demoLabel: 'Open Fleet Console',
    demoType: 'live-app',
    demoUrl: 'https://srt.drmonitoring.com',
    simulatorKind: 'srt-monitoring',
  },
  {
    id: 'localised-revenue',
    index: '07',
    name: 'Localised Revenue Generation',
    category: 'AI & Automation',
    status: 'LIVE',
    tagline: 'Sell the same ad break again in every city. Swap national ads for local ones at each affiliate.',
    overview:
      '24x7 AI fingerprinting and watermarking solution paired with the EBox edge device to dynamically replace national advertisements and content with local ads at each affiliate site without requiring SCTE-35 triggers.',
    capabilities: [
      'Identifies every advertisement running on the network using AI, 24x7.',
      'Fingerprints adverts and scenes as insertion opportunities.',
      'Swaps national ads for local ads and content at each affiliate on a fingerprint match.',
      "Operates without SCTE-35 triggers by using DRPL's watermarking technology.",
      '3-in-1 EBox: handles content replacement, local ad insertion, and contextual insertion in one unit.',
      'Supports watermark-based long-form replacement of national or zonal feeds.',
      'Enables event-triggered monetization moments inside content.',
      'Pay-as-you-grow pricing per station or affiliate; integrates into existing broadcast workflows with zero disruption.',
    ],
    metrics: [
      { value: '24x7', label: 'AI ad identification' },
      { value: '3-in-1', label: 'EBox replacement & insertion' },
      { value: 'Per Station', label: 'Pay-as-you-grow licensing' },
    ],
    techStack: ['AI Fingerprinting', 'Watermarking', 'EBox Edge Device'],
    demoLabel: 'Compare EBox Feed',
    demoType: 'side-by-side',
    simulatorKind: 'localised-revenue',
  },
  {
    id: 'watermark-lfr',
    index: '08',
    name: 'Watermark-based Long-Form Replacement',
    category: 'Digital Media',
    status: 'LIVE',
    staticShowcase: true,
    tagline: 'Swap national or zonal programming for local content via EBox with no SCTE-35 triggers required.',
    overview:
      'Specialized broadcast replacement capability for feeds lacking SCTE-35 triggers, swapping national or zonal programming for local content via the EBox edge device.',
    capabilities: [
      'No SCTE-35 Required: Operates on clean feeds and rights-restricted feeds.',
      'EBox Integration: Plays out local content later or delivers it as a file.',
      'Flexible Triggering: Actions are carried by an embedded watermark or triggered at a pre-set time.',
    ],
    metrics: [
      { value: 'Zero', label: 'SCTE-35 dependency' },
      { value: 'EBox', label: 'Automated edge playout' },
    ],
    techStack: ['Embedded Watermark', 'EBox Edge Playout', 'Scheduled Triggers'],
    demoLabel: 'Explore Workflow',
    demoType: 'slides-walkthrough',
    externalProductUrl: 'https://digital-roundabout.com/digital-media',
    simulatorKind: 'watermark-lfr',
  },
];

export const DKAGAZ_SPECS: HardwareSpec[] = [
  { label: 'Display', detail: '10.3" non-reflective E Ink on plastic Mobius TFT (no glass)' },
  { label: 'Durability & Weight', detail: 'Under 400 g; scratch-resistant and shatter-resistant plastic substrate' },
  { label: 'Stylus', detail: 'Wacom electromagnetic stylus, 4,096 pressure levels, battery-free (never needs charging)' },
  { label: 'Battery', detail: '4,000 mAh lithium-ion polymer; lasts > 4 weeks per charge' },
  { label: 'Power Efficiency', detail: 'Bi-stability technology draws zero power while reading; power is used only when writing or turning pages' },
  { label: 'Charging', detail: 'Standard USB Type-C' },
];

export const KLOUD_NOTE_FEATURES: KloudNoteFeatureGroup[] = [
  {
    id: 'handwriting',
    index: '01',
    title: 'Handwriting & Note-Taking',
    summary: 'Precision ink fidelity tailored for long-form meetings, architectural sketches, and broadcast logs.',
    points: [
      'Over 30 built-in note templates.',
      'Multiple pen styles and three erase modes: standard eraser, zone eraser, and free erase.',
      'Page management with thumbnail overview, add/clear/delete pages, swipe navigation, and full-screen writing mode.',
    ],
  },
  {
    id: 'mask',
    index: '02',
    title: 'Mask Privacy Mode',
    summary: 'Instant visual privacy in shared boardrooms and public transit without closing your notebook.',
    points: [
      'Hides all notes on the current page with one tap.',
      'Hovering the stylus above the screen (without touching) reveals the hidden content underneath.',
      'Tapping Mask again restores the entire page immediately.',
    ],
  },
  {
    id: 'annotation',
    index: '03',
    title: 'Reading & Document Annotation',
    summary: 'Built for dense scripts, e-textbooks, legal contracts, and e-newspapers under any ambient light.',
    points: [
      'Search and open books or documents in Kloud Note or online.',
      'Swipe or auto page-turning, pinch-to-zoom, and double-click to restore.',
      'Direct handwritten annotations on book pages, text highlighting, copy/search, and bookmarks.',
      'Share annotated books directly via email or Bluetooth.',
    ],
  },
  {
    id: 'sync',
    index: '04',
    title: 'Cloud Sync & Casting',
    summary: 'Zero-friction bridge between distraction-free E Ink paper and your studio or mobile ecosystem.',
    points: [
      'One-tap Kloud cloud sync and third-party account syncing.',
      'Mobile sync via instant QR code login.',
      'Cast live notes to a larger screen or TV, or export and share directly.',
    ],
  },
];

export const DKAGAZ_AVAILABILITY = {
  youtubeId: 'KSTKO__MP7k',
  youtubeUrl: 'https://www.youtube.com/watch?v=KSTKO__MP7k',
  amazonUrl: 'https://www.amazon.sg/d-Kagaz-10-3-Notebook-Reader-touchscreen/dp/B0BVG3NWNZ',
};

export function filterSoftwareProducts(
  products: SoftwareProduct[],
  category: FilterCategory,
  searchQuery: string,
): SoftwareProduct[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = category === 'All' || product.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      product.name,
      product.tagline,
      product.overview,
      product.category,
      ...product.techStack,
      ...product.capabilities,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function getCategoryCounts(products: SoftwareProduct[]): Record<FilterCategory, number> {
  const counts: Record<FilterCategory, number> = {
    All: products.length,
    'Media & Subtitles': 0,
    'AI & Automation': 0,
    'Digital Media': 0,
  };
  for (const product of products) {
    counts[product.category] += 1;
  }
  return counts;
}

export function parsePortalRoute(pathname: string): PortalRoute {
  const cleaned = pathname.replace(/\/+$/, '') || '/';
  if (cleaned === '/e-note') return '/e-note';
  if (cleaned === '/design-system') return '/design-system';
  return '/';
}

export function validateInquiryForm(input: InquiryFormInput): InquiryValidationErrors {
  const errors: InquiryValidationErrors = {};
  const fullName = input.fullName.trim();
  if (!fullName || fullName.length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }
  const email = input.workEmail.trim();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    errors.workEmail = 'Work email address is required.';
  } else if (email.length > 160 || !emailPattern.test(email)) {
    errors.workEmail = 'Please enter a valid work email address.';
  }
  const organization = input.organization.trim();
  if (!organization || organization.length < 2) {
    errors.organization = 'Company or broadcast network name is required.';
  }
  return errors;
}
