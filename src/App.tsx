import { useEffect, useRef, useState, MouseEvent as ReactMouseEvent } from 'react';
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
  ActiveNavSection,
  ActivePage,
  CookiePreferences,
  LegalDocType,
  hasCvVisitParam,
  readCookiePreferences,
  readSavedTheme,
  resolveActiveNavSection,
  resolveInitialAnchor,
  resolveLegalHash,
  resolvePageForAnchor,
  saveCookiePreferences,
  saveThemePreference,
} from './utils/storage.ts';
import { ChevronRight, Mail, MapPin, Phone } from 'lucide-react';
import { buildQuickContactLinks } from './utils/contactMessages.ts';

function getScrollBehavior(): ScrollBehavior {
  if (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return 'auto';
  }
  return 'smooth';
}

function getSectionOrigin(section: ActiveNavSection): ActiveTab {
  return section === 'digital' ? 'digital' : 'stage';
}

function mapAnchorToNavSection(anchorId: string | null): ActiveNavSection {
  if (!anchorId || anchorId === 'home') return 'home';
  if (anchorId === 'digital' || anchorId === 'passerelle' || anchorId === 'projets' || anchorId === 'devis') {
    return 'digital';
  }
  if (anchorId === 'contact') return 'contact';
  return 'stage';
}

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [activeNav, setActiveNav] = useState<ActiveNavSection>('home');
  const [isDark, setIsDark] = useState<boolean>(false);

  // Modals & Consent states
  const [isContactOpen, setIsContactOpen] = useState<boolean>(false);
  const [contactOrigin, setContactOrigin] = useState<ActiveTab>('stage');
  const [contactProjectTitle, setContactProjectTitle] = useState<string | undefined>(undefined);
  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences | null>(null);
  const [showCookieBanner, setShowCookieBanner] = useState<boolean>(false);
  const [isCookieModalOpen, setIsCookieModalOpen] = useState<boolean>(false);
  const [activeLegalDoc, setActiveLegalDoc] = useState<LegalDocType | null>(null);

  const navScrollLockUntilRef = useRef<number>(0);
  const activePageRef = useRef<ActivePage>('home');
  activePageRef.current = activePage;
  const pendingScrollRef = useRef<{ anchor: string | null; instant: boolean } | null>(null);

  const jumpToAnchorInstant = (anchorId: string) => {
    const performJump = () => {
      const el = document.getElementById(anchorId);
      if (!el) return;
      const htmlEl = document.documentElement;
      const prevInlineBehavior = htmlEl.style.scrollBehavior;
      htmlEl.style.scrollBehavior = 'auto';
      const headerHeight = document.querySelector('header')?.getBoundingClientRect().height ?? 72;
      const targetTop = Math.max(
        0,
        Math.round(el.getBoundingClientRect().top + window.scrollY - headerHeight)
      );
      window.scrollTo({ top: targetTop, behavior: 'instant' as ScrollBehavior });
      window.requestAnimationFrame(() => {
        htmlEl.style.scrollBehavior = prevInlineBehavior;
      });
    };

    window.requestAnimationFrame(performJump);
    window.setTimeout(performJump, 120);
    window.setTimeout(performJump, 320);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(performJump).catch(() => {});
    }
  };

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

    // 3. Preserve ?src=cv visit tracking without redirecting away from top of Home
    if (hasCvVisitParam(window.location.search)) {
      document.documentElement.dataset.visitSource = 'cv';
    } else {
      delete document.documentElement.dataset.visitSource;
    }

    // 4. Initial route & explicit hash anchor handler
    const syncRoute = (isInitialLoad = false) => {
      const legalDoc = resolveLegalHash(window.location.hash);
      if (legalDoc) {
        setActiveLegalDoc(legalDoc);
        return;
      }

      const targetAnchor = resolveInitialAnchor(window.location.search, window.location.hash);
      if (!targetAnchor) {
        setActivePage('home');
        setActiveNav('home');
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      const targetPage = resolvePageForAnchor(targetAnchor, activePageRef.current);
      const targetSection = mapAnchorToNavSection(targetAnchor);
      const isPageTop = targetAnchor === 'home' || targetAnchor === 'digital';
      const useInstant = isInitialLoad || getScrollBehavior() === 'auto';

      navScrollLockUntilRef.current = Date.now() + 1400;
      setActiveNav(targetSection);

      if (targetPage !== activePageRef.current) {
        pendingScrollRef.current = {
          anchor: isPageTop ? null : targetAnchor,
          instant: isPageTop || useInstant,
        };
        setActivePage(targetPage);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        return;
      }

      if (isPageTop) {
        window.scrollTo({ top: 0, behavior: useInstant ? ('instant' as ScrollBehavior) : getScrollBehavior() });
        return;
      }

      if (useInstant) {
        jumpToAnchorInstant(targetAnchor);
      } else {
        window.setTimeout(() => {
          const el = document.getElementById(targetAnchor);
          if (el) {
            el.scrollIntoView({
              behavior: getScrollBehavior(),
              block: 'start',
            });
          }
        }, 60);
      }
    };

    syncRoute(true);
    const onHashChange = () => syncRoute(false);
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Scroll to pending anchor after switching between Home and Digital Web pages
  useEffect(() => {
    const pending = pendingScrollRef.current;
    if (!pending) return;
    pendingScrollRef.current = null;

    if (!pending.anchor) {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    if (pending.instant) {
      jumpToAnchorInstant(pending.anchor);
    } else {
      const anchor = pending.anchor;
      window.requestAnimationFrame(() => {
        const el = document.getElementById(anchor);
        if (el) {
          el.scrollIntoView({ behavior: getScrollBehavior(), block: 'start' });
        }
      });
    }
  }, [activePage]);

  // Synchronize active navigation link with visible section via IntersectionObserver + boundary fallback
  useEffect(() => {
    const sectionIds: ActiveNavSection[] =
      activePage === 'digital' ? ['digital', 'contact'] : ['home', 'stage', 'contact'];
    const defaultSection: ActiveNavSection = activePage === 'digital' ? 'digital' : 'home';

    const updateActiveFromPositions = () => {
      if (Date.now() < navScrollLockUntilRef.current) return;
      const positions = sectionIds
        .map((id) => {
          const el = document.getElementById(id);
          return el ? { id, top: el.getBoundingClientRect().top } : null;
        })
        .filter((item): item is { id: ActiveNavSection; top: number } => item !== null);

      if (positions.length === 0) return;

      const nextNav = resolveActiveNavSection(
        positions,
        window.scrollY,
        window.innerHeight,
        document.documentElement.scrollHeight,
        120,
        defaultSection
      );
      setActiveNav((prev) => (prev === nextNav ? prev : nextNav));
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            () => {
              updateActiveFromPositions();
            },
            {
              root: null,
              rootMargin: '-72px 0px -35% 0px',
              threshold: [0, 0.05, 0.25],
            }
          )
        : null;

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el && observer) observer.observe(el);
    });

    window.addEventListener('scroll', updateActiveFromPositions, { passive: true });
    updateActiveFromPositions();

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener('scroll', updateActiveFromPositions);
    };
  }, [activePage]);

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

  const handleNavigate = (sectionId: string, scrollToTop = false) => {
    navScrollLockUntilRef.current = Date.now() + 1400;
    const behavior = getScrollBehavior();
    const targetPage = resolvePageForAnchor(sectionId, activePage);
    const isPageTop = scrollToTop || sectionId === 'home' || sectionId === 'digital';

    setActiveNav(mapAnchorToNavSection(sectionId));
    try {
      window.history.replaceState(null, '', `#${sectionId}`);
    } catch {
      window.location.hash = `#${sectionId}`;
    }

    if (targetPage !== activePage) {
      pendingScrollRef.current = {
        anchor: isPageTop ? null : sectionId,
        instant: isPageTop || behavior === 'auto',
      };
      setActivePage(targetPage);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    if (isPageTop) {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior, block: 'start' });
    }
  };

  const handleFooterAnchorClick = (
    e: ReactMouseEvent<HTMLAnchorElement>,
    sectionId: string,
    scrollToTop = false
  ) => {
    e.preventDefault();
    handleNavigate(sectionId, scrollToTop);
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
    setContactOrigin(origin ?? getSectionOrigin(activeNav));
    setContactProjectTitle(projectTitle);
    setIsContactOpen(true);
  };

  const currentOrigin = activePage === 'digital' ? 'digital' : getSectionOrigin(activeNav);
  const quickLinksCurrent = buildQuickContactLinks(currentOrigin);

  const closeLegalDoc = () => {
    setActiveLegalDoc(null);
    try {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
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
        onOpenContact={() => openContactModal(currentOrigin)}
        isDark={isDark}
        onToggleTheme={toggleDarkMode}
      />

      <main className="flex-1">
        {activePage === 'home' ? (
          <>
            {/* a) Hero */}
            <Hero
              onOpenContact={() => openContactModal('stage')}
              onNavigate={handleNavigate}
            />

            {/* b) Section Profil & Stage (id="stage") */}
            <div id="stage" className="scroll-mt-18 border-t border-[var(--hairline)]">
              <ProfileStageTab onOpenContact={() => openContactModal('stage')} />

              {/* Lien vers la page Digital Web */}
              <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 lg:pb-20">
                <div className="rounded-[10px] border border-[var(--hairline)] bg-[var(--surface)]/75 px-6 py-6 sm:px-8 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-[16px] sm:text-[17px] font-medium text-[var(--ink)]">
                    Et côté numérique…
                  </p>
                  <a
                    href="#digital"
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate('digital');
                    }}
                    className="btn-secondary group self-start sm:self-auto"
                  >
                    <span>Ouvrir la page Digital Web</span>
                    <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </>
        ) : (
          /* Page dédiée Digital Web (hors de Home) */
          <div id="digital" className="scroll-mt-18">
            <DigitalWebTab
              onOpenContact={(projectTitle) => openContactModal('digital', projectTitle)}
              onBackHome={() => handleNavigate('home', true)}
            />
          </div>
        )}

        {/* Section Contact (id="contact") avant le pied de page */}
        <section
          id="contact"
          className="scroll-mt-18 border-t border-[var(--hairline)] bg-[var(--surface)]/45 py-16 sm:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="rounded-[12px] border border-[var(--hairline)] bg-[var(--surface-elevated)] p-6 sm:p-10 shadow-[var(--card-shadow)] flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="space-y-3 max-w-xl">
                <div className="text-[13px] font-medium text-[var(--accent)]">
                  Contact direct
                </div>
                <h2 className="text-[28px] sm:text-[32px] font-light text-[var(--ink)] tracking-[-0.02em] leading-[1.15]">
                  Me contacter
                </h2>
                <p className="text-[15px] text-[var(--muted)] leading-relaxed">
                  Titulaire LPAE (ESGAE) · {PERSONAL_INFO.location} · {PERSONAL_INFO.driverLicense}. Disponible pour un stage de 3 à 6 mois en gestion, comptabilité, commerce ou recouvrement.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center gap-3 shrink-0">
                <a
                  href={quickLinksCurrent.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary tnum"
                >
                  WhatsApp · {PERSONAL_INFO.phone1}
                </a>
                <a
                  href={quickLinksCurrent.mailtoUrl}
                  className="btn-secondary"
                >
                  E-mail
                </a>
                <button
                  type="button"
                  onClick={() => openContactModal(currentOrigin)}
                  className="btn-primary group"
                >
                  <span>Écrire un message</span>
                  <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Structured Footer */}
      <footer className="border-t border-[var(--hairline)] bg-[var(--surface)] pt-14 pb-12 text-[13px] text-[var(--muted)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[var(--hairline)]">
            <div className="md:col-span-5 space-y-4">
              <a
                href="#home"
                aria-label={`Accueil — ${PERSONAL_INFO.name}`}
                onClick={(e) => handleFooterAnchorClick(e, 'home', true)}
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
                  onClick={() => openContactModal(currentOrigin)}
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
                  <a
                    href="#home"
                    onClick={(e) => handleFooterAnchorClick(e, 'home', true)}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Accueil
                  </a>
                </li>
                <li>
                  <a
                    href="#a-propos"
                    onClick={(e) => handleFooterAnchorClick(e, 'a-propos')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Profil &amp; Objectif
                  </a>
                </li>
                <li>
                  <a
                    href="#parcours"
                    onClick={(e) => handleFooterAnchorClick(e, 'parcours')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Parcours
                  </a>
                </li>
                <li>
                  <a
                    href="#digital"
                    onClick={(e) => handleFooterAnchorClick(e, 'digital')}
                    className="hover:text-[var(--ink)] transition-colors cursor-pointer"
                  >
                    Digital Web
                  </a>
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
                      href={quickLinksCurrent.whatsappUrl}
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
                    href={quickLinksCurrent.mailtoUrl}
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
              © 2026 {PERSONAL_INFO.legalEditorName} · Hébergeur : Cloudflare, Inc.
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
        onOpenCookiePolicy={() => openLegalDoc('cookies')}
      />

      <CookiePreferencesModal
        isOpen={isCookieModalOpen}
        currentPrefs={cookiePrefs}
        onClose={() => setIsCookieModalOpen(false)}
        onSave={handleSaveCustomCookies}
        onOpenCookiePolicy={() => openLegalDoc('cookies')}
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
