import React, { useMemo, useState } from 'react';
import { Download, Eye, Scale, Search } from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { PageBanner } from '../components/PageBanner';
import { PortalImage } from '../components/PortalImage';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { DocumentCategory, PortalDocument } from '../types/portal';

export const LegislationPage: React.FC = () => {
  const { portalData, lang, t } = usePortal();
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<'ALL' | DocumentCategory>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);

  const legislativeDocs = useMemo(() => {
    if (!portalData) return [];
    return portalData.documents.filter((d) => d.scope === 'legislation');
  }, [portalData]);

  const years = useMemo(() => {
    const set = new Set(legislativeDocs.map((d) => d.date.slice(0, 4)));
    return Array.from(set).sort().reverse();
  }, [legislativeDocs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return legislativeDocs.filter((doc) => {
      if (selectedType !== 'ALL' && doc.category !== selectedType) return false;
      if (selectedYear !== 'ALL' && !doc.date.startsWith(selectedYear)) return false;
      if (!q) return true;
      return (
        pickText(doc.title, lang).toLowerCase().includes(q) ||
        pickText(doc.description, lang).toLowerCase().includes(q) ||
        doc.referenceNumber.toLowerCase().includes(q)
      );
    });
  }, [legislativeDocs, search, selectedType, selectedYear, lang]);

  if (!portalData) return null;

  const legCategories: DocumentCategory[] = [
    'Official Regulation',
    'Government Decision',
    'Institutional Notice',
    'Regulatory Publication',
  ];

  const getLegalLabel = (doc: PortalDocument) => {
    if (doc.legalForce === 'official_designated') return t.legislation.legalDesignated;
    if (doc.legalForce === 'administrative_notice') return t.legislation.legalAdministrative;
    return t.legislation.legalPlaceholder;
  };

  return (
    <div>
      <PageBanner
        kicker={t.legislation.pageKicker}
        title={t.legislation.pageTitle}
        subtitle={t.legislation.pageIntro}
      />

      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Editorial Archive Header Strip */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-10 border border-[#D9DDD8] bg-[#FAFBF9] items-stretch">
            <div className="lg:col-span-4 min-h-[180px] overflow-hidden border-b lg:border-b-0 lg:border-r border-[#D9DDD8]">
              <PortalImage
                src={PORTAL_IMAGES.archiveLibrary}
                alt="Ostotch Legislative Archive"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-8 p-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D4A2E]">
                <Scale className="w-4 h-4 text-[#B48A3E]" />
                <span>{t.legislation.legalForceNote}</span>
              </div>
              <p className="text-sm text-[#3D463F] leading-relaxed mt-2">
                {t.legislation.pageIntro}
              </p>
            </div>
          </div>

          {/* Search & Date/Type Filters */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#D9DDD8]">
            <div className="relative w-full lg:max-w-md">
              <Search className="w-4 h-4 text-[#525B54] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.legislation.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 border border-[#CFD5CE] bg-[#FAFBF9] text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedType}
                onChange={(e) =>
                  setSelectedType(e.target.value as 'ALL' | DocumentCategory)
                }
                aria-label="Filter by document type"
                className="px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
              >
                <option value="ALL">{t.legislation.allTypes}</option>
                {legCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                aria-label="Filter by publication year"
                className="px-3.5 py-2.5 border border-[#CFD5CE] bg-white text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
              >
                <option value="ALL">{t.legislation.allYears}</option>
                {years.map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center border-b border-[#E5E8E4]">
              <p className="text-base text-[#4A534C]">{t.legislation.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedType('ALL');
                  setSelectedYear('ALL');
                }}
                className="mt-4 px-4 py-2 text-sm font-semibold border border-[#0D4A2E] text-[#0D4A2E] hover:bg-[#F3F5F2] cursor-pointer"
              >
                {t.common.clearFilters}
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#D9DDD8] border-b border-[#D9DDD8]">
              {filtered.map((doc) => (
                <div
                  key={doc.id}
                  className="py-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B54]">
                      <span className="font-mono-tabular font-semibold text-[#141A16]">
                        {doc.referenceNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{doc.category}</span>
                      <span aria-hidden="true">·</span>
                      <time className="tabular-nums">
                        {formatOfficialDate(doc.date, lang)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(doc.issuingDepartment, lang)}</span>
                    </div>

                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A16] mt-2">
                      {pickText(doc.title, lang)}
                    </h2>
                    <p className="text-sm text-[#3D463F] leading-relaxed mt-2">
                      {pickText(doc.description, lang)}
                    </p>
                    <p
                      className={`text-xs font-semibold mt-2.5 ${
                        doc.legalForce === 'official_designated'
                          ? 'text-[#0D4A2E]'
                          : 'text-[#991B1B]'
                      }`}
                    >
                      {getLegalLabel(doc)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border border-[#CFD5CE] text-[#141A16] hover:bg-[#F5F6F4] cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t.home.previewDoc}
                    </button>
                    <a
                      href={`/api/documents/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
                      download
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621] whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.home.downloadPdf}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
