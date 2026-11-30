import React, { useState } from 'react';
import { Accessibility, Globe, Lock, Menu, Search, X } from 'lucide-react';
import { PORTAL_IMAGES } from '../assets/portalImages';
import { usePortal } from '../context/PortalContext';
import type { Language } from '../types/portal';
import { PortalImage } from './PortalImage';

export const Header: React.FC = () => {
  const {
    lang,
    setLang,
    t,
    currentPath,
    navigate,
    a11y,
    setA11y,
    setSearchOpen,
  } = usePortal();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);

  const navItems = [
    { path: '/', label: t.nav.home },
    { path: '/government', label: t.nav.government },
    { path: '/institutions', label: t.nav.institutions },
    { path: '/news', label: t.nav.news },
    { path: '/legislation', label: t.nav.legislation },
    { path: '/publications', label: t.nav.publications },
    { path: '/onh-2027', label: t.nav.onh },
    { path: '/contact', label: t.nav.contact },
  ];

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/';
    return currentPath === path || currentPath.startsWith(`${path}/`);
  };

  const handleNav = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'fr', label: 'Français' },
    { code: 'ar', label: 'العربية' },
  ];

  return (
    <header className="bg-white border-b border-[#D9DDD8] relative z-40">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-4 focus:z-50 bg-[#0D4A2E] text-white px-4 py-2 text-sm font-medium"
      >
        {t.utility.skipToMain}
      </a>

      {/* Top Institutional Utility Strip */}
      <div className="bg-[#0D4A2E] text-white border-b border-[#B48A3E]/50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 min-h-[40px] flex flex-wrap items-center justify-between gap-3 py-1.5 text-xs">
          <div className="flex items-center gap-3">
            <span className="inline-block w-2 h-2 bg-[#B48A3E]" aria-hidden="true" />
            <span className="tracking-wide text-white/95 font-medium whitespace-nowrap">
              {t.brandSubtitle}
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-5">
            {/* Language Selector */}
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="Language selector"
            >
              <Globe className="w-3.5 h-3.5 text-[#D8BE87]" aria-hidden="true" />
              {languages.map((item, idx) => (
                <React.Fragment key={item.code}>
                  {idx > 0 && (
                    <span className="text-white/35 select-none" aria-hidden="true">
                      |
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => setLang(item.code)}
                    className={`px-1.5 py-0.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      lang === item.code
                        ? 'text-white font-semibold underline underline-offset-4 decoration-[#D8BE87]'
                        : 'text-white/80 hover:text-white'
                    }`}
                    aria-pressed={lang === item.code}
                  >
                    {item.label}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* Accessibility Panel Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setA11yOpen((prev) => !prev)}
                className="flex items-center gap-1.5 px-2 py-1 text-white/90 hover:text-white border border-white/20 hover:border-white/40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                aria-expanded={a11yOpen}
              >
                <Accessibility className="w-3.5 h-3.5 text-[#D8BE87]" aria-hidden="true" />
                <span className="hidden sm:inline">{t.utility.accessibility}</span>
              </button>

              {a11yOpen && (
                <div
                  className={`absolute top-full mt-2 w-64 bg-white text-[#141A16] border border-[#C9D0C8] shadow-lg p-4 z-50 ${
                    lang === 'ar' ? 'left-0' : 'right-0'
                  }`}
                >
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#E5E8E4]">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#0D4A2E]">
                      {t.utility.accessibility}
                    </span>
                    <button
                      type="button"
                      onClick={() => setA11yOpen(false)}
                      className="p-1 text-[#525B54] hover:text-[#141A16] cursor-pointer"
                      aria-label={t.utility.close}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>{t.utility.largeText}</span>
                      <input
                        type="checkbox"
                        checked={a11y.largeText}
                        onChange={(e) =>
                          setA11y((p) => ({ ...p, largeText: e.target.checked }))
                        }
                        className="accent-[#0D4A2E] w-4 h-4"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>{t.utility.highContrast}</span>
                      <input
                        type="checkbox"
                        checked={a11y.highContrast}
                        onChange={(e) =>
                          setA11y((p) => ({ ...p, highContrast: e.target.checked }))
                        }
                        className="accent-[#0D4A2E] w-4 h-4"
                      />
                    </label>
                    <label className="flex items-center justify-between gap-2 cursor-pointer">
                      <span>{t.utility.reduceMotion}</span>
                      <input
                        type="checkbox"
                        checked={a11y.reduceMotion}
                        onChange={(e) =>
                          setA11y((p) => ({ ...p, reduceMotion: e.target.checked }))
                        }
                        className="accent-[#0D4A2E] w-4 h-4"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setA11y({
                          largeText: false,
                          highContrast: false,
                          reduceMotion: false,
                        })
                      }
                      className="w-full mt-2 py-1.5 text-xs font-medium text-[#0D4A2E] border border-[#0D4A2E]/30 hover:bg-[#F3F5F2] transition-colors cursor-pointer"
                    >
                      {t.utility.resetA11y}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Search Button */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex items-center gap-1.5 px-2.5 py-1 bg-white/10 hover:bg-white/20 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label={t.utility.search}
            >
              <Search className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden md:inline">{t.utility.search}</span>
            </button>

            {/* Admin Area Access */}
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="flex items-center gap-1.5 px-3 py-1 bg-[#B48A3E] hover:bg-[#9A742C] text-[#0A1F15] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
            >
              <Lock className="w-3.5 h-3.5 text-[#0A1F15]" aria-hidden="true" />
              <span>{t.utility.adminArea}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Institutional Masthead & Horizontal Navigation */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-6 py-3.5">
          {/* Left: Official Emblem + Brand Title */}
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-3.5 text-start group cursor-pointer shrink-0"
          >
            <div className="w-12 h-12 sm:w-14 sm:h-14 border border-[#D9DDD8] bg-white p-1 shrink-0 overflow-hidden">
              <PortalImage
                src={PORTAL_IMAGES.crestSeal}
                alt="Official Emblem of the Ostotch Government"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="font-display text-base sm:text-lg font-bold tracking-tight text-[#0D4A2E] leading-tight whitespace-nowrap">
                {t.brandName}
              </div>
              <div className="text-[11px] font-medium tracking-[0.12em] text-[#6B736C] mt-0.5 whitespace-nowrap">
                {t.brandSubtitle}
              </div>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav
            className="hidden xl:flex items-center gap-5 text-[14px] font-medium"
            aria-label="Primary Government Navigation"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`py-2 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[#991B1B] text-[#0D4A2E] font-semibold'
                      : 'border-transparent text-[#2B332D] hover:text-[#0D4A2E] hover:border-[#B48A3E]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Tablet / Mobile Navigation Toggle */}
          <div className="flex xl:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3 py-2 border border-[#CFD5CE] text-[#141A16] hover:bg-[#F5F6F4] transition-colors cursor-pointer"
              aria-expanded={mobileMenuOpen}
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
              <span className="text-sm font-medium hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>

        {/* Tablet secondary bar (lg to xl) */}
        <nav
          className="hidden lg:flex xl:hidden items-center gap-5 border-t border-[#ECEEEB] py-2.5 text-[13px] font-medium overflow-x-auto"
          aria-label="Primary Government Navigation"
        >
          {navItems.map((item) => {
            const active = isActive(item.path);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[#991B1B] text-[#0D4A2E] font-semibold'
                    : 'border-transparent text-[#2B332D] hover:text-[#0D4A2E]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#F8F8F6] border-t border-[#D9DDD8]">
          <nav
            className="max-w-[1280px] mx-auto px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-1"
            aria-label="Mobile Navigation"
          >
            {navItems.map((item) => {
              const active = isActive(item.path);
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`text-start px-3 py-3 text-sm font-medium border-b border-[#E5E8E4] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#0D4A2E] text-white'
                      : 'text-[#141A16] hover:bg-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </header>
  );
};
