import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { PLATFORM_FAQS } from '../../data/catalog';

export function Faq() {
  const [openId, setOpenId] = useState<string | null>(PLATFORM_FAQS[0].id);
  const reduceMotion = useReducedMotion();

  return (
    <section
      id="faq"
      className="border-t border-[#141414]/12 bg-[#EFECE6] py-24 text-[#141414] lg:py-44"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Column */}
          <div className="lg:sticky lg:top-28 lg:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#141414]/65">
              008 / TECHNICAL QUESTIONS
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#141414]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Before you buy.
              <br />
              Before you start.
            </h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-[#141414]/72">
              Direct engineering specifications covering SCTE-35 independence, subtitle file formats,
              client tenant isolation, and d-Kagaz hardware endurance.
            </p>
          </div>

          {/* Right Column: Numbered Accordion Rows */}
          <div className="divide-y divide-[#141414]/14 border-y border-[#141414]/14 lg:col-span-7">
            {PLATFORM_FAQS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                    className="flex min-h-16 w-full items-center justify-between gap-4 py-6 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-6">
                      <span className="font-mono text-xs text-[#141414]/55">{item.index}</span>
                      <span className="text-lg font-medium tracking-[-0.015em] text-[#141414] sm:text-xl">
                        {item.question}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] border border-[#141414]/20 font-mono text-sm text-[#141414]"
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        id={`${item.id}-panel`}
                        initial={reduceMotion ? false : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={reduceMotion ? undefined : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 pl-0 text-[15px] leading-relaxed text-[#141414]/72 sm:pl-12">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
