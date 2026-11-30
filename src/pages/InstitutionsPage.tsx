import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Download, Mail, MapPin } from 'lucide-react';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { DepartmentIcon, PageBanner } from '../components/PageBanner';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { PortalDocument } from '../types/portal';

export const InstitutionsPage: React.FC<{ slug?: string }> = ({ slug }) => {
  const { portalData, lang, t, navigate, isRtl } = usePortal();
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);

  if (!portalData) return null;

  if (slug) {
    const inst = portalData.institutions.find((i) => i.slug === slug);
    if (!inst) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-base text-[#4A534C]">Institution not found.</p>
          <button
            type="button"
            onClick={() => navigate('/institutions')}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            {t.institutions.backToDirectory}
          </button>
        </div>
      );
    }

    const responsibilities =
      inst.responsibilities[lang] || inst.responsibilities.en;
    const relatedDocs = portalData.documents.filter((d) =>
      pickText(d.issuingDepartment, 'en')
        .toLowerCase()
        .includes(inst.name.en.toLowerCase().slice(0, 14))
    );

    return (
      <div>
        <PageBanner
          kicker={t.institutions.pageKicker}
          title={pickText(inst.name, lang)}
          subtitle={pickText(inst.shortDescription, lang)}
        />

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <button
            type="button"
            onClick={() => navigate('/institutions')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] mb-8 cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            <span>{t.institutions.backToDirectory}</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8 space-y-8">
              <div className="bg-white border border-[#D9DDD8] p-6 sm:p-8">
                <div className="flex items-center gap-4 pb-5 border-b border-[#E5E8E4]">
                  <div className="w-12 h-12 bg-[#F6F7F5] border border-[#D9DDD8] flex items-center justify-center">
                    <DepartmentIcon iconKey={inst.iconKey} className="w-6 h-6 text-[#0D4A2E]" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-[#141A16]">
                    {pickText(inst.name, lang)}
                  </h2>
                </div>
                <p className="text-base text-[#2B332D] leading-7 mt-5">
                  {pickText(inst.fullDescription, lang)}
                </p>

                <h3 className="font-display text-xl font-bold text-[#141A16] mt-8 mb-4">
                  {t.institutions.mandateHeading}
                </h3>
                <ul className="space-y-3">
                  {responsibilities.map((resp, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#2B332D]"
                    >
                      <span className="font-mono-tabular text-xs font-semibold text-[#0D4A2E] bg-[#F3F5F2] border border-[#D9DDD8] px-2 py-0.5 mt-0.5">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{resp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {relatedDocs.length > 0 && (
                <div className="bg-white border border-[#D9DDD8] p-6 sm:p-8">
                  <h3 className="font-display text-xl font-bold text-[#141A16] pb-4 border-b border-[#E5E8E4]">
                    {t.institutions.relatedDocs}
                  </h3>
                  <div className="divide-y divide-[#E5E8E4]">
                    {relatedDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="font-mono-tabular text-xs text-[#525B54]">
                            {doc.referenceNumber} · {formatOfficialDate(doc.date, lang)}
                          </p>
                          <p className="font-display text-base font-bold text-[#141A16] mt-0.5">
                            {pickText(doc.title, lang)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="px-3 py-1.5 text-xs font-semibold border border-[#CFD5CE] hover:bg-[#F5F6F4] cursor-pointer"
                          >
                            {t.home.previewDoc}
                          </button>
                          <a
                            href={`/api/documents/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
                            download
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621]"
                          >
                            <Download className="w-3.5 h-3.5" />
                            PDF
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#F6F7F5] border border-[#D9DDD8] p-6">
                <h3 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#D9DDD8]">
                  {t.institutions.officeDetails}
                </h3>
                <div className="mt-4 space-y-4 text-sm text-[#2B332D]">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-4 h-4 text-[#0D4A2E] mt-0.5 shrink-0" />
                    <span>{pickText(inst.officeLocationPlaceholder, lang)}</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-4 h-4 text-[#0D4A2E] mt-0.5 shrink-0" />
                    <span className="font-mono-tabular text-xs break-all">
                      {inst.contactEmailPlaceholder}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="w-full mt-6 px-4 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </div>
            </aside>
          </div>
        </div>

        <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        kicker={t.institutions.pageKicker}
        title={t.institutions.pageTitle}
        subtitle={t.institutions.pageIntro}
      />

      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {portalData.institutions.map((inst) => (
              <div
                key={inst.id}
                className="border border-[#D9DDD8] bg-[#FAFBF9] p-6 sm:p-8 flex flex-col justify-between hover:border-[#0D4A2E] transition-colors"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white border border-[#D9DDD8] flex items-center justify-center shrink-0">
                      <DepartmentIcon iconKey={inst.iconKey} className="w-6 h-6 text-[#0D4A2E]" />
                    </div>
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#141A16]">
                        {pickText(inst.name, lang)}
                      </h2>
                      <p className="text-xs text-[#525B54] mt-0.5">
                        {pickText(inst.officeLocationPlaceholder, lang)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base text-[#3D463F] leading-relaxed mt-4">
                    {pickText(inst.fullDescription, lang)}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#E5E8E4] flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => navigate(`/institutions/${inst.slug}`)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer"
                  >
                    <span>{t.institutions.viewDepartment}</span>
                    <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
