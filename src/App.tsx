import React from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SearchModal } from './components/SearchModal';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { GovernmentPage } from './pages/GovernmentPage';
import { HomePage } from './pages/HomePage';
import { InstitutionsPage } from './pages/InstitutionsPage';
import { LegalPage } from './pages/LegalPage';
import { LegislationPage } from './pages/LegislationPage';
import { NewsPage } from './pages/NewsPage';
import { OnhPage } from './pages/OnhPage';
import { PublicationsPage } from './pages/PublicationsPage';

const PortalRouter: React.FC = () => {
  const { currentPath, loading, error, refreshPortalData, t } = usePortal();

  if (currentPath === '/admin' || currentPath.startsWith('/admin/')) {
    return <AdminPage />;
  }

  const renderPage = () => {
    if (loading && !error) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="w-8 h-8 border-2 border-[#0D4A2E] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm text-[#4A534C]">{t.common.loading}</p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <p className="text-base text-[#991B1B] font-medium">{t.common.errorLoad}</p>
          <button
            type="button"
            onClick={() => void refreshPortalData()}
            className="mt-4 px-5 py-2.5 bg-[#0D4A2E] text-white text-sm font-semibold cursor-pointer"
          >
            {t.common.retry}
          </button>
        </div>
      );
    }

    if (currentPath === '/' || currentPath === '') {
      return <HomePage />;
    }
    if (currentPath === '/government') {
      return <GovernmentPage />;
    }
    if (currentPath === '/institutions') {
      return <InstitutionsPage />;
    }
    if (currentPath.startsWith('/institutions/')) {
      const slug = currentPath.replace('/institutions/', '').split('/')[0];
      return <InstitutionsPage slug={slug} />;
    }
    if (currentPath === '/news') {
      return <NewsPage />;
    }
    if (currentPath.startsWith('/news/')) {
      const articleId = currentPath.replace('/news/', '').split('/')[0];
      return <NewsPage articleId={articleId} />;
    }
    if (currentPath === '/legislation') {
      return <LegislationPage />;
    }
    if (currentPath === '/publications') {
      return <PublicationsPage />;
    }
    if (currentPath === '/onh-2027') {
      return <OnhPage />;
    }
    if (currentPath === '/contact') {
      return <ContactPage />;
    }
    if (currentPath === '/privacy') {
      return <LegalPage mode="privacy" />;
    }
    if (currentPath === '/accessibility') {
      return <LegalPage mode="accessibility" />;
    }

    return <HomePage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#141A16]">
      <Header />
      <main id="main-content" className="flex-1">
        {renderPage()}
      </main>
      <Footer />
      <SearchModal />
    </div>
  );
};

export default function App() {
  return (
    <PortalProvider>
      <PortalRouter />
    </PortalProvider>
  );
}
