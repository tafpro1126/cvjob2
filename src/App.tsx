import { useEffect, useState } from 'react';
import { ActiveTab } from './types.ts';
import { Header } from './components/Header.tsx';
import { Hero } from './components/Hero.tsx';
import { ProfileStageTab } from './components/ProfileStageTab.tsx';
import { DigitalWebTab } from './components/DigitalWebTab.tsx';
import { ContactModal } from './components/ContactModal.tsx';
import { CookieBanner, CookiePreferencesModal } from './components/CookieConsent.tsx';
import { LegalModal } from './components/LegalModals.tsx';
import { PERSONAL_INFO } from './data/portfolioData.ts';
import {
  CookiePreferences,
  LegalDocType,
  readCookiePreferences,
  readSavedTheme,
  resolveInitialTab,
  resolveLegalHash,
  saveCookiePreferences,
  saveThemePreference,
} from './utils/storage.ts';
import { ChevronRight, Mail, MapPin, Phone } from 'lucide-react';
import { buildQuickContactLinks } from './utils/contactMessages.ts';

export type NavSection = 'home' | 'stage' | 'digital';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('stage');
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [isDark, setIsDark] = useState<boolean>(false);

  // Modals & Consent states
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const [contactOrigin, setContactOrigin] = useState<ActiveTab>('stage');
  const [contactProjectTitle, setContactProjectTitle] = useState<string | undefined>(undefined);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences | null>(null);
  const [showCookieBanner, setShowCookieBanner] = useState<boolean>(false);
  const [isCookieModalOpen, setIsCookieModalOpen] = useState<boolean>(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(null);

  useEffect(() => {
    // 1. Theme initialization (saved preference or automatic OS prefers-color-scheme)
    const savedTheme = readSavedTheme();
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;

    const shouldUseDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
    setIsDark(shouldUseDark);
    document.documentElement.classList.toggle('dark', shouldUseDark);

    // 2. Cookie consent initialization
    const storedConsent = readCookiePreferences();
    setCookiePrefs(storedConsent);
    setShowCookieBanner(!storedConsent);

    // 3. Initial route & hash handler (?src=cv, #stage, #digital, #confidentialite, #cgu, #cookies, #mentions-legales)
    const syncRoute = () => {
      const legalDoc = resolveLegalHash(window.location.hash);
      if (legalDoc) {
        setActiveLegalDoc(legalDoc);
      }

      const resolvedTab = resolveInitialTab(window.location.search, window.location.hash);
      setActiveTab(resolvedTab);

      const cleanHash = window.location.hash.replace('#', '').toLowerCase();
      const staleDigitalHashes = ['digital', 'projets', 'services', 'devis'];

      if (resolvedTab === 'digital') {
        setActiveNav('digital');
      } else if (staleDigitalHashes.includes(cleanHash)) {
        // Nettoie tout ancien hash Digital Web pour garantir l’arrivée sur Home + Profil & Stage
        setActiveNav('home');
        try {
          window.history.replaceState(null, '', '#home');
        } catch {
          // Ignore history restriction
        }
      } else if (cleanHash && !legalDoc && cleanHash !== 'home' && cleanHash !== 'stage') {
        setActiveNav('stage');
      } else if (cleanHash === 'stage') {
        setActiveNav('stage');
      } else {
        setActiveNav('home');
      }

      if (
        cleanHash &&
        !legalDoc &&
        cleanHash !== 'home' &&
        cleanHash !== 'stage' &&
        !staleDigitalHashes.includes(cleanHash)
      ) {
        window.setTimeout(() => {
          const el = document.getElementById(cleanHash);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    };

    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  // Automatically sync Home vs Profil & Stage underline as user scrolls between Hero and #tab-content-area
  const [navScrollLockUntil, setNavScrollLockUntil] = useState<number>(0);

  useEffect(() => {
    if (activeTab !== 'stage') return;
    const onScroll = () => {
      if (Date.now() < navScrollLockUntil) return;
      const contentEl = document.getElementById('tab-content-area');
      if (!contentEl) return;
      const rect = contentEl.getBoundingClientRect();
      // When tab content reaches upper viewport, highlight Profil & Stage; above it, highlight Home
      if (rect.top <= 180) {
        setActiveNav((prev) => (prev === 'stage' ? prev : 'stage'));
      } else {
        setActiveNav((prev) => (prev === 'home' ? prev : 'home'));
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [activeTab, navScrollLockUntil]);

  // Keep <link id="app-favicon"> synchronized with the active light/dark theme
  useEffect(() => {
    const fav = document.getElementById('app-favicon') as HTMLLinkElement | null;
    if (fav) {
      fav.href = isDark ? '/brand/favicon-dark.png' : '/brand/favicon-light.png';
    }
  }, [isDark]);

  const toggleDarkMode = () => {
    setIsDark((prev) => {
      const next = !prev;
      document.documentElement.classList.toggle('dark', next);
      saveThemePreference(next ? 'dark' : 'light');
      return next;
    });
  };

  const handleNavigate = (tab: ActiveTab, sectionId?: string, scrollToTop?: boolean) => {
    setNavScrollLockUntil(Date.now() + 700);
    setActiveTab(tab);

    if (scrollToTop) {
      setActiveNav('home');
      try {
        window.history.replaceState(null, '', '#home');
      } catch {
        window.location.hash = '#home';
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setActiveNav(tab);
    try {
      if (tab === 'stage') {
        const targetHash = sectionId ? `#${sectionId}` : '#stage';
        window.history.replaceState(null, '', targetHash);
      } else {
        // Ne pas figer #digital ou #projets dans l’URL afin de toujours revenir sur Home + Profil & Stage
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch {
      // Ignore history restriction
    }

    window.setTimeout(() => {
      const targetId = sectionId || 'tab-content-area';
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  };

  const handleAcceptAllCookies = () => {
    const saved = saveCookiePreferences(true);
    setCookiePrefs(saved);
    setShowCookieBanner(false);
    setIsCookieModalOpen(false);
  };

  const handleRejectAllCookies = () => {
    const saved = saveCookiePreferences(false);
    setCookiePrefs(saved);
    setShowCookieBanner(false);
    setIsCookieModalOpen(false);
  };

  const handleSaveCustomCookies = (analyticsEnabled: boolean) => {
    const saved = saveCookiePreferences(analyticsEnabled);
    setCookiePrefs(saved);
    setShowCookieBanner(false);
    setIsCookieModalOpen(false);
  };

  const openLegalDoc = (doc: LegalDocType) => {
    setActiveLegalDoc(doc);
    try {
      window.history.replaceState(null, '', `#${doc}`);
    } catch {
      // Ignore history restriction
    }
  };

  const openContactModal = (origin?: ActiveTab, projectTitle?: string) => {
    setContactOrigin(origin ?? activeTab);
    setContactProjectTitle(projectTitle);
    setIsContactOpen(true);
  };

  const footerQuickLinks = buildQuickContactLinks(activeTab);

  const closeLegalDoc = () => {
    setActiveLegalDoc(null);
    try {
      const safeHash = activeNav === 'home' || activeTab === 'digital' ? '#home' : '#stage';
      window.history.replaceState(null, '', safeHash);
    } catch {
      // Ignore history restriction
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex flex-col selection:bg-[var(--accent)] selection:text-white">
      
      {/* Single Sticky Navigation Header */}
      <Header
        activeNav={activeNav}
        onNavigate={handleNavigate}
        onOpenContact={() => openContactModal(activeTab)}
        isDark={isDark}
        onToggleTheme={toggleDarkMode}
      />

      {/* Main Content */}
      <main className="flex-1">
        <Hero
          onOpenContact={() => openContactModal('stage')}
          onNavigate={handleNavigate}
        />

        <div id="tab-content-area" className="scroll-mt-20 border-t border-[var(--hairline)]">
          {activeTab === 'stage' ? (
            <div id="stage">
              <ProfileStageTab onOpenContact={() => openContactModal('stage')} />
            </div>
          ) : (
            <div id="digital">
              <DigitalWebTab
                onOpenContact={(projectTitle) => openContactModal('digital', projectTitle)}
              />
            </div>
          )}
        </div>
      </main>

      {/* Structured Stripe-Inspired Footer */}
      <footer className="border-t border-[var(--hairline)] bg-[var(--surface)] pt-14 pb-12 text-[13px] text-[var(--muted)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[var(--hairline)]">
            <div className="md:col-span-5 space-y-4">
              <a
                href="#home"
                aria-label={`Accueil — ${PERSONAL_INFO.name}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate('stage', undefined, true);
                }}
                className="inline-flex items-center"
              >
                <img
                  src={isDark ? '/brand/logo-dark.png' : '/brand/logo-light.png'}
                  alt={PERSONAL_INFO.name}
                  width={391}
                  height={287}
                  className="h-9 w-auto object-contain select-none"
                />
              </a>
              <p className="text-[14px] text-[var(--muted)] leading-relaxed max-w-sm">
                Titulaire LPAE (ESGAE) · {PERSONAL_INFO.location} · Permis B (en cours). Disponible pour un stage de 3 à 6 mois en gestion, comptabilité, commerce ou recouvrement.
              </p>
              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => openContactModal(activeTab)}
                  className="btn-primary !h-[40px] !px-4 !text-[13px] group"
                >
                  <span>Me contacter</span>
                  <ChevronRight className="w-3.5 h-3.5 chevron-slide" aria-hidden="true" />
                </button>
                <a
                  href={PERSONAL_INFO.cvDownloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary !h-[40px] !px-4 !text-[13px]"
                >
                  Mon CV
                </a>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                Navigation
              </div>
              <ul className="space-y-2.5 text-[14px]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('stage', undefined, true)}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Accueil
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('stage', 'a-propos')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Profil &amp; Objectif
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('stage', 'parcours')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Parcours
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleNavigate('digital', 'projets')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Digital Web
                  </button>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--ink)]">
                Coordonnées directes
              </div>
              <ul className="space-y-3 text-[14px]">
                <li className="tnum flex items-center gap-2.5">
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="w-4 h-4 shrink-0 text-[#16A34A] dark:text-[#25D366]"
                    aria-hidden="true"
                  >
                    <path d="M12.031 2C6.508 2 2.028 6.479 2.028 12.002c0 1.763.46 3.484 1.335 5.002L2 22l5.118-1.341a9.96 9.96 0 0 0 4.913 1.29h.004c5.522 0 10.002-4.479 10.002-10.002C22.037 6.479 17.554 2 12.031 2zm5.825 14.212c-.244.688-1.425 1.318-1.969 1.399-.506.076-1.15.109-1.854-.115-.427-.136-.974-.318-1.674-.621-2.946-1.273-4.87-4.241-5.017-4.437-.147-.196-1.198-1.594-1.198-3.04s.758-2.156 1.028-2.45c.269-.294.588-.368.784-.368.196 0 .392.002.564.01.181.009.423-.069.662.505.244.588.833 2.033.906 2.18.074.147.123.319.025.515-.098.196-.147.319-.294.49-.147.171-.309.383-.441.514-.147.147-.3.307-.129.601.171.294.761 1.256 1.635 2.035 1.123 1.002 2.07 1.312 2.364 1.459.294.147.465.123.637-.074.172-.196.735-.857.931-1.151.196-.294.392-.245.662-.147.269.098 1.716.809 2.01.956.294.147.49.221.564.343.073.123.073.711-.171 1.399z" />
                  </svg>
                  <span>
                    <a
                      href={footerQuickLinks.whatsappUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[var(--ink)] font-medium hover:text-[var(--accent)] transition-colors"
                    >
                      {PERSONAL_INFO.phone1}
                    </a>
                    <span className="text-[var(--subtle)]"> · WhatsApp</span>
                  </span>
                </li>
                <li className="tnum flex items-center gap-2.5 text-[var(--muted)]">
                  <Phone className="w-4 h-4 text-[var(--subtle)] shrink-0" aria-hidden="true" />
                  <span>
                    <a
                      href={`tel:${PERSONAL_INFO.phone2.replace(/\s+/g, '')}`}
                      className="hover:text-[var(--ink)] transition-colors"
                    >
                      {PERSONAL_INFO.phone2}
                    </a>
                    <span className="text-[var(--subtle)]"> · Secondaire</span>
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[var(--subtle)] shrink-0" aria-hidden="true" />
                  <a
                    href={footerQuickLinks.mailtoUrl}
                    className="hover:text-[var(--ink)] transition-colors break-all"
                  >
                    {PERSONAL_INFO.email}
                  </a>
                </li>
                <li className="flex items-center gap-2.5 text-[var(--subtle)]">
                  <MapPin className="w-4 h-4 text-[var(--subtle)] shrink-0" aria-hidden="true" />
                  <span>{PERSONAL_INFO.location}, République du Congo</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="text-[var(--subtle)]">
              © 2026 {PERSONAL_INFO.name} · Édition : {PERSONAL_INFO.legalEditorName} · Hébergeur : Cloudflare, Inc.
            </div>

            <nav aria-label="Liens légaux et confidentialité" className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <a
                href="#mentions-legales"
                onClick={(e) => {
                  e.preventDefault();
                  openLegalDoc('mentions');
                }}
                className="hover:text-[var(--ink)] transition-colors"
              >
                Mentions légales
              </a>
              <a
                href="#confidentialite"
                onClick={(e) => {
                  e.preventDefault();
                  openLegalDoc('confidentialite');
                }}
                className="hover:text-[var(--ink)] transition-colors"
              >
                Politique de confidentialité
              </a>
              <a
                href="#cgu"
                onClick={(e) => {
                  e.preventDefault();
                  openLegalDoc('cgu');
                }}
                className="hover:text-[var(--ink)] transition-colors"
              >
                CGU
              </a>
              <a
                href="#cookies"
                onClick={(e) => {
                  e.preventDefault();
                  openLegalDoc('cookies');
                }}
                className="hover:text-[var(--ink)] transition-colors"
              >
                Politique cookies
              </a>
              <button
                type="button"
                onClick={() => setIsCookieModalOpen(true)}
                className="hover:text-[var(--ink)] transition-colors cursor-pointer font-medium text-[var(--ink)]"
              >
                Gérer mes cookies
              </button>
            </nav>
          </div>

        </div>
      </footer>

      {/* Cookie Banner & Customization Modal */}
      <CookieBanner
        visible={showCookieBanner}
        onAcceptAll={handleAcceptAllCookies}
        onRejectAll={handleRejectAllCookies}
        onOpenCustomize={() => setIsCookieModalOpen(true)}
      />

      <CookiePreferencesModal
        isOpen={isCookieModalOpen}
        currentPrefs={cookiePrefs}
        onClose={() => setIsCookieModalOpen(false)}
        onSave={handleSaveCustomCookies}
      />

      {/* Legal Modals (#confidentialite, #cgu, #cookies, #mentions-legales) */}
      <LegalModal
        activeDoc={activeLegalDoc}
        onClose={closeLegalDoc}
        onOpenCookiePrefs={() => setIsCookieModalOpen(true)}
      />

      {/* Contact Modal */}
      <ContactModal
        isOpen={isContactOpen}
        origin={contactOrigin}
        initialProjectTitle={contactProjectTitle}
        onClose={() => setIsContactOpen(false)}
      />

    </div>
  );
}
