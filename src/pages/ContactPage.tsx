import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { usePortal } from '../context/PortalContext';
import { pickText } from '../i18n/translations';
import type { ContactEnquiryDesk } from '../types/portal';

export const ContactPage: React.FC = () => {
  const { portalData, lang, t } = usePortal();
  const [desk, setDesk] = useState<ContactEnquiryDesk['key']>('general');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [referenceId, setReferenceId] = useState<string | null>(null);

  if (!portalData) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          desk,
          fullName,
          email,
          organization,
          subject,
          message,
        }),
      });
      const raw = await res.text();
      let data: { referenceId?: string; error?: string } = {};
      try {
        data = JSON.parse(raw) as { referenceId?: string; error?: string };
      } catch {
        setFormError(`Enquiry endpoint returned HTTP ${res.status}. Please try again shortly.`);
        return;
      }
      if (!res.ok) {
        setFormError(data.error || 'Submission failed.');
      } else {
        setReferenceId(data.referenceId || 'OST-RECORDED');
        setFullName('');
        setEmail('');
        setOrganization('');
        setSubject('');
        setMessage('');
      }
    } catch {
      setFormError('Unable to reach server while submitting your enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <PageBanner
        kicker={t.contact.pageKicker}
        title={t.contact.pageTitle}
        subtitle={t.contact.pageIntro}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Enquiry Desks */}
            <div className="lg:col-span-5 space-y-6">
              <h2 className="font-display text-2xl font-bold text-[#141A16]">
                {t.contact.desksHeading}
              </h2>

              <div className="border border-[#D9DDD8] bg-[#F6F7F5] p-5 text-sm text-[#2B332D] flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#0D4A2E] mt-0.5 shrink-0" />
                <span>{pickText(portalData.siteContent.contactAddressPlaceholder, lang)}</span>
              </div>

              <div className="space-y-4">
                {portalData.contactDesks.map((item) => (
                  <div
                    key={item.id}
                    className="border border-[#D9DDD8] bg-[#FAFBF9] p-5 space-y-2.5"
                  >
                    <h3 className="font-display text-lg font-bold text-[#141A16]">
                      {pickText(item.title, lang)}
                    </h3>
                    <p className="text-xs text-[#4A534C] leading-relaxed">
                      {pickText(item.description, lang)}
                    </p>
                    <div className="pt-2 border-t border-[#E5E8E4] space-y-1.5 text-xs text-[#2B332D]">
                      <div className="flex items-center gap-2">
                        <Mail className="w-3.5 h-3.5 text-[#0D4A2E]" />
                        <span className="font-mono-tabular">{item.emailPlaceholder}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="w-3.5 h-3.5 text-[#0D4A2E]" />
                        <span className="font-mono-tabular">{item.phonePlaceholder}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-[#0D4A2E]" />
                        <span>{pickText(item.hoursPlaceholder, lang)}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Official Contact Form */}
            <div className="lg:col-span-7">
              <div className="border border-[#D9DDD8] bg-[#FAFBF9] p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold text-[#141A16] pb-4 border-b border-[#D9DDD8]">
                  {t.contact.formHeading}
                </h2>

                {referenceId ? (
                  <div className="py-10 space-y-4">
                    <div className="flex items-center gap-3 text-[#0D4A2E]">
                      <CheckCircle2 className="w-6 h-6" />
                      <h3 className="font-display text-xl font-bold">
                        {t.contact.successTitle}
                      </h3>
                    </div>
                    <p className="text-sm text-[#2B332D]">{t.contact.successBody}</p>
                    <p className="font-mono-tabular text-lg font-bold text-[#141A16] bg-white border border-[#D9DDD8] px-4 py-3 inline-block">
                      {referenceId}
                    </p>
                    <div>
                      <button
                        type="button"
                        onClick={() => setReferenceId(null)}
                        className="mt-2 px-5 py-2.5 bg-[#0D4A2E] text-white text-sm font-semibold hover:bg-[#093621] cursor-pointer"
                      >
                        {t.contact.submitAnother}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    {formError && (
                      <div
                        role="alert"
                        className="p-3.5 bg-[#FEF2F2] border border-[#991B1B] text-[#991B1B] text-sm font-medium"
                      >
                        {formError}
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                        {t.contact.deskSelect}
                      </label>
                      <select
                        value={desk}
                        onChange={(e) =>
                          setDesk(e.target.value as ContactEnquiryDesk['key'])
                        }
                        className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                      >
                        {portalData.contactDesks.map((d) => (
                          <option key={d.id} value={d.key}>
                            {pickText(d.title, lang)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                          {t.contact.fullName} *
                        </label>
                        <input
                          type="text"
                          required
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                          {t.contact.email} *
                        </label>
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                        {t.contact.organization}
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                        {t.contact.subject} *
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-[#2B332D] mb-1.5">
                        {t.contact.message} *
                      </label>
                      <textarea
                        rows={5}
                        required
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-6 py-3 bg-[#0D4A2E] hover:bg-[#093621] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      {submitting ? t.contact.submitting : t.contact.submit}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
