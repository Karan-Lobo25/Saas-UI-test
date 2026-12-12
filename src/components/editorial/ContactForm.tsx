import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import {
  InquiryFormInput,
  InquiryValidationErrors,
  SOFTWARE_PRODUCTS,
  validateInquiryForm,
} from '../../data/catalog';
import { InquirySubmissionResponse, submitInquiryToApi } from '../../utils/api';
import { useRevealOnce } from '../../utils/motion';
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
  const [confirmation, setConfirmation] = useState<InquirySubmissionResponse | null>(null);

  useRevealOnce(sectionRef);

  useEffect(() => {
    setForm((prev) => ({ ...prev, productInterest: preselectedProduct }));
  }, [preselectedProduct]);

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
      className="relative overflow-hidden border-t border-[#EFECE6]/12 bg-[#141414] py-16 text-[#EFECE6] lg:py-24"
    >
      <AsciiField />

      <div className="relative z-10 mx-auto max-w-[1440px] px-5 sm:px-8">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Narrative & Direct Division Links */}
          <div className="lg:col-span-5" data-reveal>
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#2EF2C0]">
              009 / BRIEFING &amp; DEPLOYMENT
            </p>
            <h2
              className="mt-4 font-medium tracking-[-0.03em] text-[#EFECE6]"
              style={{ fontSize: 'var(--text-h2)', lineHeight: 1.04 }}
            >
              Connect your network.
            </h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-[#EFECE6]/72">
              Provision dedicated multi-tenant clusters, deploy EBox edge units, or request
              d-Kagaz tablet quotes.
            </p>

            <dl className="mt-8 divide-y divide-[#EFECE6]/12 border-y border-[#EFECE6]/12 font-mono text-xs">
              <div className="py-4">
                <dt className="text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  EVALUATION PORTALS
                </dt>
                <dd className="mt-1.5 text-[#EFECE6]">
                  subtitledemo · subtitlestudio · metadata · srt
                </dd>
              </div>
              <div className="py-4">
                <dt className="text-[10px] uppercase tracking-[0.06em] text-[#EFECE6]/55">
                  HARDWARE DIVISION
                </dt>
                <dd className="mt-1.5">
                  <a
                    href="https://digital-roundabout.com/digital-media"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-editorial text-[#EFECE6] hover:text-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2EF2C0]"
                  >
                    digital-roundabout.com/digital-media →
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Right Underline-Only Form */}
          <div className="lg:col-span-7" data-reveal>
            {confirmation ? (
              <div className="animate-crossfade rounded-[2px] border border-[#2EF2C0]/50 bg-[#1A1A1A] p-8 sm:p-10">
                <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.06em] text-[#2EF2C0]">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  <span>REFERENCE ID: {confirmation.referenceId}</span>
                </div>
                <h3 className="mt-4 text-2xl font-medium text-[#EFECE6]">
                  Briefing request logged.
                </h3>
                <p className="mt-2 max-w-[52ch] text-sm leading-relaxed text-[#EFECE6]/72">
                  Thank you, {form.fullName}. Your inquiry for {confirmation.productInterest} from{' '}
                  {confirmation.organization} has been saved for {form.workEmail}.
                </p>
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
                  className="btn-interactive mt-7 inline-flex h-10 items-center rounded-[4px] border border-[#EFECE6]/25 px-4 font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6] hover:border-[#2EF2C0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
                >
                  SUBMIT ANOTHER REQUEST
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-8">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/68"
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
                      className="mt-2.5 w-full border-b border-[#EFECE6]/24 bg-transparent py-2.5 text-base text-[#EFECE6] placeholder:text-[#EFECE6]/38 focus:border-[#2EF2C0] focus:outline-none"
                    />
                    {errors.fullName && (
                      <p role="alert" className="mt-2 font-mono text-[11px] text-[#2EF2C0]">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/68"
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
                      className="mt-2.5 w-full border-b border-[#EFECE6]/24 bg-transparent py-2.5 text-base text-[#EFECE6] placeholder:text-[#EFECE6]/38 focus:border-[#2EF2C0] focus:outline-none"
                    />
                    {errors.workEmail && (
                      <p role="alert" className="mt-2 font-mono text-[11px] text-[#2EF2C0]">
                        {errors.workEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-org"
                      className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/68"
                    >
                      03 / ORGANIZATION OR BROADCASTER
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
                      className="mt-2.5 w-full border-b border-[#EFECE6]/24 bg-transparent py-2.5 text-base text-[#EFECE6] placeholder:text-[#EFECE6]/38 focus:border-[#2EF2C0] focus:outline-none"
                    />
                    {errors.organization && (
                      <p role="alert" className="mt-2 font-mono text-[11px] text-[#2EF2C0]">
                        {errors.organization}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-interest"
                      className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/68"
                    >
                      04 / SOLUTION INTEREST
                    </label>
                    <select
                      id="contact-interest"
                      value={form.productInterest}
                      onChange={(e) =>
                        setForm((p) => ({ ...p, productInterest: e.target.value }))
                      }
                      className="mt-2.5 w-full border-b border-[#EFECE6]/24 bg-[#141414] py-2.5 text-base text-[#EFECE6] focus:border-[#2EF2C0] focus:outline-none"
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
                    className="block font-mono text-[11px] uppercase tracking-[0.06em] text-[#EFECE6]/68"
                  >
                    05 / WORKFLOW REQUIREMENTS (OPTIONAL)
                  </label>
                  <textarea
                    id="contact-notes"
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                    placeholder="Target channels, subtitle formats, affiliate stations, or d-Kagaz volume..."
                    className="mt-2.5 w-full resize-none border-b border-[#EFECE6]/24 bg-transparent py-2.5 text-base text-[#EFECE6] placeholder:text-[#EFECE6]/38 focus:border-[#2EF2C0] focus:outline-none"
                  />
                </div>

                {serverError && (
                  <p role="alert" className="font-mono text-xs text-[#2EF2C0]">
                    {serverError}
                  </p>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    data-cursor="CLICK"
                    className="btn-interactive inline-flex h-11 items-center gap-2 rounded-[4px] bg-[#EFECE6] px-6 font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[#141414] disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2EF2C0]"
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
