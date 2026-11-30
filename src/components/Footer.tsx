import React from 'react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { usePortal } from '../context/PortalContext';
import { pickText } from '../i18n/translations';
import { PortalImage } from './PortalImage';

export const Footer: React.FC = () => {
  const { lang, t, navigate, portalData } = usePortal();

  const institutions = portalData?.institutions.slice(0, 5) || [];

  return (
    <footer className="bg-[#0B291B] text-white border-t-4 border-[#B48A3E] mt-auto">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/15">
          {/* Identity */}
          <div className="space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 bg-white p-1 shrink-0">
                <PortalImage
                  src={PORTAL_IMAGES.crestSeal}
                  alt="Emblem of the Ostotch Government"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold tracking-tight text-white">
                  {t.footer.portalTitle}
                </p>
                <p className="text-xs tracking-wider text-[#D8BE87] mt-0.5">
                  {t.footer.portalTag}
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-white/75 max-w-xs">
              {portalData
                ? pickText(portalData.siteContent.heroSubtitle, lang)
                : ''}
            </p>
          </div>

          {/* Government Institutions */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D8BE87] mb-4">
              {t.footer.colInstitutions}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              {institutions.map((inst) => (
                <li key={inst.id}>
                  <button
                    type="button"
                    onClick={() => navigate(`/institutions/${inst.slug}`)}
                    className="text-start hover:text-white hover:underline underline-offset-4 transition-colors cursor-pointer"
                  >
                    {pickText(inst.name, lang)}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Portal Sections */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D8BE87] mb-4">
              {t.footer.colResources}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/government')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.government}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/news')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.news}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/legislation')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.legislation}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/publications')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.publications}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/onh-2027')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.onh}
                </button>
              </li>
            </ul>
          </div>

          {/* Governance & Legal */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D8BE87] mb-4">
              {t.footer.colLegal}
            </h3>
            <ul className="space-y-2.5 text-sm text-white/85">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/privacy')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.footer.privacy}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/accessibility')}
                  className="hover:text-white hover:underline underline-offset-4 cursor-pointer"
                >
                  {t.footer.accessibility}
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/75">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-4">
            <span>{t.footer.portalTag}</span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              {t.footer.adminPortal}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
