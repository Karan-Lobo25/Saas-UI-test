import React, { useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import {
  InquiryFormInput,
  InquiryValidationErrors,
  SOFTWARE_PRODUCTS,
  validateInquiryForm,
} from '../data/catalog';
import { InquirySubmissionResponse, submitInquiryToApi } from '../utils/api';

interface ContactSectionProps {
  preselectedProduct: string;
}

const PRODUCT_OPTIONS = [
  'DRPulse 360 Full Platform',
  ...SOFTWARE_PRODUCTS.map((p) => p.name),
  'd-Kagaz E-Note Hardware',
];

export function ContactSection({ preselectedProduct }: ContactSectionProps) {
  const [form, setForm] = useState<InquiryFormInput>({
    fullName: '',
    workEmail: '',
    organization: '',
    productInterest: preselectedProduct || 'DRPulse 360 Full Platform',
    notes: '',
  });
  const [errors, setErrors] = useState<InquiryValidationErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<InquirySubmissionResponse | null>(null);

  useEffect(() => {
    if (preselectedProduct) {
      setForm((prev) => ({ ...prev, productInterest: preselectedProduct }));
      setConfirmation(null);
    }
  }, [preselectedProduct]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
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
        if (result.fields) {
          setErrors(result.fields);
        } else {
          setServerError(result.message);
        }
        setSubmitting(false);
        return;
      }
      setConfirmation(result.data);
    } catch {
      setServerError('Unable to reach the DRPulse 360 server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="border-t border-white/10 bg-[#07090D] py-20 lg:py-24">
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#60A5FA]">04. Deployment &amp; Demo Inquiry</p>
            <h2 className="text-balance mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Schedule a technical briefing with Digital Roundabout.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-slate-400 sm:text-base">
              Whether provisioning a dedicated multi-tenant subtitling cluster, deploying EBox
              units across regional affiliates, or evaluating d-Kagaz E-Note fleets, our engineering
              team configures a tailored live environment.
            </p>

            <div className="mt-8 space-y-4 border-t border-white/10 pt-6 text-sm">
              <div>
                <div className="text-xs font-medium text-slate-400">Live Evaluation Portals</div>
                <div className="mt-1 font-mono text-xs text-slate-300">
                  subtitledemo · subtitlestudio · metadata · srt (.drmonitoring.com)
                </div>
              </div>
              <div>
                <div className="text-xs font-medium text-slate-400">Hardware &amp; Media Division</div>
                <div className="mt-1 text-slate-300">
                  digital-roundabout.com/digital-media · Amazon Singapore
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-white/10 bg-[#0E121A] p-6 sm:p-8">
              {confirmation ? (
                <div className="py-8">
                  <CheckCircle2 className="h-10 w-10 text-[#3B82F6]" aria-hidden="true" />
                  <div className="mt-4 font-mono text-xs text-[#93C5FD]">
                    Reference ID: {confirmation.referenceId}
                  </div>
                  <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                    Briefing request logged
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-slate-300">
                    Thank you, {form.fullName}. Your inquiry for{' '}
                    <span className="font-medium text-white">{confirmation.productInterest}</span>{' '}
                    from <span className="font-medium text-white">{confirmation.organization}</span>{' '}
                    has been saved by our Node.js portal backend for {form.workEmail}.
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
                    className="mt-6 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white hover:bg-white/5"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {serverError && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-300"
                    >
                      {serverError}
                    </p>
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-name"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Full Name
                      </label>
                      <input
                        id="inquiry-name"
                        type="text"
                        value={form.fullName}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, fullName: e.target.value }));
                          if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }}
                        placeholder="Priya Nair"
                        className="mt-2 w-full rounded-lg border border-white/15 bg-[#090C11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.fullName && (
                        <p role="alert" className="mt-1.5 text-xs text-rose-400">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-email"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Work Email
                      </label>
                      <input
                        id="inquiry-email"
                        type="email"
                        value={form.workEmail}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, workEmail: e.target.value }));
                          if (errors.workEmail) setErrors((prev) => ({ ...prev, workEmail: undefined }));
                        }}
                        placeholder="priya@network.tv"
                        className="mt-2 w-full rounded-lg border border-white/15 bg-[#090C11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.workEmail && (
                        <p role="alert" className="mt-1.5 text-xs text-rose-400">
                          {errors.workEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="inquiry-org"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Organization / Broadcaster
                      </label>
                      <input
                        id="inquiry-org"
                        type="text"
                        value={form.organization}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, organization: e.target.value }));
                          if (errors.organization) {
                            setErrors((prev) => ({ ...prev, organization: undefined }));
                          }
                        }}
                        placeholder="Horizon Media Network"
                        className="mt-2 w-full rounded-lg border border-white/15 bg-[#090C11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                      />
                      {errors.organization && (
                        <p role="alert" className="mt-1.5 text-xs text-rose-400">
                          {errors.organization}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="inquiry-product"
                        className="block text-xs font-medium text-slate-300"
                      >
                        Solution Interest
                      </label>
                      <select
                        id="inquiry-product"
                        value={form.productInterest}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, productInterest: e.target.value }))
                        }
                        className="mt-2 w-full rounded-lg border border-white/15 bg-[#090C11] px-3.5 py-2.5 text-sm text-white focus:border-[#3B82F6] focus:outline-none"
                      >
                        {PRODUCT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-notes"
                      className="block text-xs font-medium text-slate-300"
                    >
                      Workflow Requirements (Optional)
                    </label>
                    <textarea
                      id="inquiry-notes"
                      rows={3}
                      value={form.notes}
                      onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Target channels, subtitle formats, regional affiliate stations, or hardware volume..."
                      className="mt-2 w-full rounded-lg border border-white/15 bg-[#090C11] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#3B82F6] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B82F6] disabled:opacity-60"
                  >
                    <span>{submitting ? 'Submitting to Portal...' : 'Request Technical Demo'}</span>
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
