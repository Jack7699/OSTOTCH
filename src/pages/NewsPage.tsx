import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Printer, Search } from 'lucide-react';
import { PageBanner } from '../components/PageBanner';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { ArticleCategory } from '../types/portal';

export const NewsPage: React.FC<{ articleId?: string }> = ({ articleId }) => {
  const { portalData, lang, t, navigate, isRtl } = usePortal();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | ArticleCategory>('ALL');

  const categories: ArticleCategory[] = [
    'Official Notice',
    'Government Statement',
    'Press Release',
    'Public Notice',
  ];

  const filtered = useMemo(() => {
    if (!portalData) return [];
    const q = search.trim().toLowerCase();
    return portalData.articles.filter((art) => {
      if (selectedCategory !== 'ALL' && art.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        pickText(art.title, lang).toLowerCase().includes(q) ||
        pickText(art.description, lang).toLowerCase().includes(q) ||
        art.referenceCode.toLowerCase().includes(q)
      );
    });
  }, [portalData, search, selectedCategory, lang]);

  if (!portalData) return null;

  // Individual Article Broadsheet View
  if (articleId) {
    const article = portalData.articles.find((a) => a.id === articleId);
    if (!article) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <p className="text-base text-[#4A534C]">Official notice not found.</p>
          <button
            type="button"
            onClick={() => navigate('/news')}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] cursor-pointer"
          >
            <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            {t.news.backToNews}
          </button>
        </div>
      );
    }

    return (
      <div>
        <PageBanner
          kicker={`${article.category} · ${formatOfficialDate(article.date, lang)}`}
          title={pickText(article.title, lang)}
        />

        <article className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#D9DDD8] mb-8">
            <button
              type="button"
              onClick={() => navigate('/news')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D4A2E] hover:text-[#991B1B] cursor-pointer"
            >
              <ArrowLeft className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              <span>{t.news.backToNews}</span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-[#CFD5CE] hover:bg-[#F5F6F4] text-[#141A16] cursor-pointer print:hidden"
            >
              <Printer className="w-4 h-4" />
              <span>{t.news.printArticle}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-8">
              <p className="text-lg font-medium text-[#141A16] leading-relaxed bg-[#F6F7F5] border border-[#D9DDD8] p-5 mb-8">
                {pickText(article.description, lang)}
              </p>

              <div className="max-w-prose text-base text-[#252D27] leading-8 whitespace-pre-line">
                {pickText(article.body, lang)}
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div className="bg-[#FAFBF9] border border-[#D9DDD8] p-6">
                <dl className="space-y-4 text-sm">
                  <div className="pb-3 border-b border-[#E5E8E4]">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#525B54]">
                      {t.news.referenceLabel}
                    </dt>
                    <dd className="font-mono-tabular font-semibold text-[#141A16] mt-1">
                      {article.referenceCode}
                    </dd>
                  </div>
                  <div className="pb-3 border-b border-[#E5E8E4]">
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#525B54]">
                      {t.news.issuingOffice}
                    </dt>
                    <dd className="font-medium text-[#0D4A2E] mt-1">
                      {pickText(article.issuingOffice, lang)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wider text-[#525B54]">
                      Date
                    </dt>
                    <dd className="tabular-nums text-[#141A16] mt-1">
                      {formatOfficialDate(article.date, lang)}
                    </dd>
                  </div>
                </dl>

                {article.isOnhRelated && (
                  <button
                    type="button"
                    onClick={() => navigate('/onh-2027')}
                    className="w-full mt-6 px-4 py-2.5 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {t.home.onhCta}
                  </button>
                )}
              </div>
            </aside>
          </div>
        </article>
      </div>
    );
  }

  return (
    <div>
      <PageBanner
        kicker={t.news.pageKicker}
        title={t.news.pageTitle}
        subtitle={t.news.pageIntro}
      />

      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search & Category Filter Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#D9DDD8]">
            <div className="relative w-full lg:max-w-md">
              <Search className="w-4 h-4 text-[#525B54] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.news.searchPlaceholder}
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
                {t.news.allCategories}
              </button>
              {categories.map((cat) => (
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
            <div className="my-8 border border-[#D9DDD8] bg-[#FAFBF9] p-10 text-center">
              <h2 className="font-display text-xl font-bold text-[#141A16]">
                {portalData.articles.length === 0
                  ? t.home.noPostsTitle
                  : t.news.emptyState}
              </h2>
              <p className="text-sm text-[#4A534C] mt-2 max-w-xl mx-auto leading-relaxed">
                {portalData.articles.length === 0
                  ? t.home.noPostsBody
                  : t.news.emptyState}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {portalData.articles.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setSelectedCategory('ALL');
                    }}
                    className="px-4 py-2 text-sm font-semibold border border-[#0D4A2E] text-[#0D4A2E] hover:bg-[#F3F5F2] cursor-pointer"
                  >
                    {t.common.clearFilters}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigate('/admin')}
                  className="px-4 py-2 text-sm font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621] cursor-pointer"
                >
                  {t.home.noPostsAdminLink}
                </button>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-[#D9DDD8]">
              {filtered.map((art) => (
                <article
                  key={art.id}
                  className="py-7 flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="max-w-3xl">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B54]">
                      <span className="font-semibold text-[#991B1B]">
                        {art.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <time className="tabular-nums">
                        {formatOfficialDate(art.date, lang)}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">{art.referenceCode}</span>
                      <span aria-hidden="true">·</span>
                      <span>{pickText(art.issuingOffice, lang)}</span>
                    </div>
                    <h2 className="font-display text-2xl font-bold text-[#141A16] mt-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/news/${art.id}`)}
                        className="text-start hover:text-[#0D4A2E] transition-colors cursor-pointer"
                      >
                        {pickText(art.title, lang)}
                      </button>
                    </h2>
                    <p className="text-sm sm:text-base text-[#4A534C] leading-relaxed mt-2">
                      {pickText(art.description, lang)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => navigate(`/news/${art.id}`)}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-[#0D4A2E] text-[#0D4A2E] hover:bg-[#0D4A2E] hover:text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.home.readMore}</span>
                    <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
                  </button>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
