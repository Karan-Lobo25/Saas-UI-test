import React, { Suspense, lazy, useEffect, useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import {
  InquiryFormInput,
  InquiryValidationErrors,
  SOFTWARE_PRODUCTS,
  validateInquiryForm,
} from '../data/catalog';
import { InquirySubmissionResponse, submitInquiryToApi } from '../utils/api';
import { GlassInput, GlassTextarea } from './ds/GlassInput';
import { LiquidGlass } from './ds/LiquidGlass';
import { MagneticButton } from './ds/MagneticButton';
import { ToastBanner } from './ds/ToastBanner';

const NetworkGlobe3D = lazy(() =>
  import('./three/NetworkGlobe3D').then((mod) => ({ default: mod.NetworkGlobe3D })),
);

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
    <section
      id="contact"
      className="relative scroll-mt-24 overflow-hidden border-t border-[var(--line)] bg-[var(--void)] py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-6">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left: Technical Briefing Narrative + Dotted Particle Network Globe */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div>
              <p className="font-mono text-xs tracking-[0.12em] text-[var(--pulse)]">
                04 · Briefing &amp; Deployment
              </p>
              <h2 className="text-balance mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-hi)] sm:text-4xl">
                Connect your{' '}
                <span className="font-editorial text-signal-spectrum font-normal">
                  network
                </span>{' '}
                to DRPulse 360.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--text-lo)] sm:text-base">
                Provision dedicated multi-tenant subtitling clusters, deploy EBox edge appliances
                across regional affiliates, or evaluate d-Kagaz fleets.
              </p>
            </div>

            <div className="min-h-[300px] flex-1">
              <Suspense
                fallback={
                  <div className="min-h-[300px] h-full w-full rounded-2xl border border-[var(--line)] bg-[var(--abyss)]/60" />
                }
              >
                <NetworkGlobe3D />
              </Suspense>
            </div>

            <div className="grid grid-cols-1 gap-3 border-t border-[var(--line)] pt-5 text-xs sm:grid-cols-2">
              <div>
                <div className="font-mono text-[var(--text-lo)]">
                  Evaluation Portals
                </div>
                <div className="mt-1 font-mono text-[var(--pulse)]">
                  subtitledemo · subtitlestudio · metadata · srt
                </div>
              </div>
              <div>
                <div className="font-mono text-[var(--text-lo)]">
                  Hardware Division
                </div>
                <div className="mt-1 text-[var(--text-hi)]">
                  digital-roundabout.com/digital-media
                </div>
              </div>
            </div>
          </div>

          {/* Right: Floating Liquid Glass Briefing Form */}
          <div className="lg:col-span-7">
            <LiquidGlass depth={2} spectrumBorder refract className="h-full rounded-2xl p-6 sm:p-8">
              {confirmation ? (
                <div className="flex h-full flex-col justify-center py-8">
                  <CheckCircle2 className="h-10 w-10 text-[var(--pulse)]" aria-hidden="true" />
                  <div className="mt-4 font-mono text-xs tracking-wider text-[var(--pulse)]">
                    Reference ID: {confirmation.referenceId}
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-bold text-[var(--text-hi)]">
                    Briefing request logged
                  </h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed text-[var(--text-lo)]">
                    Thank you, <span className="text-[var(--text-hi)]">{form.fullName}</span>. Your
                    inquiry for{' '}
                    <span className="font-medium text-[var(--text-hi)]">
                      {confirmation.productInterest}
                    </span>{' '}
                    from{' '}
                    <span className="font-medium text-[var(--text-hi)]">
                      {confirmation.organization}
                    </span>{' '}
                    has been saved by our portal backend for {form.workEmail}.
                  </p>
                  <div className="mt-6">
                    <MagneticButton
                      variant="secondary"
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
                    >
                      Submit Another Request
                    </MagneticButton>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {serverError && (
                    <ToastBanner
                      tone="error"
                      title="Submission Error"
                      description={serverError}
                      onDismiss={() => setServerError(null)}
                    />
                  )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <GlassInput
                      id="inquiry-name"
                      label="Full Name"
                      type="text"
                      value={form.fullName}
                      error={errors.fullName}
                      placeholder="Priya Nair"
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, fullName: e.target.value }));
                        if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
                      }}
                    />

                    <GlassInput
                      id="inquiry-email"
                      label="Work Email"
                      type="email"
                      value={form.workEmail}
                      error={errors.workEmail}
                      placeholder="priya@network.tv"
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, workEmail: e.target.value }));
                        if (errors.workEmail) setErrors((prev) => ({ ...prev, workEmail: undefined }));
                      }}
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <GlassInput
                      id="inquiry-org"
                      label="Organization / Broadcaster"
                      type="text"
                      value={form.organization}
                      error={errors.organization}
                      placeholder="Horizon Media Network"
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, organization: e.target.value }));
                        if (errors.organization) {
                          setErrors((prev) => ({ ...prev, organization: undefined }));
                        }
                      }}
                    />

                    <div className="liquid-glass liquid-glass-1 relative rounded-xl border border-[var(--line-strong)]">
                      <label
                        htmlFor="inquiry-product"
                        className="pointer-events-none absolute left-3.5 top-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--text-lo)]"
                      >
                        Solution Interest
                      </label>
                      <select
                        id="inquiry-product"
                        value={form.productInterest}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, productInterest: e.target.value }))
                        }
                        className="w-full bg-transparent px-3.5 pb-2.5 pt-6 text-sm text-[var(--text-hi)] focus:outline-none [&>option]:bg-[#0A0F1F] [&>option]:text-[#EEF2FF]"
                      >
                        {PRODUCT_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <GlassTextarea
                    id="inquiry-notes"
                    label="Workflow Requirements (Optional)"
                    rows={4}
                    value={form.notes}
                    placeholder="Target channels, subtitle formats, regional affiliate stations, or d-Kagaz volume..."
                    onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
                  />

                  <div className="pt-1">
                    <MagneticButton
                      type="submit"
                      variant="ember"
                      size="lg"
                      loading={submitting}
                    >
                      <span>{submitting ? 'Submitting to Portal...' : 'Request Technical Demo'}</span>
                      <Send className="h-4 w-4" aria-hidden="true" />
                    </MagneticButton>
                  </div>
                </form>
              )}
            </LiquidGlass>
          </div>
        </div>
      </div>
    </section>
  );
}
