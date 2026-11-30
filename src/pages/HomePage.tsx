import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Download,
  Eye,
  FileText,
  Lock,
  Newspaper,
} from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { DocumentPreviewModal } from '../components/DocumentPreviewModal';
import { DepartmentIcon } from '../components/PageBanner';
import { PortalImage } from '../components/PortalImage';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { PortalDocument } from '../types/portal';

const SovereignStarLattice: React.FC = () => (
  <svg
    aria-hidden="true"
    className="absolute inset-0 w-full h-full opacity-[0.07] pointer-events-none select-none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <pattern
        id="ostotch-zellij-star"
        width="80"
        height="80"
        patternUnits="userSpaceOnUse"
      >
        <path
          d="M40 8 L48 32 L72 40 L48 48 L40 72 L32 48 L8 40 L32 32 Z"
          fill="none"
          stroke="#D8BE87"
          strokeWidth="0.9"
        />
        <rect
          x="22"
          y="22"
          width="36"
          height="36"
          transform="rotate(45 40 40)"
          fill="none"
          stroke="#D8BE87"
          strokeWidth="0.6"
        />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#ostotch-zellij-star)" />
  </svg>
);

export const HomePage: React.FC = () => {
  const { portalData, lang, t, navigate, isRtl } = usePortal();
  const [previewDoc, setPreviewDoc] = useState<PortalDocument | null>(null);

  if (!portalData) return null;

  const { siteContent, articles, institutions, documents, onhCategories } =
    portalData;
  const featuredFirst = [
    ...articles.filter((a) => a.featuredOnHome),
    ...articles.filter((a) => !a.featuredOnHome),
  ];
  const featuredArticles = featuredFirst.slice(0, 3);
  const leadArticle = featuredArticles[0];
  const secondaryArticles = featuredArticles.slice(1, 3);
  const latestDocs = documents.slice(0, 4);

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative bg-[#071D12] text-white overflow-hidden">
        <div className="relative min-h-[500px] lg:min-h-[580px] flex items-center">
          <div className="absolute inset-0">
            <PortalImage
              src={PORTAL_IMAGES.heroPalace}
              alt="Seat of the Ostotch Government"
              className="w-full h-full object-cover object-center scale-[1.01]"
              fallbackTitle={pickText(siteContent.heroTitle, lang)}
            />
            <div
              className={`absolute inset-0 ${
                isRtl
                  ? 'bg-gradient-to-l from-[#071D12]/95 via-[#071D12]/78 to-[#071D12]/30'
                  : 'bg-gradient-to-r from-[#071D12]/95 via-[#071D12]/78 to-[#071D12]/30'
              }`}
            />
            <SovereignStarLattice />
          </div>

          <div className="relative z-10 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
            >
              <div className="lg:col-span-8 max-w-2xl">
                <div className="inline-flex items-center gap-3 mb-4">
                  <span className="h-[2px] w-10 bg-[#B48A3E]" aria-hidden="true" />
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8BE87]">
                    {t.brandSubtitle}
                  </p>
                </div>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[54px] font-bold text-white leading-[1.12] text-balance">
                  {pickText(siteContent.heroTitle, lang)}
                </h1>
                <p className="text-base sm:text-lg text-white/88 leading-relaxed mt-5 max-w-xl">
                  {pickText(siteContent.heroSubtitle, lang)}
                </p>

                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/government')}
                    className="px-6 py-3.5 bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.home.discoverGov}
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/news')}
                    className="px-6 py-3.5 bg-white/10 hover:bg-white/20 border border-[#D8BE87]/60 text-white text-sm font-semibold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.home.latestAnnouncements}
                  </button>
                </div>
              </div>

              {/* Ceremonial Crest Seal Frame on Desktop */}
              <div className="hidden lg:flex lg:col-span-4 justify-end">
                <div className="w-56 border border-[#B48A3E]/50 bg-[#0A2618]/80 p-5 text-center">
                  <div className="w-28 h-28 mx-auto bg-white p-2 border border-[#B48A3E]/60">
                    <PortalImage
                      src={PORTAL_IMAGES.crestSeal}
                      alt="Seal of the Ostotch Government"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="font-display text-sm font-bold text-white mt-4">
                    {t.brandName}
                  </p>
                  <div className="w-10 h-px bg-[#B48A3E] mx-auto my-2" />
                  <p className="font-mono-tabular text-[11px] tracking-[0.16em] text-[#D8BE87]">
                    2026 — 2027
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Institutional Quick-Access Strip anchored cleanly under Hero */}
        <div className="relative z-10 bg-[#0B291B] border-t border-b-2 border-t-white/15 border-b-[#B48A3E]">
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/10">
            <button
              type="button"
              onClick={() => navigate('/institutions')}
              className="py-5 px-4 text-start hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <p className="font-mono-tabular text-2xl font-bold text-[#D8BE87]">
                {String(institutions.length).padStart(2, '0')}
              </p>
              <p className="text-xs font-medium text-white/85 group-hover:text-white mt-1">
                {t.home.quickStrip.departments}
              </p>
            </button>
            <button
              type="button"
              onClick={() => navigate('/legislation')}
              className="py-5 px-4 text-start hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <p className="font-mono-tabular text-2xl font-bold text-[#D8BE87]">
                {String(documents.length).padStart(2, '0')}
              </p>
              <p className="text-xs font-medium text-white/85 group-hover:text-white mt-1">
                {t.home.quickStrip.documents}
              </p>
            </button>
            <button
              type="button"
              onClick={() => navigate('/onh-2027')}
              className="py-5 px-4 text-start hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <p className="font-mono-tabular text-2xl font-bold text-[#D8BE87]">
                {String(onhCategories.length).padStart(2, '0')}
              </p>
              <p className="text-xs font-medium text-white/85 group-hover:text-white mt-1">
                {t.home.quickStrip.honors}
              </p>
            </button>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="py-5 px-4 text-start hover:bg-white/5 transition-colors cursor-pointer group"
            >
              <p className="font-mono-tabular text-2xl font-bold text-[#D8BE87]">
                EN · FR · AR
              </p>
              <p className="text-xs font-medium text-white/85 group-hover:text-white mt-1">
                {t.home.quickStrip.languages}
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* A. OFFICIAL ANNOUNCEMENTS */}
      <section className="bg-white py-14 lg:py-16 border-b border-[#E5E8E4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9DDD8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#991B1B]">
                {t.home.announcementsKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] mt-1">
                {t.home.announcementsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.home.viewAllNews}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>

          {leadArticle ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-stretch">
              {/* Lead Announcement */}
              <article className="lg:col-span-7 border border-[#D9DDD8] bg-[#FAFBF9] flex flex-col">
                <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#D9DDD8]">
                  <PortalImage
                    src={PORTAL_IMAGES.newsPressHall}
                    alt={pickText(leadArticle.title, lang)}
                    className="w-full h-full object-cover"
                    fallbackTitle={pickText(leadArticle.title, lang)}
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B54]">
                      <span className="font-semibold text-[#991B1B]">
                        {leadArticle.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="tabular-nums">
                        {formatOfficialDate(leadArticle.date, lang)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {leadArticle.referenceCode}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl font-bold text-[#141A16] mt-3 leading-snug">
                      {pickText(leadArticle.title, lang)}
                    </h3>
                    <p className="text-sm sm:text-base text-[#3D463F] leading-relaxed mt-3">
                      {pickText(leadArticle.description, lang)}
                    </p>
                  </div>
                  <div className="mt-6 pt-4 border-t border-[#E5E8E4]">
                    <button
                      type="button"
                      onClick={() => navigate(`/news/${leadArticle.id}`)}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer"
                    >
                      <span>{t.home.readMore}</span>
                      <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                </div>
              </article>

              {/* Secondary Official Notices */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                {secondaryArticles.map((art) => (
                  <article
                    key={art.id}
                    className="border border-[#D9DDD8] bg-white p-6 flex-1 flex flex-col justify-between hover:border-[#0D4A2E]/60 transition-colors"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B54]">
                        <span className="font-semibold text-[#0D4A2E]">
                          {art.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time className="tabular-nums">
                          {formatOfficialDate(art.date, lang)}
                        </time>
                      </div>
                      <h3 className="font-display text-xl font-bold text-[#141A16] mt-2.5 leading-snug">
                        {pickText(art.title, lang)}
                      </h3>
                      <p className="text-sm text-[#4A534C] leading-relaxed mt-2.5">
                        {pickText(art.description, lang)}
                      </p>
                    </div>
                    <div className="mt-5 pt-3 border-t border-[#ECEEEB]">
                      <button
                        type="button"
                        onClick={() => navigate(`/news/${art.id}`)}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer"
                      >
                        <span>{t.home.readMore}</span>
                        <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 mt-8 border border-[#D9DDD8] bg-[#FAFBF9] items-stretch">
              <div className="lg:col-span-5 min-h-[240px] overflow-hidden border-b lg:border-b-0 lg:border-e border-[#D9DDD8]">
                <PortalImage
                  src={PORTAL_IMAGES.newsPressHall}
                  alt="Official Government Press Briefing Hall"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#0D4A2E]">
                  <Newspaper className="w-4 h-4 text-[#B48A3E]" />
                  <span>{t.home.announcementsKicker}</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-[#141A16] mt-2">
                  {t.home.noPostsTitle}
                </h3>
                <p className="text-sm sm:text-base text-[#4A534C] leading-relaxed mt-3 max-w-2xl">
                  {t.home.noPostsBody}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-[#D8BE87]" />
                    <span>{t.home.noPostsAdminLink}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/legislation')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#CFD5CE] bg-white hover:bg-[#F3F5F2] text-[#141A16] text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>{t.nav.legislation}</span>
                    <ArrowRight className={`w-3.5 h-3.5 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* B. GOVERNMENT INSTITUTIONS */}
      <section className="bg-[#F6F7F5] py-14 lg:py-16 border-b border-[#D9DDD8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9DDD8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0D4A2E]">
                {t.home.institutionsKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] mt-1">
                {t.home.institutionsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/institutions')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.home.exploreInstitutions}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8">
            {institutions.map((inst, idx) => (
              <div
                key={inst.id}
                className="bg-white border border-[#D9DDD8] hover:border-[#0D4A2E] p-6 flex flex-col justify-between transition-all duration-150 group"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 mb-4 border-b border-[#ECEEEB]">
                    <div className="w-10 h-10 border border-[#D9DDD8] bg-[#F6F7F5] group-hover:bg-[#0D4A2E] group-hover:border-[#0D4A2E] transition-colors flex items-center justify-center">
                      <DepartmentIcon
                        iconKey={inst.iconKey}
                        className="w-5 h-5 text-[#0D4A2E] group-hover:text-white transition-colors"
                      />
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#B48A3E]">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#141A16]">
                    {pickText(inst.name, lang)}
                  </h3>
                  <p className="text-sm text-[#4A534C] leading-relaxed mt-2">
                    {pickText(inst.shortDescription, lang)}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#ECEEEB]">
                  <button
                    type="button"
                    onClick={() => navigate(`/institutions/${inst.slug}`)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer"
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

      {/* C. LATEST PUBLICATIONS & REGULATIONS */}
      <section className="bg-white py-14 lg:py-16 border-b border-[#E5E8E4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#D9DDD8]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#991B1B]">
                {t.home.publicationsKicker}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] mt-1">
                {t.home.publicationsTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/publications')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{t.home.viewAllPublications}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-8 items-stretch">
            <div className="lg:col-span-4 border border-[#D9DDD8] bg-[#FAFBF9] flex flex-col">
              <div className="aspect-[4/3] overflow-hidden border-b border-[#D9DDD8]">
                <PortalImage
                  src={PORTAL_IMAGES.archiveLibrary}
                  alt="Official Archive of the Ostotch Government"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#0D4A2E]">
                    {t.legislation.pageKicker}
                  </p>
                  <p className="text-sm text-[#4A534C] leading-relaxed mt-2">
                    {t.legislation.pageIntro}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/legislation')}
                  className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] cursor-pointer"
                >
                  <span>{t.nav.legislation}</span>
                  <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 divide-y divide-[#D9DDD8] border-t border-b border-[#D9DDD8]">
              {latestDocs.map((doc) => (
                <div
                  key={doc.id}
                  className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-10 h-10 bg-[#F6F7F5] border border-[#D9DDD8] flex items-center justify-center shrink-0 mt-0.5">
                      <FileText className="w-4 h-4 text-[#0D4A2E]" />
                    </div>
                    <div className="min-w-0">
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
                      <h3 className="font-display text-lg font-bold text-[#141A16] mt-1">
                        {pickText(doc.title, lang)}
                      </h3>
                      <p className="text-sm text-[#4A534C] mt-1 line-clamp-2 max-w-2xl">
                        {pickText(doc.description, lang)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setPreviewDoc(doc)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-[#CFD5CE] text-[#141A16] hover:bg-[#F5F6F4] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      {t.home.previewDoc}
                    </button>
                    <a
                      href={`/api/documents/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
                      download
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621] transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.home.downloadPdf}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* D. NATIONAL INITIATIVES — ONH 2027 */}
      <section className="relative bg-[#092416] text-white py-14 lg:py-20 border-b-4 border-[#B48A3E] overflow-hidden">
        <SovereignStarLattice />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#D8BE87]">
                <Award className="w-4 h-4" />
                <span>{t.home.onhKicker}</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mt-2.5 text-balance">
                {t.home.onhTitle}
              </h2>
              <p className="text-base text-white/85 leading-relaxed mt-4">
                {pickText(siteContent.onhIntroduction, lang)}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => navigate('/onh-2027')}
                  className="px-6 py-3 bg-[#B48A3E] hover:bg-[#9A742C] text-[#0A1F15] text-sm font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.home.onhCta}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/legislation')}
                  className="px-6 py-3 border border-white/40 hover:bg-white/10 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {t.home.onhRegulationsCta}
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[290px] border border-[#B48A3E]/60 overflow-hidden shadow-2xl">
                <PortalImage
                  src={PORTAL_IMAGES.onhCeremonyHall}
                  alt="Ostotch National Honors Ceremonial Hall"
                  className="w-full h-full object-cover"
                  fallbackTitle={t.home.onhTitle}
                />
              </div>
            </div>
          </div>

          {/* 4 Award Orders Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-white/15">
            {onhCategories.slice(0, 4).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('/onh-2027')}
                className="text-start p-5 bg-[#0D301E] hover:bg-[#113D26] border border-[#B48A3E]/35 transition-colors cursor-pointer"
              >
                <p className="font-mono-tabular text-xs font-bold text-[#D8BE87] tracking-wider">
                  {cat.code}
                </p>
                <h3 className="font-display text-base font-bold text-white mt-1.5">
                  {pickText(cat.name, lang)}
                </h3>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* E. GOVERNMENT INFORMATION */}
      <section className="bg-[#FAFBF9] py-14 lg:py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-6 border-b border-[#D9DDD8]">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#0D4A2E]">
              {t.home.infoKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141A16] mt-1">
              {t.home.infoTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8">
            {t.home.infoItems.map((item) => (
              <div
                key={item.path}
                className="bg-white border border-[#D9DDD8] hover:border-[#0D4A2E] transition-colors p-6 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-[#141A16]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4A534C] leading-relaxed mt-2">
                    {item.desc}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#ECEEEB]">
                  <button
                    type="button"
                    onClick={() => navigate(item.path)}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] transition-colors cursor-pointer"
                  >
                    <span>{item.cta}</span>
                    <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DocumentPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} />
    </div>
  );
};
