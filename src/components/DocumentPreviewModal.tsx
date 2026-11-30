import React from 'react';
import { Download, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';
import type { PortalDocument } from '../types/portal';

interface DocumentPreviewModalProps {
  doc: PortalDocument | null;
  onClose: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  doc,
  onClose,
}) => {
  const { lang, t } = usePortal();

  if (!doc) return null;

  const legalBadgeText =
    doc.legalForce === 'official_designated'
      ? t.legislation.legalDesignated
      : doc.legalForce === 'administrative_notice'
        ? t.legislation.legalAdministrative
        : t.legislation.legalPlaceholder;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white border border-[#C9D0C8] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 bg-[#F8F8F6] border-b border-[#D9DDD8] flex items-start justify-between gap-4">
          <div>
            <p className="font-mono-tabular text-xs text-[#525B54] tracking-wide">
              {doc.referenceNumber} · {formatOfficialDate(doc.date, lang)} ·{' '}
              {doc.category}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#141A16] mt-1">
              {pickText(doc.title, lang)}
            </h2>
            <p className="text-xs font-medium text-[#0D4A2E] mt-1.5">
              {pickText(doc.issuingDepartment, lang)} · {legalBadgeText}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#525B54] hover:text-[#141A16] border border-[#D9DDD8] bg-white cursor-pointer"
            aria-label={t.utility.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5 text-sm leading-relaxed text-[#252D27]">
          <p className="font-medium text-[#141A16] bg-[#F8F8F6] border border-[#E5E8E4] p-4">
            {pickText(doc.description, lang)}
          </p>
          <div className="whitespace-pre-line font-sans leading-7">
            {pickText(doc.content, lang)}
          </div>
        </div>

        <div className="px-6 py-4 bg-[#F8F8F6] border-t border-[#D9DDD8] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-[#525B54]">
            {doc.attachmentFilename || `${doc.referenceNumber}.pdf`}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-[#2B332D] border border-[#CFD5CE] bg-white hover:bg-[#F3F5F2] cursor-pointer"
            >
              {t.utility.close}
            </button>
            <a
              href={`/api/documents/${encodeURIComponent(doc.id)}/pdf?lang=${lang}`}
              download
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold bg-[#0D4A2E] text-white hover:bg-[#093621] transition-colors"
            >
              <Download className="w-4 h-4" />
              {t.home.downloadPdf}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
