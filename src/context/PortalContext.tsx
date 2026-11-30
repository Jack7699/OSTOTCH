import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { INITIAL_PORTAL_DATA } from '../data/initialPortalData';
import { UI_TRANSLATIONS } from '../i18n/translations';
import type { AdminRole, Language, PublicPortalData } from '../types/portal';

interface AdminSessionUser {
  id: string;
  username: string;
  displayName: string;
  role: AdminRole;
}

interface A11yPrefs {
  largeText: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
}

interface PortalContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (typeof UI_TRANSLATIONS)['en'];
  isRtl: boolean;
  currentPath: string;
  navigate: (path: string) => void;
  portalData: PublicPortalData | null;
  loading: boolean;
  error: string | null;
  refreshPortalData: () => Promise<void>;
  a11y: A11yPrefs;
  setA11y: React.Dispatch<React.SetStateAction<A11yPrefs>>;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  adminToken: string | null;
  adminUser: AdminSessionUser | null;
  setAdminSession: (token: string | null, user: AdminSessionUser | null) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export const PortalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Language>('en');
  const [currentPath, setCurrentPath] = useState<string>(() => {
    return window.location.pathname || '/';
  });
  const [portalData, setPortalData] = useState<PublicPortalData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [a11y, setA11y] = useState<A11yPrefs>({
    largeText: false,
    highContrast: false,
    reduceMotion: false,
  });

  // Admin auth token held strictly in memory (never localStorage/sessionStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [adminUser, setAdminUser] = useState<AdminSessionUser | null>(null);

  const setAdminSession = useCallback(
    (token: string | null, user: AdminSessionUser | null) => {
      setAdminToken(token);
      setAdminUser(user);
    },
    []
  );

  const setLang = useCallback((next: Language) => {
    setLangState(next);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('a11y-large-text', a11y.largeText);
    html.classList.toggle('a11y-high-contrast', a11y.highContrast);
    html.classList.toggle('a11y-reduce-motion', a11y.reduceMotion);
  }, [a11y]);

  const navigate = useCallback((path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setCurrentPath(normalized);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshPortalData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/portal');
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error('Official portal API did not return JSON.');
      }
      const data = (await res.json()) as PublicPortalData;
      setPortalData(data);
    } catch {
      // Static ZIP / Netlify Drop hosting has no /api/* server: serve initial official records cleanly
      setPortalData(INITIAL_PORTAL_DATA);
      setError(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshPortalData();
  }, [refreshPortalData]);

  // Dynamic SEO page title sync
  useEffect(() => {
    const prefix =
      lang === 'fr'
        ? 'Portail Officiel du Gouvernement d’Ostotch'
        : lang === 'ar'
          ? 'البوابة الرسمية لحكومة أوستوتش'
          : 'Official Portal of the Ostotch Government';
    const segment = currentPath.split('/')[1] || '';
    const map: Record<string, string> = {
      '': prefix,
      government: `${UI_TRANSLATIONS[lang].nav.government} — ${prefix}`,
      institutions: `${UI_TRANSLATIONS[lang].nav.institutions} — ${prefix}`,
      news: `${UI_TRANSLATIONS[lang].nav.news} — ${prefix}`,
      legislation: `${UI_TRANSLATIONS[lang].nav.legislation} — ${prefix}`,
      publications: `${UI_TRANSLATIONS[lang].nav.publications} — ${prefix}`,
      'onh-2027': `${UI_TRANSLATIONS[lang].nav.onh} — ${prefix}`,
      contact: `${UI_TRANSLATIONS[lang].nav.contact} — ${prefix}`,
      privacy: `${UI_TRANSLATIONS[lang].footer.privacy} — ${prefix}`,
      accessibility: `${UI_TRANSLATIONS[lang].footer.accessibility} — ${prefix}`,
      admin: `Administration — ${prefix}`,
    };
    document.title = map[segment] || prefix;
  }, [currentPath, lang]);

  return (
    <PortalContext.Provider
      value={{
        lang,
        setLang,
        t: UI_TRANSLATIONS[lang] as (typeof UI_TRANSLATIONS)['en'],
        isRtl: lang === 'ar',
        currentPath,
        navigate,
        portalData,
        loading,
        error,
        refreshPortalData,
        a11y,
        setA11y,
        searchOpen,
        setSearchOpen,
        adminToken,
        adminUser,
        setAdminSession,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
};

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
