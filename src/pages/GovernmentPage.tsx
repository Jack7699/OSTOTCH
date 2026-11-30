import React from 'react';
import { ArrowRight, UserCheck } from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { DepartmentIcon, PageBanner } from '../components/PageBanner';
import { PortalImage } from '../components/PortalImage';
import { usePortal } from '../context/PortalContext';
import { pickText } from '../i18n/translations';

export const GovernmentPage: React.FC = () => {
  const { portalData, lang, t, navigate, isRtl } = usePortal();

  if (!portalData) return null;

  const { siteContent, leadership, institutions } = portalData;
  const responsibilities =
    siteContent.governmentResponsibilities[lang] ||
    siteContent.governmentResponsibilities.en;

  return (
    <div>
      <PageBanner
        kicker={t.government.pageKicker}
        title={t.government.pageTitle}
        subtitle={pickText(siteContent.heroSubtitle, lang)}
      />

      {/* Executive Overview & Chamber Photograph */}
      <section className="py-12 lg:py-16 bg-white border-b border-[#E5E8E4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#141A16]">
                  {t.government.overviewHeading}
                </h2>
                <p className="text-base text-[#2B332D] leading-7 mt-3">
                  {pickText(siteContent.governmentOverview, lang)}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E8E4]">
                <h2 className="font-display text-2xl font-bold text-[#141A16]">
                  {t.government.responsibilitiesHeading}
                </h2>
                <ol className="mt-4 space-y-3">
                  {responsibilities.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm sm:text-base text-[#2B332D] leading-relaxed"
                    >
                      <span className="font-mono-tabular text-xs font-semibold text-[#0D4A2E] bg-[#F3F5F2] border border-[#D9DDD8] px-2 py-0.5 mt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[280px] border border-[#D9DDD8] overflow-hidden">
                <PortalImage
                  src={PORTAL_IMAGES.institutionChamber}
                  alt="Council Chamber of the Ostotch Government"
                  className="w-full h-full object-cover"
                  fallbackTitle={t.government.pageTitle}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Institutional Organisation */}
      <section className="py-12 bg-[#F6F7F5] border-b border-[#D9DDD8]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[#141A16]">
            {t.government.organisationHeading}
          </h2>
          <p className="text-base text-[#2B332D] leading-7 mt-3 max-w-4xl">
            {pickText(siteContent.institutionalOrganisation, lang)}
          </p>
        </div>
      </section>

      {/* Leadership Section (Editable Placeholder Profiles) */}
      <section className="py-12 lg:py-16 bg-white border-b border-[#E5E8E4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="pb-6 border-b border-[#D9DDD8]">
            <h2 className="font-display text-2xl font-bold text-[#141A16]">
              {t.government.leadershipHeading}
            </h2>
            <p className="text-sm text-[#525B54] mt-2 max-w-3xl">
              {t.government.leadershipNote}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
            {leadership.map((profile) => (
              <div
                key={profile.id}
                className="border border-[#D9DDD8] bg-[#FAFBF9] p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E8E4]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0D4A2E]">
                      {pickText(profile.department, lang)}
                    </span>
                    <UserCheck className="w-4 h-4 text-[#B48A3E]" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#141A16] mt-4">
                    {pickText(profile.roleTitle, lang)}
                  </h3>
                  <p className="text-sm font-medium text-[#991B1B] mt-1">
                    {pickText(profile.holderNamePlaceholder, lang)}
                  </p>
                  <p className="text-sm text-[#4A534C] leading-relaxed mt-3">
                    {pickText(profile.mandateSummary, lang)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Government Departments & Communications Office */}
      <section className="py-12 lg:py-16 bg-[#F6F7F5]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#141A16] pb-4 border-b border-[#D9DDD8]">
              {t.government.departmentsHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-6">
              {institutions.map((inst) => (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => navigate(`/institutions/${inst.slug}`)}
                  className="text-start bg-white border border-[#D9DDD8] p-5 hover:border-[#0D4A2E] transition-colors flex items-start gap-4 cursor-pointer"
                >
                  <div className="w-10 h-10 bg-[#F6F7F5] border border-[#D9DDD8] flex items-center justify-center shrink-0">
                    <DepartmentIcon iconKey={inst.iconKey} />
                  </div>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#141A16]">
                      {pickText(inst.name, lang)}
                    </h3>
                    <p className="text-xs text-[#4A534C] mt-1 leading-relaxed">
                      {pickText(inst.shortDescription, lang)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#D9DDD8] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl font-bold text-[#141A16]">
                {t.government.commsHeading}
              </h2>
              <p className="text-sm sm:text-base text-[#3D463F] leading-relaxed mt-2">
                {pickText(siteContent.communicationsOfficeOverview, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D4A2E] hover:bg-[#093621] text-white text-sm font-semibold transition-colors cursor-pointer shrink-0"
            >
              <span>{t.government.commsContactCta}</span>
              <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
