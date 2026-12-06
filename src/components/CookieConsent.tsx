import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { CookiePreferences } from '../utils/storage.ts';

interface CookieBannerProps {
  visible: boolean;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onOpenCustomize: () => void;
  onOpenCookiePolicy?: () => void;
}

export function CookieBanner({
  visible,
  onAcceptAll,
  onRejectAll,
  onOpenCustomize,
  onOpenCookiePolicy,
}: CookieBannerProps) {
  if (!visible) return null;

  return (
    <aside
      role="region"
      aria-label="Bannière de gestion des cookies"
      className="fixed bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 z-50 max-w-4xl mx-auto rounded-[8px] bg-[var(--surface-elevated)] shadow-[0_18px_40px_rgba(10,37,64,0.16)] border border-[var(--hairline)] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4"
    >
      <div className="space-y-1 max-w-xl">
        <p className="text-[13px] sm:text-[14px] font-medium text-[var(--ink)]">
          Gestion des cookies et préférences
        </p>
        <p className="text-[12px] sm:text-[13px] text-[var(--muted)] leading-snug sm:leading-relaxed">
          Ce site utilise uniquement un stockage local essentiel (thème clair/sombre et mémorisation de votre choix). Aucune mesure d’audience n’est activée sans votre accord.{' '}
          {onOpenCookiePolicy && (
            <button
              type="button"
              onClick={onOpenCookiePolicy}
              className="text-[var(--accent)] underline hover:opacity-85 cursor-pointer font-medium"
            >
              Politique cookies
            </button>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenCustomize}
          className="btn-secondary !h-[38px] sm:!h-[42px] !px-3 sm:!px-4 !text-[12.5px] sm:!text-[13.5px]"
        >
          Personnaliser
        </button>
        <button
          type="button"
          onClick={onRejectAll}
          className="btn-secondary !h-[38px] sm:!h-[42px] !px-3 sm:!px-4 !text-[12.5px] sm:!text-[13.5px]"
        >
          Tout refuser
        </button>
        <button
          type="button"
          onClick={onAcceptAll}
          className="btn-primary !h-[38px] sm:!h-[42px] !px-3.5 sm:!px-4 !text-[12.5px] sm:!text-[13.5px]"
        >
          Tout accepter
        </button>
      </div>
    </aside>
  );
}

interface CookiePreferencesModalProps {
  isOpen: boolean;
  currentPrefs: CookiePreferences | null;
  onClose: () => void;
  onSave: (analyticsEnabled: boolean) => void;
  onOpenCookiePolicy?: () => void;
}

export function CookiePreferencesModal({
  isOpen,
  currentPrefs,
  onClose,
  onSave,
  onOpenCookiePolicy,
}: CookiePreferencesModalProps) {
  const [analytics, setAnalytics] = useState<boolean>(currentPrefs?.analytics ?? false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setAnalytics(currentPrefs?.analytics ?? false);
  }, [currentPrefs, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const container = dialogRef.current;
    if (container) {
      const firstFocusable = container.querySelector<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      firstFocusable?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute('disabled'));
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      prevFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cookie-prefs-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="cookie-prefs-title" className="text-[20px] font-semibold text-[var(--ink)]">
              Gérer mes cookies
            </h2>
            <p className="text-[14px] text-[var(--muted)] mt-1">
              Choisissez les préférences autorisées sur ce navigateur. Vous pouvez modifier votre choix à tout moment.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre des préférences"
            className="w-9 h-9 rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="divide-y divide-[var(--hairline)] border-y border-[var(--hairline)]">
          {/* Essentiels */}
          <div className="py-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[15px] font-medium text-[var(--ink)]">
                Stockage essentiel
              </div>
              <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                Enregistrement du thème clair/sombre et de votre choix de consentement en stockage local (<code className="text-[var(--ink)]">localStorage</code>). Nécessaire au bon fonctionnement du site.
              </p>
            </div>
            <span className="text-[12.5px] font-medium text-[var(--accent)] shrink-0 pt-0.5 whitespace-nowrap">
              Toujours actif
            </span>
          </div>

          {/* Mesure d'audience */}
          <div className="py-4 flex items-start justify-between gap-4">
            <div className="space-y-1">
              <label
                id="label-toggle-analytics"
                htmlFor="toggle-analytics"
                className="text-[15px] font-medium text-[var(--ink)] cursor-pointer"
              >
                Mesure d’audience (optionnelle)
              </label>
              <p className="text-[13px] text-[var(--muted)] leading-relaxed">
                Statistiques anonymes de visite. Désactivée par défaut : aucun outil de mesure d’audience tiers n’est chargé sans votre accord explicite.
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
              <button
                id="toggle-analytics"
                type="button"
                role="switch"
                aria-checked={analytics}
                aria-labelledby="label-toggle-analytics"
                onClick={() => setAnalytics((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer ${
                  analytics ? 'bg-[var(--accent)]' : 'bg-[var(--hairline)]'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                    analytics ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-[12px] text-[var(--muted)]">
                {analytics ? 'Autorisée' : 'Refusée'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {onOpenCookiePolicy ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCookiePolicy();
              }}
              className="text-[13px] text-[var(--accent)] underline hover:opacity-85 text-left whitespace-nowrap shrink-0 cursor-pointer"
            >
              Politique cookies
            </button>
          ) : (
            <span />
          )}

          <div className="flex flex-wrap sm:flex-nowrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => onSave(false)}
              className="btn-secondary"
            >
              Tout refuser
            </button>
            <button
              type="button"
              onClick={() => onSave(analytics)}
              className="btn-primary"
            >
              Enregistrer mes choix
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
