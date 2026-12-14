import React, { useState } from 'react';
import { ASSETS, SoftwareProduct } from '../data/catalog';
import { BeforeAfterSlider } from './ds/BeforeAfterSlider';

interface SimulatorProps {
  product: SoftwareProduct;
}

export function ProductSimulator({ product }: SimulatorProps) {
  switch (product.simulatorKind) {
    case 'inprinting':
      return <InprintingSimulator />;
    case 'music-splitter':
      return <MusicSplitterSimulator />;
    case 'subtitle-workflow':
    case 'subtitle-studio':
      return <SubtitleStudioSimulator isManagement={product.simulatorKind === 'subtitle-workflow'} />;
    case 'localised-revenue':
    case 'watermark-lfr':
      return <EBoxRevenueSimulator isLongForm={product.simulatorKind === 'watermark-lfr'} />;
    case 'character-metadata':
      return <CharacterMetadataSimulator />;
    case 'srt-monitoring':
      return <SrtFleetSimulator />;
  }
}

function InprintingSimulator() {
  const [revealPercent, setRevealPercent] = useState(54);
  const [region, setRegion] = useState<'Mumbai Regional' | 'Bengaluru Live' | 'Clean Feed'>('Mumbai Regional');
  const [imgErr, setImgErr] = useState(false);

  const studioBackdrop = !imgErr ? (
    <img
      src={ASSETS.inprintingArena}
      alt="Broadcast post-production suite showing AI video inpainting reconstruction"
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="h-full w-full bg-[var(--ink-2)]" />
  );

  return (
    <div className="card-surface-dark p-[var(--space-16)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-12)] pb-[var(--space-12)]">
        <div>
          <p className="type-mono text-[var(--text-on-dark)]">
            INTERACTIVE INPRINTING COMPARISON
          </p>
          <p className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
            Drag the divider to inspect AI background rebuild &amp; regional replacement.
          </p>
        </div>
        <div className="flex flex-wrap gap-[var(--space-8)]">
          {(['Mumbai Regional', 'Bengaluru Live', 'Clean Feed'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRegion(item)}
              className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                region === item
                  ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                  : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <BeforeAfterSlider
        value={revealPercent}
        onChange={setRevealPercent}
        leftLabel="ORIGINAL L-BAND · SPONSOR A"
        rightLabel={
          region === 'Clean Feed'
            ? 'AI BACKGROUND RECONSTRUCTED'
            : `INPRINTED · ${region.toUpperCase()}`
        }
        renderLeft={
          <div className="relative h-full w-full">
            {studioBackdrop}
            <div className="absolute inset-0 bg-[var(--ink-veil)] opacity-35" />
          </div>
        }
        renderRight={<div className="relative h-full w-full">{studioBackdrop}</div>}
      />

      <div className="type-mono mt-[var(--space-12)] flex flex-wrap items-center justify-between gap-[var(--space-8)] text-[var(--text-on-dark-muted)]">
        <span>
          {region === 'Clean Feed'
            ? 'Background Reconstructed · 0 Artifacts'
            : `Regionalised Inventory Ready · ${region}`}
        </span>
        <span className="tabular-nums text-[var(--accent)]">SPLIT {revealPercent}%</span>
      </div>
    </div>
  );
}

function MusicSplitterSimulator() {
  const [stems, setStems] = useState({
    vocals: true,
    music: false,
    drums: false,
    effects: true,
  });
  const [replacementMode, setReplacementMode] = useState<'original' | 'owned' | 'ai'>('owned');

  const toggleStem = (key: keyof typeof stems) => {
    setStems((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="card-surface-dark p-[var(--space-16)] sm:p-[var(--space-24)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-12)] border-b border-[var(--line-dark)] pb-[var(--space-16)]">
        <div>
          <p className="type-mono text-[var(--text-on-dark)]">
            1-SHOT DEMUCS STEM ISOLATION &amp; CUE SWAP
          </p>
          <p className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
            Isolate dialogue from third-party music and swap unlicensed tracks cleanly.
          </p>
        </div>
        <div className="flex flex-wrap gap-[var(--space-8)]">
          {([
            { id: 'original', label: 'Original Mix' },
            { id: 'owned', label: 'Owned Library' },
            { id: 'ai', label: 'AI Score Swap' },
          ] as const).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setReplacementMode(mode.id)}
              className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                replacementMode === mode.id
                  ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                  : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-[var(--space-16)] grid grid-cols-1 gap-[var(--space-12)] sm:grid-cols-2">
        {(
          [
            { key: 'vocals', label: 'Vocals & Dialogue', level: '88%' },
            { key: 'music', label: 'Score & Licensed Music', level: '64%' },
            { key: 'drums', label: 'Drums & Percussion', level: '52%' },
            { key: 'effects', label: 'Ambience & SFX', level: '41%' },
          ] as const
        ).map((stem) => {
          const active = stems[stem.key];
          return (
            <button
              key={stem.key}
              type="button"
              onClick={() => toggleStem(stem.key)}
              aria-pressed={active}
              className={`btn-interactive flex min-h-11 items-center justify-between rounded-[var(--radius-btn)] border bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                active
                  ? 'border-[var(--accent)] text-[var(--text-on-dark)]'
                  : 'border-[var(--line-dark)] text-[var(--text-on-dark-muted)] hover:border-[var(--line-dark-strong)]'
              }`}
            >
              <div>
                <div className="type-small font-medium">{stem.label}</div>
                <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
                  {active ? 'Isolated Active' : 'Muted in Export'}
                </div>
              </div>
              <span
                className={`type-mono tabular-nums ${
                  active ? 'text-[var(--accent)]' : 'text-[var(--text-on-dark-muted)]'
                }`}
              >
                {active ? stem.level : '0%'}
              </span>
            </button>
          );
        })}
      </div>

      <div
        key={replacementMode}
        className="animate-crossfade mt-[var(--space-16)] flex flex-wrap items-center justify-between gap-[var(--space-8)] rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)]"
      >
        <span className="type-small text-[var(--text-on-dark-muted)]">
          Cue Sheet Clearance:{' '}
          <strong className="font-medium text-[var(--text-on-dark)]">
            {replacementMode === 'original'
              ? '2 Rights Holder Matches Flagged'
              : replacementMode === 'owned'
                ? 'Replaced with Owned Catalogue Track #DR-409'
                : 'Replaced with Royalty-Free AI Score'}
          </strong>
        </span>
        <span
          className={`type-mono ${
            replacementMode === 'original' ? 'text-[var(--text-on-dark)]' : 'text-[var(--accent)]'
          }`}
        >
          {replacementMode === 'original' ? 'REVIEW REQUIRED' : 'CLEAR FOR BROADCAST'}
        </span>
      </div>
    </div>
  );
}

function SubtitleStudioSimulator({ isManagement }: { isManagement: boolean }) {
  const [lang, setLang] = useState<'EN' | 'ES' | 'HI' | 'JA'>('EN');
  const [format, setFormat] = useState<'SRT' | 'VTT' | 'EBU-STL' | 'TTML'>('SRT');

  const cueMap: Record<typeof lang, { line: string; cps: string }> = {
    EN: { line: 'Every broadcast feed stays synchronised across affiliates.', cps: '14.2 CPS' },
    ES: { line: 'Cada señal de emisión permanece sincronizada en cada afiliado.', cps: '15.6 CPS' },
    HI: { line: 'हर प्रसारण फ़ीड सभी सहयोगी केंद्रों पर सिंक्रनाइज़ रहता है।', cps: '13.8 CPS' },
    JA: { line: 'すべての放送フィードは関連局間で同期されています。', cps: '11.4 CPS' },
  };

  return (
    <div className="card-surface-dark p-[var(--space-16)] sm:p-[var(--space-24)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-12)] border-b border-[var(--line-dark)] pb-[var(--space-16)]">
        <div>
          <p className="type-mono text-[var(--text-on-dark)]">
            {isManagement
              ? 'MULTI-LANGUAGE DELIVERY & ROLE WORKFLOW'
              : 'BROWSER QC & WAVEFORM CUE PREVIEW'}
          </p>
          <p className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
            Inspect live reading speed (CPS) and target delivery format output.
          </p>
        </div>

        <div className="flex flex-wrap gap-[var(--space-8)]">
          {(['EN', 'ES', 'HI', 'JA'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                lang === code
                  ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                  : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-[var(--space-16)] rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-16)]">
        <div className="type-mono flex flex-wrap items-center justify-between gap-[var(--space-8)] text-[var(--text-on-dark-muted)]">
          <span>CUE 014 · 00:08:12.400 → 00:08:16.250</span>
          <span className="text-[var(--accent)]">{cueMap[lang].cps} · QC OPTIMAL</span>
        </div>
        <p
          key={lang}
          className="animate-crossfade type-small mt-[var(--space-12)] rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink-2)] px-[var(--space-16)] py-[var(--space-12)] text-center font-medium text-[var(--text-on-dark)]"
        >
          {cueMap[lang].line}
        </p>

        {/* Monochrome signal waveform array with active cue region */}
        <div aria-hidden="true" className="mt-[var(--space-16)] flex h-10 items-end gap-[var(--space-4)]">
          {[32, 58, 74, 45, 86, 92, 61, 48, 79, 88, 54, 40, 72, 95, 68, 43, 66, 82, 51, 37, 64, 77, 49, 34].map(
            (height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-[var(--radius-sm)] ${
                  idx >= 6 && idx <= 17 ? 'bg-[var(--accent)]' : 'bg-[var(--line-dark-strong)]'
                }`}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-[var(--space-16)] flex flex-wrap items-center justify-between gap-[var(--space-12)]">
        <div className="flex flex-wrap items-center gap-[var(--space-8)]">
          <span className="type-mono mr-[var(--space-4)] text-[var(--text-on-dark-muted)]">
            FORMAT:
          </span>
          {(['SRT', 'VTT', 'EBU-STL', 'TTML'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`type-mono min-h-11 rounded-[var(--radius-btn)] border px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                format === fmt
                  ? 'border-[var(--accent)] bg-[var(--ink)] text-[var(--accent)]'
                  : 'border-[var(--line-dark)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:text-[var(--text-on-dark)]'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
        <span className="type-mono text-[var(--text-on-dark-muted)]">
          title_master_{lang.toLowerCase()}.{format.toLowerCase()}
        </span>
      </div>
    </div>
  );
}

function EBoxRevenueSimulator({ isLongForm }: { isLongForm: boolean }) {
  const [feedMode, setFeedMode] = useState<'national' | 'ebox'>('ebox');
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="card-surface-dark p-[var(--space-16)] sm:p-[var(--space-24)]">
      <div className="grid grid-cols-1 items-center gap-[var(--space-24)] md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--line-dark)] bg-[var(--ink)]">
            {!imgErr ? (
              <img
                src={ASSETS.eboxHardware}
                alt="EBox 3-in-1 broadcast edge device"
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="type-mono flex aspect-[4/3] items-center justify-center text-[var(--text-on-dark-muted)]">
                EBox Edge Appliance
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-8)]">
            <p className="type-mono text-[var(--text-on-dark)]">
              {isLongForm
                ? 'WATERMARK LONG-FORM REPLACEMENT'
                : 'LIVE TEN 5 FEED VS. EBOX OUTPUT'}
            </p>
            <div className="flex flex-wrap gap-[var(--space-8)]">
              <button
                type="button"
                onClick={() => setFeedMode('national')}
                className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                  feedMode === 'national'
                    ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                    : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
                }`}
              >
                National Feed
              </button>
              <button
                type="button"
                onClick={() => setFeedMode('ebox')}
                className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                  feedMode === 'ebox'
                    ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                    : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
                }`}
              >
                EBox Edge Output
              </button>
            </div>
          </div>

          <div
            key={feedMode}
            className="animate-crossfade mt-[var(--space-12)] rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-16)]"
          >
            <div className="type-mono flex flex-wrap items-center justify-between gap-[var(--space-8)] text-[var(--text-on-dark-muted)]">
              <span>{feedMode === 'national' ? 'UPSTREAM FEED · CLEAN' : 'EBOX WATERMARK TRIGGERED'}</span>
              <span className="text-[var(--accent)]">SCTE-35: NOT REQUIRED</span>
            </div>
            <p className="type-small mt-[var(--space-12)] font-medium text-[var(--text-on-dark)]">
              {feedMode === 'national'
                ? 'National ad break / zonal program playing straight through without localisation.'
                : isLongForm
                  ? 'Embedded watermark detected: EBox swapped national program block with local affiliate feed.'
                  : 'AI fingerprint matched national advert: EBox dynamically masked slot with regional promo.'}
            </p>
            <p className="type-small mt-[var(--space-8)] text-[var(--text-on-dark-muted)]">
              3-in-1 EBox combines content replacement, local ad insertion, and contextual insertion per station.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function CharacterMetadataSimulator() {
  const [selectedChar, setSelectedChar] = useState('Vikram (Lead)');
  const characters: Record<string, string[]> = {
    'Vikram (Lead)': ['00:04:12', '00:11:48', '00:29:05', '00:41:19'],
    'Ananya (Host)': ['00:01:30', '00:18:22', '00:36:50'],
    'On-Screen OCR Title': ['00:00:08', '00:24:10'],
  };

  return (
    <div className="card-surface-dark p-[var(--space-16)] sm:p-[var(--space-24)]">
      <p className="type-mono text-[var(--text-on-dark)]">
        ARCHIVE CHARACTER &amp; OCR INDEX EXPLORER
      </p>
      <p className="type-small mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
        Select a recognised entity to inspect indexed timecode appearances for instant promo assembly.
      </p>

      <div className="mt-[var(--space-16)] flex flex-wrap gap-[var(--space-8)]">
        {Object.keys(characters).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedChar(name)}
            className={`type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
              selectedChar === name
                ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div key={selectedChar} className="animate-crossfade mt-[var(--space-16)] grid grid-cols-2 gap-[var(--space-12)] sm:grid-cols-4">
        {characters[selectedChar].map((tc) => (
          <div key={tc} className="rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-12)]">
            <div className="type-small font-mono font-medium tabular-nums text-[var(--accent)]">
              {tc}
            </div>
            <div className="type-mono mt-[var(--space-4)] text-[var(--text-on-dark-muted)]">
              INDEXED CLIP READY
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SrtFleetSimulator() {
  const [selectedRegion, setSelectedRegion] = useState<'APAC North' | 'India Metro' | 'EMEA Core'>('India Metro');
  const fleetData = {
    'India Metro': { nodes: '842 drop-off points', rtt: '18 ms RTT', ota: 'OTA Up to Date' },
    'APAC North': { nodes: '690 drop-off points', rtt: '24 ms RTT', ota: 'OTA Up to Date' },
    'EMEA Core': { nodes: '510 drop-off points', rtt: '31 ms RTT', ota: 'OTA Up to Date' },
  };

  return (
    <div className="card-surface-dark p-[var(--space-16)] sm:p-[var(--space-24)]">
      <div className="flex flex-wrap items-center justify-between gap-[var(--space-8)]">
        <p className="type-mono text-[var(--text-on-dark)]">
          SRT AFFILIATE FLEET &amp; OTA MONITOR
        </p>
        <div className="flex flex-wrap gap-[var(--space-8)]">
          {(['India Metro', 'APAC North', 'EMEA Core'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`btn-interactive type-mono min-h-11 rounded-[var(--radius-btn)] px-[var(--space-12)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] sm:min-h-10 ${
                selectedRegion === region
                  ? 'bg-[var(--paper)] font-medium text-[var(--ink)]'
                  : 'border border-[var(--line-dark-strong)] bg-[var(--ink)] text-[var(--text-on-dark-muted)] hover:border-[var(--accent)] hover:text-[var(--text-on-dark)]'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div key={selectedRegion} className="animate-crossfade mt-[var(--space-16)] grid grid-cols-1 gap-[var(--space-12)] sm:grid-cols-3">
        <div className="rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-16)]">
          <div className="type-mono text-[var(--text-on-dark-muted)]">
            AFFILIATE COVERAGE
          </div>
          <div className="type-small mt-[var(--space-4)] font-mono font-medium text-[var(--text-on-dark)]">
            {fleetData[selectedRegion].nodes}
          </div>
        </div>
        <div className="rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-16)]">
          <div className="type-mono text-[var(--text-on-dark-muted)]">
            TRANSPORT LATENCY
          </div>
          <div className="type-small mt-[var(--space-4)] font-mono font-medium text-[var(--text-on-dark)]">
            {fleetData[selectedRegion].rtt}
          </div>
        </div>
        <div className="rounded-[var(--radius-btn)] border border-[var(--line-dark)] bg-[var(--ink)] p-[var(--space-16)]">
          <div className="type-mono text-[var(--text-on-dark-muted)]">
            OTA EDGE FIRMWARE
          </div>
          <div className="type-small mt-[var(--space-4)] font-mono font-medium text-[var(--accent)]">
            {fleetData[selectedRegion].ota}
          </div>
        </div>
      </div>
    </div>
  );
}
