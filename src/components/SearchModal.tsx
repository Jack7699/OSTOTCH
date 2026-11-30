import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, FileText, Landmark, Newspaper, Search, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { formatOfficialDate, pickText } from '../i18n/translations';

export const SearchModal: React.FC = () => {
  const { searchOpen, setSearchOpen, portalData, lang, navigate, t } = usePortal();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [searchOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    if (!portalData || !query.trim()) return [];
    const q = query.trim().toLowerCase();
    const items: {
      id: string;
      kind: 'news' | 'document' | 'institution';
      title: string;
      meta: string;
      path: string;
    }[] = [];

    for (const art of portalData.articles) {
      const title = pickText(art.title, lang);
      const desc = pickText(art.description, lang);
      if (
        title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        art.referenceCode.toLowerCase().includes(q)
      ) {
        items.push({
          id: art.id,
          kind: 'news',
          title,
          meta: `${art.category} · ${formatOfficialDate(art.date, lang)}`,
          path: `/news/${art.id}`,
        });
      }
    }

    for (const doc of portalData.documents) {
      const title = pickText(doc.title, lang);
      const desc = pickText(doc.description, lang);
      if (
        title.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        doc.referenceNumber.toLowerCase().includes(q)
      ) {
        items.push({
          id: doc.id,
          kind: 'document',
          title,
          meta: `${doc.referenceNumber} · ${doc.category} · ${formatOfficialDate(doc.date, lang)}`,
          path: doc.scope === 'legislation' ? '/legislation' : '/publications',
        });
      }
    }

    for (const inst of portalData.institutions) {
      const name = pickText(inst.name, lang);
      const desc = pickText(inst.shortDescription, lang);
      if (name.toLowerCase().includes(q) || desc.toLowerCase().includes(q)) {
        items.push({
          id: inst.id,
          kind: 'institution',
          title: name,
          meta: t.nav.institutions,
          path: `/institutions/${inst.slug}`,
        });
      }
    }

    return items.slice(0, 12);
  }, [portalData, query, lang, t.nav.institutions]);

  if (!searchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-start justify-center pt-16 px-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.utility.search}
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl bg-white border border-[#C9D0C8] shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E5E8E4] bg-[#F8F8F6]">
          <Search className="w-5 h-5 text-[#0D4A2E] shrink-0" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.utility.searchPlaceholder}
            className="w-full bg-transparent text-[#141A16] placeholder-[#6B736C] text-base focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1.5 text-[#525B54] hover:text-[#141A16] cursor-pointer"
            aria-label={t.utility.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-[#ECEEEB]">
          {query.trim() === '' ? (
            <div className="p-6 text-sm text-[#525B54]">
              {t.utility.searchPlaceholder}
            </div>
          ) : results.length === 0 ? (
            <div className="p-6 text-sm text-[#525B54]">
              {t.utility.noResults}
            </div>
          ) : (
            results.map((item) => (
              <button
                key={`${item.kind}-${item.id}`}
                type="button"
                onClick={() => {
                  navigate(item.path);
                  setSearchOpen(false);
                }}
                className="w-full text-start px-5 py-4 hover:bg-[#F5F7F4] transition-colors flex items-center justify-between gap-4 cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0">
                  {item.kind === 'news' ? (
                    <Newspaper className="w-4 h-4 text-[#991B1B] mt-1 shrink-0" />
                  ) : item.kind === 'document' ? (
                    <FileText className="w-4 h-4 text-[#0D4A2E] mt-1 shrink-0" />
                  ) : (
                    <Landmark className="w-4 h-4 text-[#B48A3E] mt-1 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141A16] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#525B54] mt-0.5">{item.meta}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#0D4A2E] shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
