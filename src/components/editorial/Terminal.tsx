import React, { useRef, useState } from 'react';
import { TERMINAL_FILES } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';
import { AsciiField } from './AsciiField';

export function Terminal() {
  const [selectedId, setSelectedId] = useState(TERMINAL_FILES[0].id);
  const sectionRef = useRef<HTMLElement | null>(null);
  const activeFile = TERMINAL_FILES.find((f) => f.id === selectedId) ?? TERMINAL_FILES[0];

  useRevealOnce(sectionRef);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-[#141414] py-16 text-[#EFECE6] lg:py-24"
    >
      <AsciiField />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8">
        <div
          data-reveal
          className="flex flex-col justify-between gap-4 border-b border-[#EFECE6]/12 pb-8 lg:flex-row lg:items-end"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              005 / SYSTEM ARCHITECTURE &amp; STACK
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Engineered for broadcast uptime.
            </h2>
          </div>
          <p className="max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/70">
            Inspect the runtime services behind subtitling, Demucs stems, GPU inpainting, SRT
            telemetry, and EBox edge hardware.
          </p>
        </div>

        {/* Faux IDE / Terminal Window */}
        <div
          data-reveal
          className="mt-10 overflow-hidden rounded-[2px] border border-[#EFECE6]/18 bg-[#1A1A1A]"
        >
          {/* Window Chrome Bar */}
          <div className="flex items-center justify-between border-b border-[#EFECE6]/12 bg-[#141414] px-4 py-3 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/70">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rounded-full bg-[#2EF2C0]" />
              <span>DRPULSE-360 / RUNTIME INSPECTOR</span>
            </div>
            <span className="hidden sm:inline">{activeFile.protocol}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left File Tree */}
            <div
              role="tablist"
              aria-label="DRPulse 360 architecture module files"
              className="divide-y divide-[#EFECE6]/10 border-b border-[#EFECE6]/12 bg-[#141414] lg:col-span-4 lg:border-b-0 lg:border-r"
            >
              {TERMINAL_FILES.map((file) => {
                const selected = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setSelectedId(file.id)}
                    className={`flex min-h-12 w-full items-center justify-between px-4 py-3 text-left font-mono text-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#2EF2C0] ${
                      selected
                        ? 'bg-[#1A1A1A] text-[#EFECE6]'
                        : 'text-[#EFECE6]/60 hover:bg-[#1A1A1A]/60 hover:text-[#EFECE6]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 truncate">
                      <span className={selected ? 'text-[#2EF2C0]' : 'text-[#EFECE6]/45'}>
                        {file.moduleIndex}
                      </span>
                      <span className="truncate">{file.filename}</span>
                    </span>
                    {selected && <span className="text-[10px] text-[#2EF2C0]">ACTIVE</span>}
                  </button>
                );
              })}
            </div>

            {/* Right Terminal Spec & Code Stream */}
            <div key={activeFile.id} className="animate-crossfade flex flex-col justify-between p-5 sm:p-8 lg:col-span-8">
              <div>
                <div className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  MODULE {activeFile.moduleIndex} — {activeFile.title}
                </div>

                <pre className="mt-5 overflow-x-auto border-l border-[#2EF2C0]/60 pl-4 font-mono text-xs leading-relaxed text-[#EFECE6] sm:text-sm">
                  {activeFile.lines.map((line, i) => (
                    <div key={line} className="flex gap-4 py-0.5">
                      <span className="select-none text-[#EFECE6]/35">0{i + 1}</span>
                      <span>{line}</span>
                    </div>
                  ))}
                  <div className="flex gap-4 py-0.5">
                    <span className="select-none text-[#EFECE6]/35">0{activeFile.lines.length + 1}</span>
                    <span>
                      <span className="animate-drp-caret inline-block h-4 w-2 bg-[#2EF2C0] align-middle" />
                    </span>
                  </div>
                </pre>
              </div>

              <div className="mt-8 border-t border-[#EFECE6]/12 pt-5">
                <div className="font-mono text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  VERIFIED TECHNOLOGY STACK
                </div>
                <div className="mt-2.5 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-[#EFECE6]">
                  {activeFile.stack.map((tech) => (
                    <span key={tech} className="inline-flex items-center gap-2">
                      <span className="h-1 w-1 rounded-full bg-[#2EF2C0]" />
                      <span>{tech}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
