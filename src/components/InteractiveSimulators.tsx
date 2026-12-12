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
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setImgErr(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <div className="h-full w-full bg-[#1A1A1A]" />
  );

  return (
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 text-[#EFECE6]">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
            INTERACTIVE INPRINTING COMPARISON
          </p>
          <p className="mt-0.5 text-xs text-[#EFECE6]/65">
            Drag the divider to inspect AI background rebuild &amp; regional replacement.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Mumbai Regional', 'Bengaluru Live', 'Clean Feed'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRegion(item)}
              className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                region === item
                  ? 'bg-[#EFECE6] font-medium text-[#141414]'
                  : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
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
            <div className="absolute inset-0 bg-[#141414]/20" />
            <div className="absolute bottom-3 left-3 right-1/3 rounded-[2px] border border-[#EFECE6]/25 bg-[#141414]/92 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[#EFECE6]">
              National Feed Overlay · Fixed Sponsor Graphic
            </div>
          </div>
        }
        renderRight={
          <div className="relative h-full w-full">
            {arenaBackdrop}
            <div className="absolute bottom-3 right-3 rounded-[2px] border border-[#2EF2C0]/55 bg-[#141414]/92 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.05em] text-[#2EF2C0]">
              {region === 'Clean Feed'
                ? 'Background Reconstructed · 0 Artifacts'
                : 'Regionalized Inventory Ready'}
            </div>
          </div>
        }
      />

      <div className="mt-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
        <span>Drag handle or swipe frame</span>
        <span className="tabular-nums text-[#2EF2C0]">SPLIT {revealPercent}%</span>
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
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 sm:p-5 text-[#EFECE6]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6]/12 pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
            1-SHOT DEMUCS STEM ISOLATION &amp; CUE SWAP
          </p>
          <p className="mt-0.5 text-xs text-[#EFECE6]/65">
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
              className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                replacementMode === mode.id
                  ? 'bg-[#EFECE6] font-medium text-[#141414]'
                  : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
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
              className={`btn-interactive flex items-center justify-between rounded-[2px] border px-4 py-3 text-left ${
                active
                  ? 'border-[#2EF2C0]/60 bg-[#141414] text-[#EFECE6]'
                  : 'border-[#EFECE6]/12 bg-[#141414]/60 text-[#EFECE6]/55 hover:border-[#EFECE6]/30'
              }`}
            >
              <div>
                <div className="text-xs font-medium">{stem.label}</div>
                <div className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  {active ? 'Isolated Active' : 'Muted in Export'}
                </div>
              </div>
              <span
                className={`font-mono text-xs tabular-nums ${
                  active ? 'text-[#2EF2C0]' : 'text-[#EFECE6]/45'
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
        className="animate-crossfade mt-4 flex flex-wrap items-center justify-between gap-2 rounded-[2px] border border-[#EFECE6]/12 bg-[#141414] px-4 py-3 text-xs"
      >
        <span className="text-[#EFECE6]/68">
          Cue Sheet Clearance:{' '}
          <strong className="font-medium text-[#EFECE6]">
            {replacementMode === 'original'
              ? '2 Rights Holder Matches Flagged'
              : replacementMode === 'owned'
                ? 'Replaced with Owned Catalog Track #DR-409'
                : 'Replaced with Royalty-Free AI Score'}
          </strong>
        </span>
        <span
          className={`font-mono text-[11px] uppercase tracking-[0.06em] ${
            replacementMode === 'original' ? 'text-[#EFECE6]/80' : 'text-[#2EF2C0]'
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
    EN: { line: 'Every broadcast feed stays synchronized across affiliates.', cps: '14.2 CPS' },
    ES: { line: 'Cada señal de emisión permanece sincronizada en cada afiliado.', cps: '15.6 CPS' },
    HI: { line: 'हर प्रसारण फ़ीड सभी सहयोगी केंद्रों पर सिंक्रनाइज़ रहता है।', cps: '13.8 CPS' },
    JA: { line: 'すべての放送フィードは関連局間で同期されています。', cps: '11.4 CPS' },
  };

  return (
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 sm:p-5 text-[#EFECE6]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6]/12 pb-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
            {isManagement
              ? 'MULTI-LANGUAGE DELIVERY & ROLE WORKFLOW'
              : 'BROWSER QC & WAVEFORM CUE PREVIEW'}
          </p>
          <p className="mt-0.5 text-xs text-[#EFECE6]/65">
            Inspect live reading speed (CPS) and target delivery format output.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['EN', 'ES', 'HI', 'JA'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                lang === code
                  ? 'bg-[#EFECE6] font-medium text-[#141414]'
                  : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-[2px] border border-[#EFECE6]/12 bg-[#141414] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
          <span>CUE 014 · 00:08:12.400 → 00:08:16.250</span>
          <span className="text-[#2EF2C0]">{cueMap[lang].cps} · QC OPTIMAL</span>
        </div>
        <p
          key={lang}
          className="animate-crossfade mt-3 rounded-[2px] border border-[#EFECE6]/12 bg-[#1A1A1A] px-4 py-3 text-center text-sm font-medium text-[#EFECE6]"
        >
          {cueMap[lang].line}
        </p>

        {/* Monochrome signal waveform array with active cue region */}
        <div aria-hidden="true" className="mt-4 flex h-10 items-end gap-1">
          {[32, 58, 74, 45, 86, 92, 61, 48, 79, 88, 54, 40, 72, 95, 68, 43, 66, 82, 51, 37, 64, 77, 49, 34].map(
            (height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-[1px] ${
                  idx >= 6 && idx <= 17 ? 'bg-[#2EF2C0]' : 'bg-[#EFECE6]/22'
                }`}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
            FORMAT:
          </span>
          {(['SRT', 'VTT', 'EBU-STL', 'TTML'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`rounded-[2px] px-2 py-1 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors ${
                format === fmt
                  ? 'border border-[#2EF2C0]/70 bg-[#2EF2C0]/12 text-[#2EF2C0]'
                  : 'text-[#EFECE6]/60 hover:text-[#EFECE6]'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
        <span className="font-mono text-[11px] text-[#EFECE6]/60">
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
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 sm:p-5 text-[#EFECE6]">
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-[2px] border border-[#EFECE6]/14 bg-[#141414]">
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
              <div className="flex aspect-[4/3] items-center justify-center font-mono text-xs uppercase text-[#EFECE6]/55">
                EBox Edge Appliance
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
              {isLongForm
                ? 'WATERMARK LONG-FORM REPLACEMENT'
                : 'LIVE TEN 5 FEED VS. EBOX OUTPUT'}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFeedMode('national')}
                className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                  feedMode === 'national'
                    ? 'bg-[#EFECE6] font-medium text-[#141414]'
                    : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
                }`}
              >
                National Feed
              </button>
              <button
                type="button"
                onClick={() => setFeedMode('ebox')}
                className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                  feedMode === 'ebox'
                    ? 'bg-[#EFECE6] font-medium text-[#141414]'
                    : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
                }`}
              >
                EBox Edge Output
              </button>
            </div>
          </div>

          <div
            key={feedMode}
            className="animate-crossfade mt-3 rounded-[2px] border border-[#EFECE6]/12 bg-[#141414] p-4"
          >
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/60">
              <span>{feedMode === 'national' ? 'UPSTREAM FEED · CLEAN' : 'EBOX WATERMARK TRIGGERED'}</span>
              <span className="text-[#2EF2C0]">SCTE-35: NOT REQUIRED</span>
            </div>
            <p className="mt-3 text-sm font-medium text-[#EFECE6]">
              {feedMode === 'national'
                ? 'National ad break / zonal program playing straight through without localization.'
                : isLongForm
                  ? 'Embedded watermark detected: EBox swapped national program block with local affiliate feed.'
                  : 'AI fingerprint matched national advert: EBox dynamically masked slot with regional promo.'}
            </p>
            <p className="mt-2 text-xs text-[#EFECE6]/65">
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
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 sm:p-5 text-[#EFECE6]">
      <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
        ARCHIVE CHARACTER &amp; OCR INDEX EXPLORER
      </p>
      <p className="mt-1 text-xs text-[#EFECE6]/65">
        Select a recognised entity to inspect indexed timecode appearances for instant promo assembly.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {Object.keys(characters).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedChar(name)}
            className={`rounded-[2px] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.06em] transition-colors ${
              selectedChar === name
                ? 'bg-[#EFECE6] font-medium text-[#141414]'
                : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div key={selectedChar} className="animate-crossfade mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {characters[selectedChar].map((tc) => (
          <div key={tc} className="rounded-[2px] border border-[#EFECE6]/14 bg-[#141414] p-3">
            <div className="font-mono text-sm font-medium tabular-nums text-[#2EF2C0]">{tc}</div>
            <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.05em] text-[#EFECE6]/55">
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
    <div className="rounded-[2px] border border-[#EFECE6]/15 bg-[#1A1A1A] p-4 sm:p-5 text-[#EFECE6]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]">
          SRT AFFILIATE FLEET &amp; OTA MONITOR
        </p>
        <div className="flex gap-1.5">
          {(['India Metro', 'APAC North', 'EMEA Core'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`btn-interactive rounded-[2px] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.06em] ${
                selectedRegion === region
                  ? 'bg-[#EFECE6] font-medium text-[#141414]'
                  : 'border border-[#EFECE6]/18 text-[#EFECE6]/68 hover:text-[#EFECE6]'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div key={selectedRegion} className="animate-crossfade mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-[2px] border border-[#EFECE6]/14 bg-[#141414] p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
            AFFILIATE COVERAGE
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#EFECE6]">
            {fleetData[selectedRegion].nodes}
          </div>
        </div>
        <div className="rounded-[2px] border border-[#EFECE6]/14 bg-[#141414] p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
            TRANSPORT LATENCY
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#EFECE6]">
            {fleetData[selectedRegion].rtt}
          </div>
        </div>
        <div className="rounded-[2px] border border-[#EFECE6]/14 bg-[#141414] p-3.5">
          <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
            OTA EDGE FIRMWARE
          </div>
          <div className="mt-1 font-mono text-sm font-medium text-[#2EF2C0]">
            {fleetData[selectedRegion].ota}
          </div>
        </div>
      </div>
    </div>
  );
}
