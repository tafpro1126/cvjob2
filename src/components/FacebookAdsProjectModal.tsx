import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X, ZoomIn } from 'lucide-react';
import {
  FACEBOOK_ADS_PROJECT,
  hasLearnedReflection,
} from '../data/projects/facebookAds.ts';

interface FacebookAdsProjectModalProps {
  onClose: () => void;
  onOpenContact: (projectTitle?: string) => void;
}

export default function FacebookAdsProjectModal({
  onClose,
  onOpenContact,
}: FacebookAdsProjectModalProps) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);
  const lastThumbBtnRef = useRef<HTMLButtonElement | null>(null);

  const proofs = FACEBOOK_ADS_PROJECT.proofs;
  const activeProof = lightboxIndex !== null ? proofs[lightboxIndex] : null;
  const showLearned = hasLearnedReflection(FACEBOOK_ADS_PROJECT);

  // Focus trap & Escape handler for parent modal (yields when lightbox is open)
  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    const container = modalRef.current;
    if (container) {
      const closeBtn = container.querySelector<HTMLElement>('button[data-close-modal="true"]');
      closeBtn?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex !== null) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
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
  }, [onClose, lightboxIndex]);

  // Focus trap, Arrow navigation & Escape handler for Lightbox
  useEffect(() => {
    if (lightboxIndex === null) return;
    const lbContainer = lightboxRef.current;
    if (lbContainer) {
      const closeBtn = lbContainer.querySelector<HTMLElement>('button[data-close-lightbox="true"]');
      closeBtn?.focus();
    }

    const handleLightboxKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setLightboxIndex(null);
        requestAnimationFrame(() => lastThumbBtnRef.current?.focus());
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % proofs.length));
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setLightboxIndex((prev) =>
          prev === null ? 0 : (prev - 1 + proofs.length) % proofs.length
        );
        return;
      }
      if (e.key === 'Tab' && lbContainer) {
        const focusables = Array.from(
          lbContainer.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => el.offsetParent !== null);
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

    window.addEventListener('keydown', handleLightboxKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleLightboxKeyDown, true);
    };
  }, [lightboxIndex, proofs.length]);

  const closeLightbox = () => {
    setLightboxIndex(null);
    requestAnimationFrame(() => lastThumbBtnRef.current?.focus());
  };

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/55 backdrop-blur-xs"
        role="dialog"
        aria-modal="true"
        aria-labelledby="facebook-ads-modal-title"
        onClick={onClose}
      >
        <div
          ref={modalRef}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-5 sm:p-8 space-y-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-[12px]">
                <span className="font-medium text-[var(--accent)]">
                  {FACEBOOK_ADS_PROJECT.category}
                </span>
                <span aria-hidden="true" className="text-[var(--subtle)]">
                  ·
                </span>
                <span className="px-2 py-0.5 rounded-[4px] bg-[var(--surface)] font-medium text-[var(--ink)]">
                  {FACEBOOK_ADS_PROJECT.badge}
                </span>
              </div>
              <h2
                id="facebook-ads-modal-title"
                className="text-[20px] sm:text-[24px] font-medium text-[var(--ink)] tracking-[-0.02em] leading-snug"
              >
                {FACEBOOK_ADS_PROJECT.detailTitle}
              </h2>
            </div>

            <button
              type="button"
              data-close-modal="true"
              onClick={onClose}
              aria-label="Fermer la fiche projet Facebook Ads"
              className="min-w-[44px] min-h-[44px] rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors motion-reduce:transition-none cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Introduction */}
          <p className="text-[15px] sm:text-[15.5px] text-[var(--muted)] leading-relaxed">
            {FACEBOOK_ADS_PROJECT.intro}
          </p>

          {/* Three tabular figures */}
          <div
            aria-label="Chiffres clés de la campagne"
            className="grid grid-cols-1 sm:grid-cols-3 gap-3"
          >
            {FACEBOOK_ADS_PROJECT.figures.map((fig) => (
              <div
                key={fig.label}
                className="rounded-[8px] bg-[var(--surface)] border border-[var(--hairline)] p-4 space-y-1"
              >
                <div className="tnum text-[22px] sm:text-[24px] font-semibold text-[var(--ink)] tracking-[-0.02em] leading-tight">
                  {fig.value}
                </div>
                <div className="text-[12.5px] text-[var(--muted)] leading-snug">
                  {fig.label}
                </div>
              </div>
            ))}
          </div>

          {/* Gallery : Les preuves */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[var(--subtle)]">
                Les preuves
              </h3>
              <span className="text-[12px] text-[var(--subtle)]">
                Cliquer sur une capture pour l’agrandir
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {proofs.map((proof, idx) => (
                <button
                  key={proof.src}
                  type="button"
                  onClick={(e) => {
                    lastThumbBtnRef.current = e.currentTarget;
                    setLightboxIndex(idx);
                  }}
                  aria-label={`Agrandir la capture ${idx + 1} : ${proof.caption}`}
                  className="group text-left rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[var(--surface)] hover:border-[var(--accent)] transition-colors motion-reduce:transition-none flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  <div className="relative w-full aspect-[16/10] bg-white dark:bg-slate-900 overflow-hidden border-b border-[var(--hairline)] flex items-center justify-center p-1">
                    <img
                      src={proof.src}
                      alt={proof.alt}
                      width={proof.width}
                      height={proof.height}
                      loading="lazy"
                      className="w-full h-full object-contain block"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute right-2 bottom-2 w-7 h-7 rounded-[6px] bg-[var(--ink)]/80 text-[var(--bg)] flex items-center justify-center opacity-85 group-hover:opacity-100 transition-opacity motion-reduce:transition-none"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                    </span>
                  </div>
                  <div className="p-3 text-[12.5px] text-[var(--muted)] leading-snug">
                    {proof.caption}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Conditional block : Ce que j’ai appris (only rendered when learned is non-empty) */}
          {showLearned && FACEBOOK_ADS_PROJECT.learned && (
            <div className="rounded-[8px] bg-[var(--surface)] border border-[var(--hairline)] p-4 space-y-1.5">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[var(--subtle)]">
                Ce que j’ai appris
              </div>
              <p className="text-[14.5px] text-[var(--ink)] leading-relaxed">
                {FACEBOOK_ADS_PROJECT.learned}
              </p>
            </div>
          )}

          {/* Small privacy note */}
          <p className="text-[12px] text-[var(--subtle)] leading-relaxed pt-1">
            {FACEBOOK_ADS_PROJECT.privacyNote}
          </p>

          {/* Footer actions */}
          <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">
              Fermer
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact(FACEBOOK_ADS_PROJECT.title);
              }}
              className="btn-primary group"
            >
              <span>Échanger à ce sujet</span>
              <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* ACCESSIBLE LIGHTBOX */}
      {activeProof && lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6 bg-black/80"
          role="dialog"
          aria-modal="true"
          aria-label={`Aperçu agrandi ${lightboxIndex + 1} sur ${proofs.length} : ${activeProof.caption}`}
          onClick={closeLightbox}
        >
          <div
            ref={lightboxRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl max-h-[92vh] rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-4 sm:p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[var(--hairline)]">
              <span className="tnum text-[13px] font-medium text-[var(--muted)]">
                Capture {lightboxIndex + 1} / {proofs.length}
              </span>
              <button
                type="button"
                data-close-lightbox="true"
                onClick={closeLightbox}
                aria-label="Fermer l’aperçu agrandi"
                className="min-w-[44px] min-h-[44px] rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors motion-reduce:transition-none cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 min-h-0 flex items-center justify-center bg-[var(--surface)] rounded-[8px] border border-[var(--hairline)] p-2 overflow-auto">
              <img
                src={activeProof.src}
                alt={activeProof.alt}
                width={activeProof.width}
                height={activeProof.height}
                loading="lazy"
                className="max-w-full max-h-[64vh] w-auto h-auto object-contain block"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-[13.5px] text-[var(--ink)] leading-snug max-w-xl">
                {activeProof.caption}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + proofs.length) % proofs.length
                    )
                  }
                  aria-label="Capture précédente"
                  className="min-w-[44px] min-h-[44px] px-3 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--muted)] inline-flex items-center justify-center gap-1 text-[13px] font-medium cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Précédente</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % proofs.length))
                  }
                  aria-label="Capture suivante"
                  className="min-w-[44px] min-h-[44px] px-3 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--muted)] inline-flex items-center justify-center gap-1 text-[13px] font-medium cursor-pointer transition-colors motion-reduce:transition-none"
                >
                  <span className="hidden sm:inline">Suivante</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
