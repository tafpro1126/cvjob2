export interface CookiePreferences {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

const CONSENT_KEY = 'mm_cookie_consent_v1';
const THEME_KEY = 'mm_theme_v1';

export function readCookiePreferences(): CookiePreferences | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed === 'object' && parsed !== null && typeof parsed.analytics === 'boolean') {
      return {
        essential: true,
        analytics: parsed.analytics,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCookiePreferences(analytics: boolean): CookiePreferences {
  const prefs: CookiePreferences = {
    essential: true,
    analytics,
    updatedAt: new Date().toISOString(),
  };
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(prefs));
    }
  } catch {
    // Ignore storage quota or private mode restrictions safely
  }
  return prefs;
}

export function readSavedTheme(): 'light' | 'dark' | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const val = window.localStorage.getItem(THEME_KEY);
    return val === 'dark' || val === 'light' ? val : null;
  } catch {
    return null;
  }
}

export function saveThemePreference(theme: 'light' | 'dark'): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(THEME_KEY, theme);
    }
  } catch {
    // Safe fallback
  }
}

const VALID_SECTION_ANCHORS = new Set([
  'home',
  'stage',
  'a-propos',
  'competences',
  'objectifs-stage',
  'exemples',
  'parcours',
  'digital',
  'passerelle',
  'projets',
  'devis',
  'contact',
]);

/**
 * La racine (« / », avec ou sans paramètres dont ?src=cv) ouvre toujours la Home en haut.
 * Seule une ancre explicite valide dans le hash (#stage, #digital, #projets, #contact, etc.)
 * déclenche un défilement vers la section correspondante.
 */
export function resolveInitialAnchor(_search: string, hash: string): string | null {
  const cleanHash = (hash || '').replace(/^#/, '').trim().toLowerCase();
  if (!cleanHash || cleanHash === 'home') {
    return null;
  }
  return VALID_SECTION_ANCHORS.has(cleanHash) ? cleanHash : null;
}

export function hasCvVisitParam(search: string): boolean {
  const params = new URLSearchParams(search || '');
  return params.get('src') === 'cv';
}

export type ActivePage = 'home' | 'digital';

export type ActiveNavSection = 'home' | 'stage' | 'digital' | 'contact';

export interface SectionPosition {
  id: ActiveNavSection;
  top: number;
}

const DIGITAL_ANCHORS = new Set(['digital', 'passerelle', 'projets', 'devis']);

export function resolvePageForAnchor(
  anchorId: string | null,
  currentPage: ActivePage = 'home'
): ActivePage {
  if (!anchorId) return 'home';
  if (anchorId === 'contact') return currentPage;
  return DIGITAL_ANCHORS.has(anchorId) ? 'digital' : 'home';
}

export function resolveActiveNavSection(
  sections: SectionPosition[],
  scrollY: number,
  innerHeight: number,
  scrollHeight: number,
  headerOffset = 96,
  defaultSection: ActiveNavSection = 'home'
): ActiveNavSection {
  if (scrollY <= 40) {
    return defaultSection;
  }
  if (scrollHeight > innerHeight && scrollY + innerHeight >= scrollHeight - 80) {
    return 'contact';
  }
  let current: ActiveNavSection = defaultSection;
  for (const sec of sections) {
    if (sec.top <= headerOffset) {
      current = sec.id;
    }
  }
  return current;
}

export type LegalDocType = 'confidentialite' | 'cgu' | 'cookies' | 'mentions';

export function resolveLegalHash(hash: string): LegalDocType | null {
  const h = (hash || '').toLowerCase();
  if (h === '#confidentialite') return 'confidentialite';
  if (h === '#cgu') return 'cgu';
  if (h === '#cookies') return 'cookies';
  if (h === '#mentions' || h === '#mentions-legales') return 'mentions';
  return null;
}

export function isNotFoundRoute(pathname: string, hash: string): boolean {
  const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
  if (cleanPath !== '/' && cleanPath !== '/index.html') {
    return true;
  }
  if ((hash || '').toLowerCase() === '#404') {
    return true;
  }
  return false;
}
