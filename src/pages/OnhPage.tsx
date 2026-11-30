import React, { useMemo, useState } from 'react';
import { ArrowRight, Award, Download, Eye, Search } from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { PortalImage } from '../components/PortalImage';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { PortalDocument } from '../types/portal';

type OnhTab =
  | 'overview'
  | 'eligibility'
  | 'categories'
  | 'participants'
  | 'announcements'
  | 'archive';

export const OnhPage: React.FC = () => {
  const { portalData, lang, t, navigate, isRtl } = usePortal();
  const [activeTab, setActiveTab] = useState<OnhTab>('overview');
  const [participantQuery, setParticipantQuery] = useState('');
  const [selectedCatFilter, setSelectedCatFilter] = useState<string>('ALL');
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);

  const onhDocs = useMemo(() => {
    if (!portalData) return [];
    return portalData.documents.filter((d) =>
      d.referenceNumber.toUpperCase().includes('ONH')
    );
  }, [portalData]);

  const onhAnnouncements = useMemo(() => {
    if (!portalData) return [];
    return portalData.articles.filter((a) => a.isOnhRelated);
  }, [portalData]);

  const filteredParticipants = useMemo(() => {
    if (!portalData) return [];
    const q = participantQuery.trim().toLowerCase();
    return portalData.onhParticipants.filter((p) => {
      if (selectedCatFilter !== 'ALL' && p.categoryId !== selectedCatFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.participantName.toLowerCase().includes(q) ||
        p.registrationCode.toLowerCase().includes(q) ||
        p.regionOrSector.toLowerCase().includes(q)
      );
    });
  }, [portalData, participantQuery, selectedCatFilter]);

  if (!portalData) return null;

  const { siteContent, onhCategories } = portalData;
  const criteriaList =
    siteContent.onhQualificationCriteria[lang] ||
    siteContent.onhQualificationCriteria.en;

  const tabs: { id: OnhTab; label: string }[] = [
    { id: 'overview', label: t.onh.tabs.overview },
    { id: 'eligibility', label: t.onh.tabs.eligibility },
    { id: 'categories', label: t.onh.tabs.categories },
    { id: 'participants', label: t.onh.tabs.participants },
    { id: 'announcements', label: t.onh.tabs.announcements },
    { id: 'archive', label: t.onh.tabs.archive },
  ];

  const getCategoryName = (categoryId: string) => {
    const found = onhCategories.find((c) => c.id === categoryId);
    return found ? `${found.code} — ${pickText(found.name, lang)}` : categoryId;
  };

  return (
    <div>
      {/* Institutional ONH 2027 Banner */}
      <section className="relative bg-[#0B291B] text-white border-b-4 border-[#B48A3E]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#D8BE87]">
                <Award className="w-4 h-4" />
                <span>{t.onh.pageKicker}</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-white mt-2 leading-tight text-balance">
                {t.onh.pageTitle}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/85">
                <span>{t.onh.organiserLabel}</span>
                <span aria-hidden="true">·</span>
                <span>{t.onh.editionLabel}</span>
              </div>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/9] border border-[#B48A3E]/50 overflow-hidden">
                <PortalImage
                  src={PORTAL_IMAGES.onhCeremonyHall}
                  alt="Ostotch National Honors 2027 Ceremonial Hall"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sub-Navigation Tabs */}
      <div className="bg-[#F6F7F5] border-b border-[#D9DDD8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-1 overflow-x-auto py-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === tab.id
                    ? 'border-[#991B1B] bg-white text-[#0D4A2E]'
                    : 'border-transparent text-[#3D463F] hover:text-[#0D4A2E] hover:bg-white/60'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Tab Content */}
      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8 space-y-8">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16]">
                    {t.onh.introHeading}
                  </h2>
                  <p className="text-base text-[#2B332D] leading-7 mt-3">
                    {pickText(siteContent.onhIntroduction, lang)}
                  </p>
                </div>

                <div className="pt-6 border-t border-[#E5E8E4]">
                  <h2 className="font-display text-2xl font-bold text-[#141A16]">
                    {t.onh.objectivesHeading}
                  </h2>
                  <p className="text-base text-[#2B332D] leading-7 mt-3">
                    {pickText(siteContent.onhObjectives, lang)}
                  </p>
                </div>
              </div>

              <aside className="lg:col-span-4 space-y-6">
                <div className="bg-[#FAFBF9] border border-[#D9DDD8] p-6">
                  <h3 className="font-display text-lg font-bold text-[#141A16] pb-3 border-b border-[#E5E8E4]">
                    ONH 2027 Reference Record
                  </h3>
                  <dl className="mt-4 space-y-3 text-sm">
                    <div>
                      <dt className="text-xs text-[#525B54] uppercase tracking-wider">
                        Programme
                      </dt>
                      <dd className="font-semibold text-[#141A16]">
                        Ostotch National Honors (ONH)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#525B54] uppercase tracking-wider">
                        Edition
                      </dt>
                      <dd className="tabular-nums font-semibold text-[#141A16]">2027</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#525B54] uppercase tracking-wider">
                        Qualified Participants Published
                      </dt>
                      <dd className="tabular-nums font-semibold text-[#0D4A2E]">
                        {portalData.onhParticipants.length}
                      </dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => setActiveTab('participants')}
                    className="w-full mt-5 px-4 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.onh.tabs.participants}
                  </button>
                </div>
              </aside>
            </div>
          )}

          {activeTab === 'eligibility' && (
            <div className="space-y-10">
              <div className="max-w-3xl">
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16]">
                  {t.onh.eligibilityHeading}
                </h2>
                <p className="text-base text-[#2B332D] leading-7 mt-3">
                  {pickText(siteContent.onhEligibilitySummary, lang)}
                </p>
              </div>

              <div className="border-t border-[#D9DDD8] pt-8">
                <h3 className="font-display text-2xl font-bold text-[#141A16]">
                  {t.onh.criteriaHeading}
                </h3>
                <ol className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  {criteriaList.map((crit, idx) => (
                    <li
                      key={idx}
                      className="border border-[#D9DDD8] bg-[#FAFBF9] p-5 flex items-start gap-3"
                    >
                      <span className="font-mono-tabular text-xs font-bold text-[#0D4A2E] bg-white border border-[#D9DDD8] px-2 py-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-sm text-[#2B332D] leading-relaxed">
                        {crit}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {onhDocs.length > 0 && (
                <div className="border-t border-[#D9DDD8] pt-8">
                  <h3 className="font-display text-xl font-bold text-[#141A16] mb-4">
                    Official ONH 2027 Regulatory Documents
                  </h3>
                  <div className="divide-y divide-[#D9DDD8] border border-[#D9DDD8]">
                    {onhDocs.map((doc) => (
                      <div
                        key={doc.id}
                        className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
                      >
                        <div>
                          <p className="font-mono-tabular text-xs text-[#525B54]">
                            {doc.referenceNumber} · {formatOfficialDate(doc.date, lang)}
                          </p>
                          <p className="font-display text-lg font-bold text-[#141A16] mt-0.5">
                            {pickText(doc.title, lang)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setPreviewDoc(doc)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#CFD5CE] hover:bg-[#F5F6F4] cursor-pointer"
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
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'categories' && (
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] pb-6 border-b border-[#D9DDD8]">
                {t.onh.categoriesHeading}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-8">
                {onhCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="border border-[#D9DDD8] bg-[#FAFBF9] p-6 flex flex-col justify-between"
                  >
                    <div>
                      <span className="font-mono-tabular text-xs font-bold text-[#991B1B] tracking-wider">
                        {cat.code}
                      </span>
                      <h3 className="font-display text-xl font-bold text-[#141A16] mt-1.5">
                        {pickText(cat.name, lang)}
                      </h3>
                      <p className="text-sm text-[#3D463F] leading-relaxed mt-3">
                        {pickText(cat.description, lang)}
                      </p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-[#E5E8E4] text-xs text-[#525B54]">
                      {pickText(cat.criteria, lang)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'participants' && (
            <div>
              <div className="pb-6 border-b border-[#D9DDD8] flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16]">
                    {t.onh.participantsHeading}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#525B54] absolute top-1/2 -translate-y-1/2 start-3" />
                    <input
                      type="search"
                      value={participantQuery}
                      onChange={(e) => setParticipantQuery(e.target.value)}
                      placeholder={t.onh.participantsSearch}
                      className="ps-9 pe-3 py-2 border border-[#CFD5CE] bg-[#FAFBF9] text-sm focus:outline-none focus:border-[#0D4A2E]"
                    />
                  </div>
                  <select
                    value={selectedCatFilter}
                    onChange={(e) => setSelectedCatFilter(e.target.value)}
                    aria-label="Filter by award category"
                    className="px-3 py-2 border border-[#CFD5CE] bg-white text-sm focus:outline-none focus:border-[#0D4A2E]"
                  >
                    <option value="ALL">{t.publications.allCategories}</option>
                    {onhCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.code} — {pickText(cat.name, lang)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredParticipants.length === 0 ? (
                <div className="my-8 border border-[#D9DDD8] bg-[#FAFBF9] p-10 text-center">
                  <Award className="w-8 h-8 text-[#B48A3E] mx-auto mb-3" />
                  <p className="text-base font-medium text-[#141A16] max-w-xl mx-auto">
                    {t.onh.participantsEmpty}
                  </p>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto border border-[#D9DDD8]">
                  <table className="w-full text-sm text-start border-collapse">
                    <thead className="bg-[#F6F7F5] border-b border-[#D9DDD8] text-xs uppercase tracking-wider text-[#3D463F]">
                      <tr>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.code}
                        </th>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.name}
                        </th>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.category}
                        </th>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.sector}
                        </th>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.status}
                        </th>
                        <th className="py-3.5 px-4 text-start font-semibold">
                          {t.onh.tableHeaders.date}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E8E4]">
                      {filteredParticipants.map((p) => (
                        <tr key={p.id} className="hover:bg-[#FAFBF9]">
                          <td className="py-3.5 px-4 font-mono-tabular font-semibold text-[#141A16]">
                            {p.registrationCode}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#141A16]">
                            {p.participantName}
                          </td>
                          <td className="py-3.5 px-4 text-[#3D463F]">
                            {getCategoryName(p.categoryId)}
                          </td>
                          <td className="py-3.5 px-4 text-[#3D463F]">
                            {p.regionOrSector}
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#0D4A2E]">
                            {p.qualificationStatus}
                          </td>
                          <td className="py-3.5 px-4 tabular-nums text-[#525B54]">
                            {formatOfficialDate(p.qualificationDate, lang)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'announcements' && (
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] pb-6 border-b border-[#D9DDD8]">
                {t.onh.announcementsHeading}
              </h2>
              <div className="divide-y divide-[#D9DDD8]">
                {onhAnnouncements.map((art) => (
                  <article
                    key={art.id}
                    className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#525B54]">
                        <span className="font-semibold text-[#991B1B]">
                          {art.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time className="tabular-nums">
                          {formatOfficialDate(art.date, lang)}
                        </time>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{art.referenceCode}</span>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#141A16] mt-1.5">
                        {pickText(art.title, lang)}
                      </h3>
                      <p className="text-sm text-[#4A534C] mt-1.5 max-w-2xl">
                        {pickText(art.description, lang)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/news/${art.id}`)}
                      className="inline-flex items-center gap-2 px-4 py-2 border border-[#0D4A2E] text-[#0D4A2E] hover:bg-[#0D4A2E] hover:text-white text-xs font-semibold shrink-0 cursor-pointer"
                    >
                      <span>{t.home.readMore}</span>
                      <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'archive' && (
            <div className="max-w-3xl space-y-5">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16]">
                {t.onh.archiveHeading}
              </h2>
              <p className="text-base text-[#2B332D] leading-7">
                {pickText(siteContent.onhArchiveNote, lang)}
              </p>
              <div className="border border-[#D9DDD8] bg-[#FAFBF9] p-6">
                <p className="font-mono-tabular text-xs font-semibold text-[#0D4A2E]">
                  EDITION 2027 · INAUGURAL CYCLE
                </p>
                <p className="text-sm text-[#4A534C] mt-1">
                  {t.onh.organiserLabel}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
