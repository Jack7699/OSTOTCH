import React from 'react';
import { PageBanner } from '../components/PageBanner';
import { usePortal } from '../context/PortalContext';
import { pickText } from '../i18n/translations';

export const LegalPage: React.FC<{ mode: 'privacy' | 'accessibility' }> = ({
  mode,
}) => {
  const { portalData, lang, t } = usePortal();

  if (!portalData) return null;

  const title =
    mode === 'privacy' ? t.footer.privacy : t.footer.accessibility;
  const body =
    mode === 'privacy'
      ? pickText(portalData.siteContent.privacyPolicy, lang)
      : pickText(portalData.siteContent.accessibilityStatement, lang);

  return (
    <div>
      <PageBanner kicker={t.footer.colLegal} title={title} />
      <section className="py-12 lg:py-16 bg-white">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-5 text-base text-[#2B332D] leading-8">
            <p>{body}</p>
            <p className="text-sm text-[#525B54] pt-4 border-t border-[#E5E8E4]">
              {t.footer.copyright}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
