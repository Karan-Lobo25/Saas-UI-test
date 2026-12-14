import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  InquiryFormInput,
  InquiryValidationErrors,
  SOFTWARE_PRODUCTS,
  validateInquiryForm,
} from '../../data/catalog';
import { generateSvgPathFormation } from '../../particles/formations';
import { useParticleDirector } from '../../particles/ParticleDirector';
import { PARTICLE_TOKENS, hash01, smootherstep } from '../../particles/tokens';
import { InquirySubmissionResponse, submitInquiryToApi } from '../../utils/api';
import { useRevealOnce } from '../../utils/motion';
import { ParticleHeadline } from '../particles/ParticleHeadline';
import { AsciiField } from './AsciiField';

interface ContactFormProps {
  preselectedProduct?: string;
}

export function ContactForm({
  preselectedProduct = 'DRPulse 360 Full Platform',
}: ContactFormProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [form, setForm] = useState<InquiryFormInput>({
    fullName: '',
    workEmail: '',
    organization: '',
    productInterest: preselectedProduct,
    notes: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { effectsDisabled } = useParticleDirector();
  const [confirmation, setConfirmation] = useState<InquirySubmissionResponse | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const checkCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useRevealOnce(sectionRef);

  useEffect(() => {
    setForm((prev) => ({ ...prev, productInterest: preselectedProduct }));
  }, [preselectedProduct]);

  useEffect(() => {
    if (!celebrating || effectsDisabled) return;
    const canvas = checkCanvasRef.current;
    if (!canvas) {
      setCelebrating(false);
      return;
    }

    const w = 180;
    const h = 56;
    const dpr = Math.min(window.devicePixelRatio || 1, PARTICLE_TOKENS.budget.maxDpr);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);

    const ptCount = 150;
    const positions = generateSvgPathFormation(
      ['M 18 30 L 27 39 L 44 19'],
      56,
      52,
      w,
      h,
      ptCount,
    );
    const ctx = canvas.getContext('2d');
    if (!ctx || positions.length === 0) {
      setCelebrating(false);
      return;
    }

    const starts = new Float32Array(ptCount * 2);
    for (let i = 0; i < ptCount; i++) {
      starts[i * 2] = 12 + hash01(i, 4.1) * (w - 24);
      starts[i * 2 + 1] = 10 + hash01(i, 6.7) * (h - 20);
    }

    const start = performance.now();
    const duration = 640;
    let rafId = 0;
    let disposed = false;

    const tick = (now: number) => {
      if (disposed) return;
      const p = Math.min(1, (now - start) / duration);
      const t = smootherstep(p);
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < ptCount; i++) {
        const px = starts[i * 2] + (positions[i * 3] - starts[i * 2]) * t;
        const py = starts[i * 2 + 1] + (positions[i * 3 + 1] - starts[i * 2 + 1]) * t;
        ctx.fillStyle = i % 3 === 0 ? PARTICLE_TOKENS.colors.offWhite : PARTICLE_TOKENS.colors.teal;
        ctx.globalAlpha = 0.9;
        const sz = PARTICLE_TOKENS.sizesPx.md;
        ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
      }
      ctx.restore();

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setCelebrating(false);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [celebrating, effectsDisabled]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    const validation = validateInquiryForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const result = await submitInquiryToApi(form);
      if (!result.ok) {
        if (result.fields) setErrors(result.fields);
        setServerError(result.message);
      } else {
        if (!effectsDisabled) setCelebrating(true);
        setConfirmation(result.data);
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to submit request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="section-shell section-dark section-rhythm z-[var(--z-base)] border-t border-[var(--line-dark)]"
    >
      <AsciiField />

      <div className="container-grid relative z-[var(--z-sticky)]">
        <div className="grid grid-cols-1 items-start gap-[var(--space-48)] lg:grid-cols-12 lg:gap-[var(--space-64)]">
          {/* Left Narrative & Direct Division Links */}
          <div className="lg:col-span-5" data-reveal>
            <p className="type-mono text-[var(--text-on-dark-muted)]">
              <span className="text-[var(--accent)]">009</span> / BRIEFING &amp; CONTACT
            </p>
            <ParticleHeadline
              text="Connect your network."
              color="#F2EFE9"
              className="type-h2 mt-[var(--space-16)] text-[var(--text-on-dark)]"
            />
            <p className="type-body mt-[var(--space-24)] text-[var(--text-on-dark-muted)]">
              Provision dedicated multi-tenant clusters, deploy EBox edge units, or request
              d-Kagaz tablet quotes.
            </p>

            <dl className="type-mono mt-[var(--space-32)] divide-y divide-[var(--line-dark)] border-y border-[var(--line-dark)]">
              <div className="py-[var(--space-16)]">
                <dt className="text-[var(--text-on-dark-muted)]">
                  EVALUATION PORTALS
                </dt>
                <dd className="type-small mt-[var(--space-8)] font-mono normal-case text-[var(--text-on-dark)]">
                  subtitledemo · subtitlestudio · metadata · srt
                </dd>
              </div>
              <div className="py-[var(--space-16)]">
                <dt className="text-[var(--text-on-dark-muted)]">
                  HARDWARE DIVISION
                </dt>
                <dd className="mt-[var(--space-8)]">
                  <a
                    href="https://digital-roundabout.com/digital-media"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-editorial type-small font-mono normal-case text-[var(--text-on-dark)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent)]"
                  >
                    digital-roundabout.com/digital-media →
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Underline-Only Form with 48px Height, AA Placeholder & 2px Focus Ring */}
          <div className="lg:col-span-7" data-reveal>
            {confirmation ? (
              <div className="animate-crossfade card-surface-dark border-[var(--accent)] p-[var(--space-32)] sm:p-[var(--space-48)]">
                {celebrating && !effectsDisabled ? (
                  <div className="flex items-center gap-[var(--space-12)] py-[var(--space-8)]">
                    <canvas
                      ref={checkCanvasRef}
                      aria-hidden="true"
                      className="h-14 w-44"
                    />
                    <span className="type-mono text-[var(--accent)]">
                      VERIFYING...
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="type-mono flex items-center gap-[var(--space-12)] text-[var(--accent)]">
                      <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      <span>REQUEST SENT · {confirmation.referenceId}</span>
                    </div>
                    <h3 className="type-h3 mt-[var(--space-16)] text-[var(--text-on-dark)]">
                      Request sent. Briefing logged.
                    </h3>
                    <p className="type-body mt-[var(--space-8)] text-[var(--text-on-dark-muted)]">
                      Thank you, {form.fullName}. Your inquiry for {confirmation.productInterest} from{' '}
                      {confirmation.organization} has been saved for {form.workEmail}.
                    </p>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setConfirmation(null);
                    setForm({
                      fullName: '',
                      workEmail: '',
                      organization: '',
                      productInterest: 'DRPulse 360 Full Platform',
                      notes: '',
                    });
                  }}
                  className="btn-secondary-dark mt-[var(--space-24)]"
                >
                  SUBMIT ANOTHER REQUEST
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-[var(--space-32)]">
                <div className="grid grid-cols-1 gap-[var(--space-32)] sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="type-mono block text-[var(--text-on-dark)]"
                    >
                      01 / FULL NAME
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={form.fullName}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, fullName: e.target.value }));
                        setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                      placeholder="Priya Nair"
                      aria-invalid={Boolean(errors.fullName)}
                      className="mt-[var(--space-8)] h-12 w-full border-b-2 border-[var(--line-dark-strong)] bg-transparent text-[length:var(--text-body)] text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    />
                    {errors.fullName && (
                      <p role="alert" className="type-mono mt-[var(--space-8)] text-[var(--accent)]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="type-mono block text-[var(--text-on-dark)]"
                    >
                      02 / WORK EMAIL
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={form.workEmail}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, workEmail: e.target.value }));
                        setErrors((prev) => ({ ...prev, workEmail: undefined }));
                      }}
                      placeholder="priya@network.tv"
                      aria-invalid={Boolean(errors.workEmail)}
                      className="mt-[var(--space-8)] h-12 w-full border-b-2 border-[var(--line-dark-strong)] bg-transparent text-[length:var(--text-body)] text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    />
                    {errors.workEmail && (
                      <p role="alert" className="type-mono mt-[var(--space-8)] text-[var(--accent)]">
                        {errors.workEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-[var(--space-32)] sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="type-mono block text-[var(--text-on-dark)]"
                    >
                      03 / ORGANISATION OR BROADCASTER
                    </label>
                    <input
                      id="contact-org"
                      type="text"
                      value={form.organization}
                      onChange={(e) => {
                        setForm((p) => ({ ...p, organization: e.target.value }));
                        setErrors((prev) => ({ ...prev, organization: undefined }));
                      }}
                      placeholder="Horizon Media Network"
                      aria-invalid={Boolean(errors.organization)}
                      className="mt-[var(--space-8)] h-12 w-full border-b-2 border-[var(--line-dark-strong)] bg-transparent text-[length:var(--text-body)] text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    />
                    {errors.organization && (
                      <p role="alert" className="type-mono mt-[var(--space-8)] text-[var(--accent)]">
                        {errors.organization}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-interest"
                      className="type-mono block text-[var(--text-on-dark)]"
                    >
                      04 / SOLUTION INTEREST
                    </label>
                    <select
                      id="contact-interest"
                      value={form.productInterest}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, productInterest: e.target.value }))
                      }
                      className="mt-[var(--space-8)] h-12 w-full border-b-2 border-[var(--line-dark-strong)] bg-[var(--ink)] text-[length:var(--text-body)] text-[var(--text-on-dark)] focus:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                    >
                      <option value="DRPulse 360 Full Platform">DRPulse 360 Full Platform</option>
                      {SOFTWARE_PRODUCTS.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                      <option value="d-Kagaz E-Note Hardware">d-Kagaz E-Note Hardware</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-notes"
                    className="type-mono block text-[var(--text-on-dark)]"
                  >
                    05 / WORKFLOW REQUIREMENTS (OPTIONAL)
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Target channels, subtitle formats, affiliate stations, or d-Kagaz volume..."
                    className="mt-[var(--space-8)] w-full resize-none border-b-2 border-[var(--line-dark-strong)] bg-transparent py-[var(--space-12)] text-[length:var(--text-body)] text-[var(--text-on-dark)] placeholder:text-[var(--text-on-dark-muted)] focus:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
                  />
                </div>

                {serverError && (
                  <p role="alert" className="type-mono text-[var(--accent)]">
                    {serverError}
                  </p>
                )}

                <div className="pt-[var(--space-8)]">
                  <button
                    type="submit"
                    data-particle-btn
                    disabled={submitting}
                    className="btn-primary-dark disabled:opacity-50"
                  >
                    <span>{submitting ? 'TRANSMITTING BRIEFING...' : 'TRANSMIT BRIEFING'}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
