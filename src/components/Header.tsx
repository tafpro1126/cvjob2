import { useEffect, useRef, useState, MouseEvent as ReactMouseEvent } from 'react';
import { PERSONAL_INFO } from '../data/portfolioData.ts';
import { ActiveNavSection } from '../utils/storage.ts';
import { ChevronDown, ChevronRight, Home, Menu, Moon, Sun, X } from 'lucide-react';

interface HeaderProps {
  activeNav: ActiveNavSection;
  onNavigate: (sectionId: string, scrollToTop?: boolean) => void;
  onOpenContact: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ activeNav, onNavigate, onOpenContact, isDark, onToggleTheme }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'stage' | 'digital' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const hoverOpenTimerRef = useRef<number | null>(null);
  const hoverCloseTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
      if (hoverOpenTimerRef.current) window.clearTimeout(hoverOpenTimerRef.current);
      if (hoverCloseTimerRef.current) window.clearTimeout(hoverCloseTimerRef.current);
    };
  }, []);

  const clearHoverTimers = () => {
    if (hoverOpenTimerRef.current) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (hoverCloseTimerRef.current) {
      window.clearTimeout(hoverCloseTimerRef.current);
      hoverCloseTimerRef.current = null;
    }
  };

  const handleMouseEnterNav = (menu: 'stage' | 'digital') => {
    clearHoverTimers();
    hoverOpenTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(menu);
    }, 150);
  };

  const handleMouseLeaveNav = () => {
    clearHoverTimers();
    hoverCloseTimerRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 180);
  };

  const handleAnchorClick = (
    e: ReactMouseEvent<HTMLAnchorElement>,
    sectionId: string,
    scrollToTop = false
  ) => {
    e.preventDefault();
    clearHoverTimers();
    setOpenDropdown(null);
    setMobileMenuOpen(false);
    onNavigate(sectionId, scrollToTop);
  };

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 w-full site-header ${scrolled ? 'scrolled' : ''}`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-2 lg:gap-6">
        
        {/* Left: Monogram Brand Logo (Light/Dark) */}
        <a
          href="#home"
          aria-label={`Accueil — ${PERSONAL_INFO.name}`}
          onClick={(e) => handleAnchorClick(e, 'home', true)}
          className="inline-flex items-center min-h-[44px] py-1 shrink-0 rounded-[6px] focus-visible:outline-none"
        >
          <img
            src={isDark ? '/brand/logo-dark.png' : '/brand/logo-light.png'}
            alt={PERSONAL_INFO.name}
            width={391}
            height={287}
            className="h-8 sm:h-9 lg:h-10 w-auto object-contain select-none transition-transform duration-200 hover:scale-[1.03]"
          />
        </a>

        {/* Center: Same-page Anchor Links + Existing Dropdowns (Desktop md+) */}
        <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-3 lg:gap-7">

          {/* Home link */}
          <div className="relative py-2 flex items-center">
            <div className="relative inline-flex items-center pb-1.5">
              <a
                href="#home"
                aria-current={activeNav === 'home' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'home', true)}
                className={`inline-flex items-center gap-1.5 text-[13.5px] lg:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  activeNav === 'home'
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Home className="w-3.5 h-3.5 lg:w-4 lg:h-4" aria-hidden="true" />
                <span>Home</span>
              </a>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                  activeNav === 'home' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </div>
          </div>

          {/* Profil & Stage (#stage) */}
          <div
            className="relative py-2 flex items-center"
            onMouseEnter={() => handleMouseEnterNav('stage')}
            onMouseLeave={handleMouseLeaveNav}
          >
            <div className="relative inline-flex items-center gap-0.5 lg:gap-1 pb-1.5">
              <a
                href="#stage"
                aria-current={activeNav === 'stage' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'stage')}
                className={`text-[13.5px] lg:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  activeNav === 'stage'
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Profil &amp; Stage
              </a>
              <button
                type="button"
                aria-expanded={openDropdown === 'stage'}
                aria-controls="dropdown-stage"
                aria-label="Afficher le sous-menu Profil & Stage"
                onClick={() => {
                  clearHoverTimers();
                  setOpenDropdown(openDropdown === 'stage' ? null : 'stage');
                }}
                className={`p-1 rounded-[4px] cursor-pointer transition-colors duration-150 ${
                  activeNav === 'stage'
                    ? 'text-[var(--ink)] hover:bg-[var(--surface)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                }`}
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openDropdown === 'stage' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                  activeNav === 'stage' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </div>

            {openDropdown === 'stage' && (
              <div
                id="dropdown-stage"
                className="dropdown-panel absolute left-0 top-full mt-1 w-64 p-2 z-50"
              >
                <a
                  href="#a-propos"
                  onClick={(e) => handleAnchorClick(e, 'a-propos')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Profil &amp; Objectif</div>
                  <div className="text-[12px] text-[var(--muted)]">Stage de 3 à 6 mois à Brazzaville</div>
                </a>
                <a
                  href="#competences"
                  onClick={(e) => handleAnchorClick(e, 'competences')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Mes bases &amp; compétences</div>
                  <div className="text-[12px] text-[var(--muted)]">Notions, bases et outils bureautiques</div>
                </a>
                <a
                  href="#exemples"
                  onClick={(e) => handleAnchorClick(e, 'exemples')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Exemples fictifs</div>
                  <div className="text-[12px] text-[var(--muted)]">Recouvrement, commerce, comptabilité, management</div>
                </a>
                <a
                  href="#parcours"
                  onClick={(e) => handleAnchorClick(e, 'parcours')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Parcours</div>
                  <div className="text-[12px] text-[var(--muted)]">ESGAE, ULC, DAS 1 &amp; 2, Masterclass 4 h</div>
                </a>
              </div>
            )}
          </div>

          {/* Digital Web (#digital) */}
          <div
            className="relative py-2 flex items-center"
            onMouseEnter={() => handleMouseEnterNav('digital')}
            onMouseLeave={handleMouseLeaveNav}
          >
            <div className="relative inline-flex items-center gap-0.5 lg:gap-1 pb-1.5">
              <a
                href="#digital"
                aria-current={activeNav === 'digital' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'digital')}
                className={`text-[13.5px] lg:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  activeNav === 'digital'
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Digital Web
              </a>
              <button
                type="button"
                aria-expanded={openDropdown === 'digital'}
                aria-controls="dropdown-digital"
                aria-label="Afficher le sous-menu Digital Web"
                onClick={() => {
                  clearHoverTimers();
                  setOpenDropdown(openDropdown === 'digital' ? null : 'digital');
                }}
                className={`p-1 rounded-[4px] cursor-pointer transition-colors duration-150 ${
                  activeNav === 'digital'
                    ? 'text-[var(--ink)] hover:bg-[var(--surface)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)]'
                }`}
              >
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openDropdown === 'digital' ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                  activeNav === 'digital' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </div>

            {openDropdown === 'digital' && (
              <div
                id="dropdown-digital"
                className="dropdown-panel absolute left-0 top-full mt-1 w-64 p-2 z-50"
              >
                <a
                  href="#projets"
                  onClick={(e) => handleAnchorClick(e, 'projets')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Mes projets numériques</div>
                  <div className="text-[12px] text-[var(--muted)]">n8n, Zapier, Facebook Ads, web + IA</div>
                </a>
                <a
                  href="#devis"
                  onClick={(e) => handleAnchorClick(e, 'devis')}
                  className="w-full text-left px-3 py-2.5 rounded-[6px] hover:bg-[var(--surface)] transition-colors cursor-pointer block"
                >
                  <div className="text-[14px] font-medium text-[var(--ink)]">Un petit besoin ?</div>
                  <div className="text-[12px] text-[var(--muted)]">Formulaire simple WhatsApp &amp; e-mail</div>
                </a>
              </div>
            )}
          </div>

          {/* Contact anchor link (#contact) */}
          <div className="relative py-2 flex items-center">
            <div className="relative inline-flex items-center pb-1.5">
              <a
                href="#contact"
                aria-current={activeNav === 'contact' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'contact')}
                className={`text-[13.5px] lg:text-[15px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 ${
                  activeNav === 'contact'
                    ? 'text-[var(--ink)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                Contact
              </a>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                  activeNav === 'contact' ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </div>
          </div>

        </nav>

        {/* Right: Theme Icon + Secondary "Mon CV" + Primary "Me contacter" (Desktop md+) */}
        <div className="hidden md:flex items-center gap-1.5 lg:gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
            title={isDark ? 'Thème clair' : 'Thème sombre'}
            className="w-[38px] h-[38px] lg:w-[44px] lg:h-[44px] rounded-[6px] border border-[var(--hairline)] bg-[var(--surface-elevated)] hover:bg-[var(--surface)] text-[var(--ink)] flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
          <a
            href={PERSONAL_INFO.cvDownloadUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary !h-[38px] lg:!h-[44px] !px-2.5 lg:!px-[18px] !text-[13px] lg:!text-[15px]"
          >
            Mon CV
          </a>
          <button
            type="button"
            onClick={onOpenContact}
            className="btn-primary !h-[38px] lg:!h-[44px] !px-3 lg:!px-[20px] !text-[13px] lg:!text-[15px] group"
          >
            <span>Me contacter</span>
            <ChevronRight className="w-3.5 h-3.5 lg:w-4 lg:h-4 chevron-slide" aria-hidden="true" />
          </button>
        </div>

        {/* Mobile Actions: Theme Icon + Menu Trigger (< 768px) */}
        <div className="flex md:hidden items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Passer au thème clair' : 'Passer au thème sombre'}
            title={isDark ? 'Thème clair' : 'Thème sombre'}
            className="w-11 h-11 rounded-[6px] flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            {isDark ? <Sun className="w-4 h-4" aria-hidden="true" /> : <Moon className="w-4 h-4" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-fullscreen-menu"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="w-11 h-11 rounded-[6px] flex items-center justify-center text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

      </div>

      {/* Fullscreen Mobile Navigation Panel (< 768px) */}
      {mobileMenuOpen && (
        <nav
          id="mobile-fullscreen-menu"
          aria-label="Menu mobile"
          className="md:hidden fixed inset-0 top-18 min-h-[calc(100dvh-4.5rem)] z-50 bg-[var(--bg)] flex flex-col justify-between p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] overflow-y-auto"
        >
          <div className="space-y-8">
            <div className="pb-4 border-b border-[var(--hairline)]">
              <a
                href="#home"
                aria-current={activeNav === 'home' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'home', true)}
                className={`inline-flex items-center gap-2.5 w-full text-left py-2 text-[18px] font-medium cursor-pointer ${
                  activeNav === 'home' ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                }`}
              >
                <Home className="w-5 h-5" aria-hidden="true" />
                <span>Home</span>
              </a>
            </div>

            <div className="space-y-3">
              <a
                href="#stage"
                aria-current={activeNav === 'stage' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'stage')}
                className={`block text-[12px] font-medium uppercase tracking-wider ${
                  activeNav === 'stage' ? 'text-[var(--accent)]' : 'text-[var(--subtle)]'
                }`}
              >
                Profil &amp; Stage
              </a>
              <div className="space-y-1">
                <a
                  href="#a-propos"
                  onClick={(e) => handleAnchorClick(e, 'a-propos')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Profil &amp; Objectif
                </a>
                <a
                  href="#competences"
                  onClick={(e) => handleAnchorClick(e, 'competences')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Mes bases &amp; compétences
                </a>
                <a
                  href="#exemples"
                  onClick={(e) => handleAnchorClick(e, 'exemples')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Exemples fictifs
                </a>
                <a
                  href="#parcours"
                  onClick={(e) => handleAnchorClick(e, 'parcours')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Parcours
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--hairline)] space-y-3">
              <a
                href="#digital"
                aria-current={activeNav === 'digital' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'digital')}
                className={`block text-[12px] font-medium uppercase tracking-wider ${
                  activeNav === 'digital' ? 'text-[var(--accent)]' : 'text-[var(--subtle)]'
                }`}
              >
                Digital Web
              </a>
              <div className="space-y-1">
                <a
                  href="#projets"
                  onClick={(e) => handleAnchorClick(e, 'projets')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Mes projets numériques
                </a>
                <a
                  href="#devis"
                  onClick={(e) => handleAnchorClick(e, 'devis')}
                  className="block w-full text-left py-2.5 text-[18px] font-medium text-[var(--ink)] cursor-pointer"
                >
                  Un petit besoin ?
                </a>
              </div>
            </div>

            <div className="pt-6 border-t border-[var(--hairline)]">
              <a
                href="#contact"
                aria-current={activeNav === 'contact' ? 'true' : undefined}
                onClick={(e) => handleAnchorClick(e, 'contact')}
                className={`block w-full text-left py-2.5 text-[18px] font-medium cursor-pointer ${
                  activeNav === 'contact' ? 'text-[var(--accent)]' : 'text-[var(--ink)]'
                }`}
              >
                Contact
              </a>
            </div>
          </div>

          {/* Bottom Action Buttons */}
          <div className="pt-8 border-t border-[var(--hairline)] grid grid-cols-2 gap-3">
            <a
              href={PERSONAL_INFO.cvDownloadUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary w-full"
            >
              Mon CV
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="btn-primary w-full group"
            >
              <span>Me contacter</span>
              <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
