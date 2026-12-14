import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLATFORM_FAQS } from '../../data/catalog';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';

gsap.registerPlugin(ScrollTrigger);

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(PLATFORM_FAQS[0].id);
  const { emitBurst, effectsDisabled } = useParticleDirector();
  const sectionRef = useRef<HTMLElement | null>(null);
  const iconRefs = useRef<Record<string, HTMLSpanElement | null>>({});

  useRevealOnce(sectionRef);

  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 320);
    return () => window.clearTimeout(timer);
  }, [openId]);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="section-shell section-light section-rhythm z-[var(--z-base)] border-t border-[var(--line-light)]"
    >
      <div className="container-grid">
        <div className="grid grid-cols-1 items-start gap-[var(--space-48)] lg:grid-cols-12 lg:gap-[var(--space-64)]">
          {/* Left Sticky Column */}
          <div data-reveal className="lg:sticky lg:top-20 lg:col-span-5">
            <p className="type-mono text-[var(--text-on-light-muted)]">
              <span className="font-medium text-[var(--text-on-light)]">008</span> / TECHNICAL FAQ
            </p>
            <ParticleHeadline
              text={'Before you buy.\nBefore you start.'}
              color="#141414"
              className="type-h2 mt-[var(--space-16)] text-[var(--text-on-light)]"
            />
            <p className="type-body mt-[var(--space-24)] text-[var(--text-on-light-muted)]">
              Specifications covering SCTE-35 independence, subtitle formats, tenant isolation, and
              d-Kagaz hardware endurance.
            </p>
          </div>

          {/* Right Column: Aligned 3-Track Grid Accordion Rows with 240ms Smooth Transition */}
          <div className="divide-y divide-[var(--line-light)] border-y border-[var(--line-light)] lg:col-span-7">
            {PLATFORM_FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} data-reveal>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => {
                      const opening = !isOpen;
                      setOpenId(opening ? item.id : null);
                      if (opening && !effectsDisabled) {
                        const box = iconRefs.current[item.id];
                        if (box) {
                          const r = box.getBoundingClientRect();
                          emitBurst({
                            x: r.left + r.width * 0.5,
                            y: r.top + r.height * 0.5,
                            count: 6,
                            spreadSpeed: 54,
                            dirX: 0,
                            dirY: -1,
                            lifeMs: 500,
                            sizePx: 2.5,
                            color: 'nearBlack',
                            opacity: 0.72,
                            gravityY: -22,
                          });
                        }
                      }
                    }}
                    className="grid min-h-16 w-full grid-cols-[2.5rem_1fr_2rem] items-center gap-x-[var(--space-16)] py-[var(--space-24)] text-left transition-colors duration-[var(--dur-micro)] hover:text-[var(--text-on-light)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-light)]"
                  >
                    <span className="type-mono text-[var(--text-on-light-muted)]">{item.index}</span>
                    <span className="type-h3 text-[var(--text-on-light)]">
                      {item.question}
                    </span>
                    <span
                      ref={(el) => {
                        iconRefs.current[item.id] = el;
                      }}
                      aria-hidden="true"
                      className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-btn)] border border-[var(--line-light-strong)] text-[var(--text-on-light)]"
                    >
                      {isOpen ? (
                        <Minus className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </span>
                  </button>

                  <div
                    id={`${item.id}-panel`}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows,opacity] duration-[var(--dur-micro)] ease-[var(--ease-out)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-[2.5rem_1fr_2rem] gap-x-[var(--space-16)] pb-[var(--space-24)]">
                        <p className="type-body col-start-2 text-[var(--text-on-light-muted)]">
                          {item.answer}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
