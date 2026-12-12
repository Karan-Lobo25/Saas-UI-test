import React, { useState } from 'react';
import { ASSETS, SoftwareProduct } from '../data/catalog';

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
  const [revealPercent, setRevealPercent] = useState(55);
  const [region, setRegion] = useState<'Mumbai Regional' | 'Bengaluru Live' | 'Clean Feed'>('Mumbai Regional');
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
        <div>
          <p className="text-xs font-medium text-slate-300">
            Interactive Inprinting Comparison
          </p>
          <p className="text-xs text-slate-500">
            Drag slider to compare original broadcast graphics against AI-reconstructed regional replacement.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['Mumbai Regional', 'Bengaluru Live', 'Clean Feed'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setRegion(item)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                region === item
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-lg border border-white/10 bg-[#131823]">
        {!imgErr ? (
          <img
            src={ASSETS.inprintingArena}
            alt="Broadcast arena feed demonstrating AI Inprinting background reconstruction"
            referrerPolicy="no-referrer"
            onError={() => setImgErr(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-slate-800 to-slate-950" />
        )}

        {/* Original Broadcast Graphics Layer (Left of Slider) */}
        <div
          aria-hidden="true"
          style={{ clipPath: `inset(0 ${100 - revealPercent}% 0 0)` }}
          className="absolute inset-0 bg-black/15"
        >
          <div className="absolute left-4 top-4 rounded border border-amber-400/50 bg-amber-500/90 px-3 py-1.5 font-mono text-xs font-semibold text-black">
            ORIGINAL NATIONAL L-BAND · SPONSOR A
          </div>
          <div className="absolute bottom-4 left-4 right-1/3 rounded border border-white/20 bg-black/80 px-4 py-2 text-xs text-white">
            National Feed Overlay — Fixed Sponsor Graphic
          </div>
        </div>

        {/* AI Reconstructed & Regional Layer (Right of Slider) */}
        <div
          aria-hidden="true"
          style={{ clipPath: `inset(0 0 0 ${revealPercent}%)` }}
          className="absolute inset-0"
        >
          {region !== 'Clean Feed' && (
            <div className="absolute right-4 top-4 rounded border border-[#60A5FA]/60 bg-[#0E172A]/95 px-3 py-1.5 font-mono text-xs font-semibold text-[#93C5FD]">
              {region === 'Mumbai Regional'
                ? 'INPRINTED · MUMBAI REGIONAL ASTON'
                : 'INPRINTED · BENGALURU LIVE PROMO'}
            </div>
          )}
          <div className="absolute bottom-4 right-4 rounded border border-white/15 bg-black/75 px-3 py-1.5 font-mono text-xs text-slate-200">
            {region === 'Clean Feed'
              ? 'Background Reconstructed · 0 Artifacts'
              : 'Regionalized Inventory Ready'}
          </div>
        </div>

        {/* Divider Line */}
        <div
          aria-hidden="true"
          style={{ left: `${revealPercent}%` }}
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_8px_rgba(255,255,255,0.6)]"
        />
      </div>

      <div className="mt-3 flex items-center gap-4">
        <label htmlFor="inprint-slider" className="shrink-0 font-mono text-xs text-slate-400">
          Split {revealPercent}%
        </label>
        <input
          id="inprint-slider"
          type="range"
          min={5}
          max={95}
          value={revealPercent}
          onChange={(e) => setRevealPercent(Number(e.target.value))}
          className="h-1.5 w-full cursor-pointer accent-[#2563EB]"
        />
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
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-200">1-Shot Demucs Stem Isolation &amp; Cue Swap</p>
          <p className="text-xs text-slate-500">
            Isolate dialogue from third-party music and replace unlicensed tracks automatically.
          </p>
        </div>
        <div className="flex gap-1.5">
          {([
            { id: 'original', label: 'Original Mix' },
            { id: 'owned', label: 'Owned Library' },
            { id: 'ai', label: 'AI Score Swap' },
          ] as const).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setReplacementMode(mode.id)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                replacementMode === mode.id
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-white/10 text-slate-300 hover:bg-white/5'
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
              className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                active
                  ? 'border-[#3B82F6]/60 bg-[#2563EB]/10 text-white'
                  : 'border-white/10 bg-[#0E121A] text-slate-400 hover:border-white/20'
              }`}
            >
              <div>
                <div className="text-xs font-medium">{stem.label}</div>
                <div className="mt-0.5 font-mono text-[11px] text-slate-400">
                  {active ? 'Isolated Active' : 'Muted in Export'}
                </div>
              </div>
              <span className="font-mono text-xs tabular-nums">
                {active ? stem.level : '0%'}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-[#0E121A] px-4 py-3 text-xs">
        <span className="text-slate-300">
          Cue Sheet Clearance:{' '}
          <strong className="font-medium text-white">
            {replacementMode === 'original'
              ? '2 Rights Holder Matches Flagged'
              : replacementMode === 'owned'
                ? 'Replaced with Owned Catalog Track #DR-409'
                : 'Replaced with Royalty-Free AI Score'}
          </strong>
        </span>
        <span className="font-mono text-[#93C5FD]">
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
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs font-medium text-slate-200">
            {isManagement ? 'Multi-Language Delivery & Role Workflow' : 'Browser QC & Waveform Cue Preview'}
          </p>
          <p className="text-xs text-slate-500">
            Inspect live reading speed (CPS) and target delivery format output.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['EN', 'ES', 'HI', 'JA'] as const).map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              className={`rounded-md px-2.5 py-1 font-mono text-xs transition-colors ${
                lang === code
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {code}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 rounded-lg border border-white/10 bg-[#0E121A] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
          <span>CUE 014 · 00:08:12.400 → 00:08:16.250</span>
          <span className="text-[#93C5FD]">{cueMap[lang].cps} · QC Optimal</span>
        </div>
        <p className="mt-3 rounded-md bg-black/50 px-4 py-3 text-center text-sm font-medium text-white">
          {cueMap[lang].line}
        </p>

        {/* Static precision waveform bar representation */}
        <div aria-hidden="true" className="mt-4 flex h-10 items-end gap-1">
          {[32, 58, 74, 45, 86, 92, 61, 48, 79, 88, 54, 40, 72, 95, 68, 43, 66, 82, 51, 37, 64, 77, 49, 34].map(
            (height, idx) => (
              <div
                key={idx}
                style={{ height: `${height}%` }}
                className={`flex-1 rounded-sm ${idx >= 6 && idx <= 17 ? 'bg-[#3B82F6]' : 'bg-white/15'}`}
              />
            ),
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-slate-400">Export Format:</span>
          {(['SRT', 'VTT', 'EBU-STL', 'TTML'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`rounded px-2 py-1 font-mono text-xs transition-colors ${
                format === fmt
                  ? 'bg-white/15 text-white'
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-slate-400">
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
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-5">
      <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-[#0E121A]">
            {!imgErr ? (
              <img
                src={ASSETS.eboxHardware}
                alt="EBox 3-in-1 broadcast edge device"
                referrerPolicy="no-referrer"
                onError={() => setImgErr(true)}
                className="aspect-[4/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[4/3] items-center justify-center text-xs text-slate-400">
                EBox Edge Appliance
              </div>
            )}
          </div>
        </div>

        <div className="md:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-200">
              {isLongForm
                ? 'Watermark Long-Form Replacement (No SCTE-35)'
                : 'Live TEN 5 Feed vs. EBox Output'}
            </p>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setFeedMode('national')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  feedMode === 'national'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-white/10 text-slate-300 hover:bg-white/5'
                }`}
              >
                National Feed
              </button>
              <button
                type="button"
                onClick={() => setFeedMode('ebox')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                  feedMode === 'ebox'
                    ? 'bg-[#2563EB] text-white'
                    : 'border border-white/10 text-slate-300 hover:bg-white/5'
                }`}
              >
                EBox Edge Output
              </button>
            </div>
          </div>

          <div className="mt-3 rounded-lg border border-white/10 bg-[#0E121A] p-4">
            <div className="flex items-center justify-between font-mono text-xs text-slate-400">
              <span>{feedMode === 'national' ? 'UPSTREAM FEED · CLEAN' : 'EBOX WATERMARK TRIGGERED'}</span>
              <span className="text-[#93C5FD]">SCTE-35: Not Required</span>
            </div>
            <p className="mt-3 text-sm font-medium text-white">
              {feedMode === 'national'
                ? 'National ad break / zonal program playing straight through without localization.'
                : isLongForm
                  ? 'Embedded watermark detected: EBox swapped national program block with local affiliate feed.'
                  : 'AI fingerprint matched national advert: EBox dynamically masked slot with regional promo.'}
            </p>
            <p className="mt-2 text-xs text-slate-400">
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
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-5">
      <p className="text-xs font-medium text-slate-200">Archive Character &amp; OCR Index Explorer</p>
      <p className="mt-1 text-xs text-slate-500">
        Select a recognised entity to inspect indexed timecode appearances for instant promo &amp; reel assembly.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {Object.keys(characters).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelectedChar(name)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedChar === name
                ? 'bg-[#2563EB] text-white'
                : 'border border-white/10 text-slate-300 hover:bg-white/5'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {characters[selectedChar].map((tc) => (
          <div key={tc} className="rounded-lg border border-white/10 bg-[#0E121A] p-3">
            <div className="font-mono text-sm font-medium tabular-nums text-white">{tc}</div>
            <div className="mt-1 text-[11px] text-slate-400">Indexed Clip Ready</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SrtFleetSimulator() {
  const [selectedRegion, setSelectedRegion] = useState<'APAC North' | 'India Metro' | 'EMEA Core'>('India Metro');
  const fleetData = {
    'India Metro': { nodes: '842 drop-off points', rtt: '18 ms RTT', ota: 'v4.2 Synced' },
    'APAC North': { nodes: '690 drop-off points', rtt: '24 ms RTT', ota: 'v4.2 Synced' },
    'EMEA Core': { nodes: '510 drop-off points', rtt: '31 ms RTT', ota: 'v4.2 Synced' },
  };

  return (
    <div className="rounded-xl border border-white/10 bg-[#090C11] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-200">SRT Affiliate Fleet &amp; OTA Monitor</p>
        <div className="flex gap-1.5">
          {(['India Metro', 'APAC North', 'EMEA Core'] as const).map((region) => (
            <button
              key={region}
              type="button"
              onClick={() => setSelectedRegion(region)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                selectedRegion === region
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-white/10 text-slate-300 hover:bg-white/5'
              }`}
            >
              {region}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-[#0E121A] p-3.5">
          <div className="text-xs text-slate-400">Affiliate Coverage</div>
          <div className="mt-1 font-mono text-sm font-medium text-white">
            {fleetData[selectedRegion].nodes}
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#0E121A] p-3.5">
          <div className="text-xs text-slate-400">Transport Latency</div>
          <div className="mt-1 font-mono text-sm font-medium text-white">
            {fleetData[selectedRegion].rtt}
          </div>
        </div>
        <div className="rounded-lg border border-white/10 bg-[#0E121A] p-3.5">
          <div className="text-xs text-slate-400">OTA Edge Firmware</div>
          <div className="mt-1 font-mono text-sm font-medium text-[#93C5FD]">
            {fleetData[selectedRegion].ota}
          </div>
        </div>
      </div>
    </div>
  );
}
