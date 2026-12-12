import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PLATFORM_FAQS } from '../../data/catalog';
import { useRevealOnce } from '../../utils/motion';

gsap.registerPlugin(ScrollTrigger);

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(PLATFORM_FAQS[0].id);
  const sectionRef = useRef<HTMLElement | null>(null);

  useRevealOnce(sectionRef);

  useEffect(() => {
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 320);
    return () => window.clearTimeout(timer);
  }, [openId]);

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative isolate z-[1] border-t border-[#141414]/14 bg-[#EFECE6] section-rhythm text-[#141414]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column */}
          <div data-reveal className="lg:sticky lg:top-20 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/76">
              008 / TECHNICAL FAQ
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Before you buy.
              <br />
              Before you start.
            </h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-[#141414]/78">
              Specifications covering SCTE-35 independence, subtitle formats, tenant isolation, and
              d-Kagaz hardware endurance.
            </p>
          </div>

          {/* Right Column: Aligned 3-Track Grid Accordion Rows with Smooth Height Transition */}
          <div className="divide-y divide-[#141414]/16 border-y border-[#141414]/16 lg:col-span-7">
            {PLATFORM_FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id} data-reveal>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="grid min-h-16 w-full grid-cols-[2.5rem_1fr_2rem] items-center gap-x-4 py-5 text-left transition-colors duration-150 hover:text-[#141414] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0A7B5E]"
                  >
                    <span className="font-mono text-xs text-[#141414]/74">{item.index}</span>
                    <span className="text-lg font-medium tracking-[-0.015em] text-[#141414] sm:text-xl">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#141414]/24 text-[#141414]"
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
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="grid grid-cols-[2.5rem_1fr_2rem] gap-x-4 pb-6">
                        <p className="col-start-2 max-w-[65ch] text-[15px] leading-relaxed text-[#141414]/78">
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
