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

  const arenaBackdrop = !imgErr ? (
    <img
      src={ASSETS.inprintingArena}
      alt="Broadcast arena feed demonstrating AI Inprinting background reconstruction"
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="h-full w-full bg-gradient-to-br from-[var(--indigo)] to-[var(--void)]" />
  );

  return (
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-xs font-medium text-[var(--text-hi)]">
            Interactive Inprinting Comparison
          </p>
          <p className="text-xs text-[var(--text-lo)]">
            Drag the refracting slider to inspect AI background rebuild &amp; regional replacement.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Mumbai Regional', 'Bengaluru Live', 'Clean Feed'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRegion(item)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                region === item
                  ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                  : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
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
            {arenaBackdrop}
            <div className="absolute inset-0 bg-black/15" />
            <div className="absolute bottom-4 left-4 right-1/3 rounded-lg border border-[var(--ember)]/40 bg-[var(--void)]/85 px-4 py-2 text-xs text-[#EEF2FF]">
              National Feed Overlay · Fixed Sponsor Graphic
            </div>
          </div>
        }
        renderRight={
          <div className="relative h-full w-full">
            {arenaBackdrop}
            <div className="absolute bottom-4 right-4 rounded-lg border border-[var(--pulse)]/45 bg-[var(--void)]/85 px-3 py-1.5 font-mono text-xs text-[var(--pulse)]">
              {region === 'Clean Feed'
                ? 'Background Reconstructed · 0 Artifacts'
                : 'Regionalized Inventory Ready'}
            </div>
          </div>
        }
      />

      <div className="mt-3 flex items-center justify-between font-mono text-xs text-[var(--text-lo)]">
        <span>Drag handle or swipe frame</span>
        <span className="tabular-nums text-[var(--pulse)]">Split {revealPercent}%</span>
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
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-hi)]">
            1-Shot Demucs Stem Isolation &amp; Cue Swap
          </p>
          <p className="text-xs text-[var(--text-lo)]">
            Isolate dialogue from third-party music and swap unlicensed tracks cleanly.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {([
            { id: 'original', label: 'Original Mix' },
            { id: 'owned', label: 'Owned Library' },
            { id: 'ai', label: 'AI Score Swap' },
          ] as const).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setReplacementMode(mode.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                replacementMode === mode.id
                  ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                  : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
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
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                active
                  ? 'border-[var(--pulse)]/55 bg-[var(--pulse)]/10 text-[var(--text-hi)]'
                  : 'border-[var(--line)] bg-[var(--void)]/50 text-[var(--text-lo)] hover:border-[var(--line-strong)]'
              }`}
            >
              <div>
                <div className="text-xs font-medium">{stem.label}</div>
                <div className="mt-0.5 font-mono text-[11px] text-[var(--text-lo)]">
                  {active ? 'Isolated Active' : 'Muted in Export'}
                </div>
              </div>
              <span
                className={`font-mono text-xs tabular-nums ${
                  active ? 'text-[var(--pulse)]' : 'text-[var(--text-lo)]'
                }`}
              >
                {active ? stem.level : '0%'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--void)]/55 px-4 py-3 text-xs">
        <span className="text-[var(--text-lo)]">
          Cue Sheet Clearance:{' '}
          <strong className="font-medium text-[var(--text-hi)]">
            {replacementMode === 'original'
              ? '2 Rights Holder Matches Flagged'
              : replacementMode === 'owned'
                ? 'Replaced with Owned Catalog Track #DR-409'
                : 'Replaced with Royalty-Free AI Score'}
          </strong>
        </span>
        <span
          className={`font-mono ${
            replacementMode === 'original' ? 'text-[var(--ember)]' : 'text-[var(--pulse)]'
          }`}
        >
          {replacementMode === 'original' ? 'Review Required' : 'Clear for Broadcast'}
        </span>
      </div>
    </div>
  );
}

function SubtitleStudioSimulator({ isManagement }: { isManagement: boolean }) {
  const [lang, setLang] = useState<'EN' | 'ES' | 'HI' | 'JA'>('EN');
  const [format, setFormat] = useState<'SRT' | 'VTT' | 'EBU-STL' | 'TTML'>('SRT');

  const cueMap: Record<typeof lang, { line: string; cps: string }> = {
    EN: { line: 'Every broadcast feed stays synchronized across affiliates.', cps: '14.2 CPS' },
    ES: { line: 'Cada señal de emisión permanece sincronizada en cada afiliado.', cps: '15.6 CPS' },
    HI: { line: 'हर प्रसारण फ़ीड सभी सहयोगी केंद्रों पर सिंक्रनाइज़ रहता है।', cps: '13.8 CPS' },
    JA: { line: 'すべての放送フィードは関連局間で同期されています。', cps: '11.4 CPS' },
  };

  return (
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <p className="text-xs font-medium text-[var(--text-hi)]">
            {isManagement
              ? 'Multi-Language Delivery & Role Workflow'
              : 'Browser QC & Waveform Cue Preview'}
          </p>
          <p className="text-xs text-[var(--text-lo)]">
            Inspect live reading speed (CPS) and target delivery format output.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['EN', 'ES', 'HI', 'JA'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                lang === code
                  ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                  : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--text-lo)]">
          <span>CUE 014 · 00:08:12.400 → 00:08:16.250</span>
          <span className="text-[var(--pulse)]">{cueMap[lang].cps} · QC Optimal</span>
        </div>
        <p className="mt-3 rounded-lg border border-[var(--line)] bg-[var(--void)] px-4 py-3 text-center text-sm font-medium text-[var(--text-hi)]">
          {cueMap[lang].line}
        </p>

        {/* Precision signal waveform array */}
        <div aria-hidden="true" className="mt-4 flex h-10 items-end gap-1">
          {[32, 58, 74, 45, 86, 92, 61, 48, 79, 88, 54, 40, 72, 95, 68, 43, 66, 82, 51, 37, 64, 77, 49, 34].map(
            (height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-sm ${
                  idx >= 6 && idx <= 17
                    ? 'bg-gradient-to-t from-[var(--cobalt)] to-[var(--pulse)]'
                    : 'bg-[var(--line-strong)]'
                }`}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-[var(--text-lo)]">Export Format:</span>
          {(['SRT', 'VTT', 'EBU-STL', 'TTML'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`rounded-lg px-2 py-1 font-mono text-xs transition-colors ${
                format === fmt
                  ? 'border border-[var(--pulse)]/60 bg-[var(--pulse)]/15 text-[var(--pulse)]'
                  : 'text-[var(--text-lo)] hover:text-[var(--text-hi)]'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-[var(--text-lo)]">
          Ready: title_master_{lang.toLowerCase()}.{format.toLowerCase()}
        </span>
      </div>
    </div>
  );
}

function EBoxRevenueSimulator({ isLongForm }: { isLongForm: boolean }) {
  const [feedMode, setFeedMode] = useState<'national' | 'ebox'>('ebox');
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-5">
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--void)]">
            {!imgErr ? (
              <img
                src={ASSETS.eboxHardware}
                alt="EBox 3-in-1 broadcast edge device"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-xs text-[var(--text-lo)]">
                EBox Edge Appliance
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-hi)]">
              {isLongForm
                ? 'Watermark Long-Form Replacement (No SCTE-35)'
                : 'Live TEN 5 Feed vs. EBox Output'}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFeedMode('national')}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  feedMode === 'national'
                    ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                    : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                }`}
              >
                National Feed
              </button>
              <button
                type="button"
                onClick={() => setFeedMode('ebox')}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                  feedMode === 'ebox'
                    ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                    : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
                }`}
              >
                EBox Edge Output
              </button>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-4">
            <div className="flex items-center justify-between font-mono text-xs text-[var(--text-lo)]">
              <span>{feedMode === 'national' ? 'UPSTREAM FEED · CLEAN' : 'EBOX WATERMARK TRIGGERED'}</span>
              <span className="text-[var(--pulse)]">SCTE-35: Not Required</span>
            </div>
            <p className="mt-3 text-sm font-medium text-[var(--text-hi)]">
              {feedMode === 'national'
                ? 'National ad break / zonal program playing straight through without localization.'
                : isLongForm
                  ? 'Embedded watermark detected: EBox swapped national program block with local affiliate feed.'
                  : 'AI fingerprint matched national advert: EBox dynamically masked slot with regional promo.'}
            </p>
            <p className="mt-2 text-xs text-[var(--text-lo)]">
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
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-5">
      <p className="text-xs font-medium text-[var(--text-hi)]">
        Archive Character &amp; OCR Index Explorer
      </p>
      <p className="mt-1 text-xs text-[var(--text-lo)]">
        Select a recognised entity to inspect indexed timecode appearances for instant promo assembly.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {Object.keys(characters).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedChar(name)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedChar === name
                ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {characters[selectedChar].map((tc) => (
          <div key={tc} className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-3">
            <div className="font-mono text-sm font-medium tabular-nums text-[var(--pulse)]">
              {tc}
            </div>
            <div className="mt-1 text-[11px] text-[var(--text-lo)]">Indexed Clip Ready</div>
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
    <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--abyss)]/80 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-[var(--text-hi)]">SRT Affiliate Fleet &amp; OTA Monitor</p>
        <div className="flex gap-1.5">
          {(['India Metro', 'APAC North', 'EMEA Core'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                selectedRegion === region
                  ? 'bg-[var(--pulse)] text-[var(--pulse-ink)] font-semibold'
                  : 'border border-[var(--line)] text-[var(--text-lo)] hover:text-[var(--text-hi)]'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-3.5">
          <div className="text-xs text-[var(--text-lo)]">Affiliate Coverage</div>
          <div className="mt-1 font-mono text-sm font-medium text-[var(--text-hi)]">
            {fleetData[selectedRegion].nodes}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-3.5">
          <div className="text-xs text-[var(--text-lo)]">Transport Latency</div>
          <div className="mt-1 font-mono text-sm font-medium text-[var(--text-hi)]">
            {fleetData[selectedRegion].rtt}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--void)]/55 p-3.5">
          <div className="text-xs text-[var(--text-lo)]">OTA Edge Firmware</div>
          <div className="mt-1 font-mono text-sm font-medium text-[var(--pulse)]">
            {fleetData[selectedRegion].ota}
          </div>
        </div>
      </div>
    </div>
  );
}
