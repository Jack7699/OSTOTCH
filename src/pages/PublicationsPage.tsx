import React, { useMemo, useState } from 'react';
import { Download, Eye, FileText, Search } from 'lucide-react';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { PageBanner } from '../components/PageBanner';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { DocumentCategory, PortalDocument } from '../types/portal';

export const PublicationsPage: React.FC = () => {
  const { portalData, lang, t } = usePortal();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | DocumentCategory>('ALL');
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);

  const pubCategories: DocumentCategory[] = [
    'Annual Report',
    'Official Notice',
    'Government Document',
    'Institutional Report',
    'Public Information',
  ];

  const filtered = useMemo(() => {
    if (!portalData) return [];
    const q = search.trim().toLowerCase();
    return portalData.documents.filter((doc) => {
      if (selectedCategory !== 'ALL' && doc.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        pickText(doc.title, lang).toLowerCase().includes(q) ||
        pickText(doc.description, lang).toLowerCase().includes(q) ||
        doc.referenceNumber.toLowerCase().includes(q)
      );
    });
  }, [portalData, search, selectedCategory, lang]);

  if (!portalData) return null;

  return (
    <div>
      <PageBanner
        kicker={t.publications.pageKicker}
        title={t.publications.pageTitle}
        subtitle={t.publications.pageIntro}
      />

      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#D9DDD8]">
            <div className="relative w-full lg:max-w-md">
              <Search className="w-4 h-4 text-[#525B54] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.publications.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 border border-[#CFD5CE] bg-[#FAFBF9] text-sm text-[#141A16] focus:outline-none focus:border-[#0D4A2E]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5 bg-[#F3F5F2] p-1 border border-[#D9DDD8]">
              <button
                type="button"
                onClick={() => setSelectedCategory('ALL')}
                className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === 'ALL'
                    ? 'bg-[#0D4A2E] text-white'
                    : 'text-[#2B332D] hover:bg-white'
                }`}
              >
                {t.publications.allCategories}
              </button>
              {pubCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#0D4A2E] text-white'
                      : 'text-[#2B332D] hover:bg-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center border-b border-[#E5E8E4]">
              <p className="text-base text-[#4A534C]">{t.publications.emptyState}</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('ALL');
                }}
                className="mt-4 px-4 py-2 text-sm font-semibold border border-[#0D4A2E] text-[#0D4A2E] hover:bg-[#F3F5F2] cursor-pointer"
              >
                {t.common.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
              {filtered.map((doc) => (
                <article
                  key={doc.id}
                  className="border border-[#D9DDD8] bg-[#FAFBF9] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-4">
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
                      </div>
                      <FileText className="w-4 h-4 text-[#0D4A2E] shrink-0" />
                    </div>

                    <h2 className="font-display text-xl font-bold text-[#141A16] mt-3">
                      {pickText(doc.title, lang)}
                    </h2>
                    <p className="text-xs font-medium text-[#0D4A2E] mt-1">
                      {pickText(doc.issuingDepartment, lang)}
                    </p>
                    <p className="text-sm text-[#4A534C] leading-relaxed mt-3">
                      {pickText(doc.description, lang)}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E5E8E4] flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-[#525B54]">
                      {doc.fileSizeLabel || 'Official PDF'}
                    </span>
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#CFD5CE] bg-white hover:bg-[#F3F5F2] text-[#141A16] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {t.home.previewDoc}
                      </button>
                      <a
                        href={`/api/documents/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
                        download
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621]"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.home.downloadPdf}
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
