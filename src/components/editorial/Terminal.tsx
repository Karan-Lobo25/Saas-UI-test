import React, { useRef, useState } from 'react';
import { TERMINAL_FILES } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';
import { AsciiField } from './AsciiField';

export function Terminal() {
  const [selectedId, setSelectedId] = useState(TERMINAL_FILES[0].id);
  const sectionRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeFile = TERMINAL_FILES.find((f) => f.id === selectedId) ?? TERMINAL_FILES[0];

  useRevealOnce(sectionRef);

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % TERMINAL_FILES.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + TERMINAL_FILES.length) % TERMINAL_FILES.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = TERMINAL_FILES.length - 1;
    }

    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedId(TERMINAL_FILES[nextIdx].id);
      tabRefs.current[nextIdx]?.focus();
    }
  };

  return (
    <section
      id="terminal"
      ref={sectionRef}
      className="section-shell section-dark section-rhythm z-[var(--z-base)]"
    >
      <AsciiField />

      <div className="container-grid relative z-[var(--z-sticky)]">
        <div
          data-reveal
          className="flex flex-col justify-between gap-[var(--space-24)] border-b border-[var(--line-dark)] pb-[var(--space-32)] lg:flex-row lg:items-end"
        >
          <div>
            <p className="type-mono text-[var(--text-on-dark-muted)]">
              <span className="text-[var(--accent)]">006</span> / RUNTIME INSPECTOR
            </p>
            <ParticleHeadline
              text="Engineered for broadcast uptime."
              color="#F2EFE9"
              className="type-h2 mt-[var(--space-16)] text-[var(--text-on-dark)]"
            />
          </div>
          <p className="type-body text-[var(--text-on-dark-muted)]">
            Inspect the runtime services behind subtitling, Demucs stems, GPU inpainting, SRT
            telemetry, and EBox edge hardware.
          </p>
        </div>

        {/* Faux IDE / Terminal Window */}
        <div
          data-reveal
          className="card-surface-dark mt-[var(--space-32)] overflow-hidden"
        >
          {/* Window Chrome Bar */}
          <div className="type-mono flex items-center justify-between border-b border-[var(--line-dark)] bg-[var(--ink)] px-[var(--space-16)] py-[var(--space-12)] text-[var(--text-on-dark-muted)]">
            <div className="flex items-center gap-[var(--space-12)]">
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
              <span>DRPULSE-360 / RUNTIME INSPECTOR</span>
            </div>
            <span className="hidden sm:inline">{activeFile.protocol}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left File Tree with Roving Keyboard Nav */}
            <div
              role="tablist"
              aria-label="DRPulse 360 architecture module files"
              className="divide-y divide-[var(--line-dark)] border-b border-[var(--line-dark)] bg-[var(--ink)] lg:col-span-4 lg:border-b-0 lg:border-r"
            >
              {TERMINAL_FILES.map((file, idx) => {
                const selected = file.id === activeFile.id;
                return (
                  <button
                    key={file.id}
                    ref={(el) => {
                      tabRefs.current[idx] = el;
                    }}
                    type="button"
                    role="tab"
                    tabIndex={selected ? 0 : -1}
                    aria-selected={selected}
                    onClick={() => setSelectedId(file.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, idx)}
                    className={`type-mono flex min-h-11 w-full items-center justify-between gap-[var(--space-8)] px-[var(--space-16)] py-[var(--space-12)] text-left transition-colors duration-[var(--dur-micro)] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--accent)] ${
                      selected
                        ? 'bg-[var(--ink-2)] text-[var(--text-on-dark)]'
                        : 'text-[var(--text-on-dark-muted)] hover:bg-[var(--dark-hover)] hover:text-[var(--text-on-dark)]'
                    }`}
                  >
                    <span className="inline-flex min-w-0 items-center gap-[var(--space-12)]">
                      <span className={selected ? 'text-[var(--accent)]' : 'text-[var(--text-on-dark-muted)]'}>
                        {file.moduleIndex}
                      </span>
                      <span className="truncate">{file.filename}</span>
                    </span>
                    {selected && <span className="shrink-0 text-[var(--accent)]">ACTIVE</span>}
                  </button>
                );
              })}
            </div>

            {/* Right Terminal Spec & Code Stream */}
            <div
              key={activeFile.id}
              className="animate-crossfade flex flex-col justify-between p-[var(--space-24)] sm:p-[var(--space-32)] lg:col-span-8"
            >
              <div>
                <div className="type-mono text-[var(--text-on-dark-muted)]">
                  MODULE {activeFile.moduleIndex} — {activeFile.title}
                </div>

                <pre className="type-small mt-[var(--space-24)] overflow-x-auto border-l border-[var(--accent)] pl-[var(--space-16)] font-mono leading-relaxed text-[var(--text-on-dark)]">
                  {activeFile.lines.map((line, i) => (
                    <div key={line} className="flex gap-[var(--space-16)] py-0.5">
                      <span className="select-none text-[var(--text-on-dark-muted)]">0{i + 1}</span>
                      <span>{line}</span>
                    </div>
                  ))}
                  <div className="flex gap-[var(--space-16)] py-0.5">
                    <span className="select-none text-[var(--text-on-dark-muted)]">0{activeFile.lines.length + 1}</span>
                    <span>
                      <span className="animate-drp-caret inline-block h-4 w-2 bg-[var(--accent)] align-middle" />
                    </span>
                  </div>
                </pre>
              </div>

              <div className="mt-[var(--space-32)] border-t border-[var(--line-dark)] pt-[var(--space-24)]">
                <div className="type-mono text-[var(--text-on-dark-muted)]">
                  VERIFIED TECHNOLOGY STACK
                </div>
                <div className="type-mono mt-[var(--space-12)] flex flex-wrap gap-x-[var(--space-24)] gap-y-[var(--space-8)] text-[var(--text-on-dark)]">
                  {activeFile.stack.map((tech) => (
                    <span key={tech} className="inline-flex items-center gap-[var(--space-8)]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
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
