import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import {
  BellRing,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Globe,
  LayoutTemplate,
  ListOrdered,
  Pause,
  Play,
  QrCode,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import {
  MENUAFRICA_EXTENSION,
  MENUAFRICA_LAYERS,
  MENUAFRICA_STEPS,
  MENUAFRICA_WORKFLOW_META,
  MenuAfricaWorkflowStep,
  TransversalLayerId,
  WORKFLOW_STATUS_LEGEND,
  WorkflowStatus,
  getAllWorkflowSteps,
  getNextStepId,
  getStepById,
  isStepLinkedToLayer,
} from '../data/menuAfricaWorkflow.ts';
import { MenuAfricaPhonePreview } from './MenuAfricaPhonePreview.tsx';

interface MenuAfricaWorkflowModalProps {
  onClose: () => void;
  onOpenContact: (projectTitle?: string) => void;
}

function StepIcon({ iconKey, className }: { iconKey: MenuAfricaWorkflowStep['iconKey']; className?: string }) {
  switch (iconKey) {
    case 'qr':
      return <QrCode className={className} aria-hidden="true" />;
    case 'menu':
      return <LayoutTemplate className={className} aria-hidden="true" />;
    case 'globe':
      return <Globe className={className} aria-hidden="true" />;
    case 'sparkles':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'dish':
      return <Utensils className={className} aria-hidden="true" />;
    case 'cart':
      return <ShoppingBag className={className} aria-hidden="true" />;
    case 'bell':
      return <BellRing className={className} aria-hidden="true" />;
    case 'star':
      return <Star className={className} aria-hidden="true" />;
  }
}

function StatusBadge({ statut, compact = false }: { statut: WorkflowStatus; compact?: boolean }) {
  const styles: Record<WorkflowStatus, string> = {
    FONCTIONNEL:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    'EN COURS':
      'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800/70',
    PRÉVU:
      'bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800/70 dark:text-slate-200 dark:border-slate-700',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-[4px] border font-semibold tracking-wide whitespace-nowrap ${
        compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]'
      } ${styles[statut]}`}
    >
      {statut === 'FONCTIONNEL' && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
      {statut === 'EN COURS' && <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />}
      {statut === 'PRÉVU' && <Compass className="w-3 h-3 shrink-0" aria-hidden="true" />}
      <span>{statut}</span>
    </span>
  );
}

export default function MenuAfricaWorkflowModal({
  onClose,
  onOpenContact,
}: MenuAfricaWorkflowModalProps) {
  const [activeStepId, setActiveStepId] = useState<string>(MENUAFRICA_STEPS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isExtensionOpen, setIsExtensionOpen] = useState<boolean>(false);
  const [activeLayerId, setActiveLayerId] = useState<TransversalLayerId | null>(null);
  const [isTextListOpen, setIsTextListOpen] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const stepButtonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    const container = modalRef.current;
    if (container) {
      const closeBtn = container.querySelector<HTMLElement>('button[data-close-modal="true"]');
      closeBtn?.focus();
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
  }, [onClose]);

  useEffect(() => {
    if (!isPlaying) return;
    const intervalMs = prefersReducedMotion ? 2600 : 2200;
    const timer = window.setInterval(() => {
      setActiveStepId((prev) => {
        const currentIdx = MENUAFRICA_STEPS.findIndex((s) => s.id === prev);
        if (currentIdx === -1) return MENUAFRICA_STEPS[0].id;
        if (currentIdx >= MENUAFRICA_STEPS.length - 1) {
          setIsPlaying(false);
          return MENUAFRICA_STEPS[MENUAFRICA_STEPS.length - 1].id;
        }
        return MENUAFRICA_STEPS[currentIdx + 1].id;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion]);

  const activeStep = getStepById(activeStepId) ?? MENUAFRICA_STEPS[0];
  const activeStepIndex = MENUAFRICA_STEPS.findIndex((s) => s.id === activeStepId);
  const progressRatio = activeStepIndex >= 0 ? activeStepIndex / (MENUAFRICA_STEPS.length - 1) : 1;

  const handleSelectStep = (stepId: string) => {
    setIsPlaying(false);
    setActiveStepId(stepId);
  };

  const handleStepKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, stepId: string) => {
    let targetId: string | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      targetId = getNextStepId(stepId, 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      targetId = getNextStepId(stepId, -1);
    } else if (e.key === 'Home') {
      targetId = MENUAFRICA_STEPS[0].id;
    } else if (e.key === 'End') {
      targetId = MENUAFRICA_STEPS[MENUAFRICA_STEPS.length - 1].id;
    }

    if (targetId) {
      e.preventDefault();
      handleSelectStep(targetId);
      stepButtonRefs.current[targetId]?.focus();
    }
  };

  const toggleDemo = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (activeStepId === MENUAFRICA_STEPS[MENUAFRICA_STEPS.length - 1].id || activeStepId === MENUAFRICA_EXTENSION.id) {
      setActiveStepId(MENUAFRICA_STEPS[0].id);
    }
    setIsPlaying(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="menuafrica-workflow-title"
      onClick={onClose}
    >
      <div
        ref={modalRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-4 sm:p-7 space-y-6"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-[var(--muted)]">
              <span className="font-medium text-[var(--ink)]">Projet réel · en développement</span>
              <span aria-hidden="true">·</span>
              <span>Schéma interactif d’automatisation</span>
            </div>
            <h2
              id="menuafrica-workflow-title"
              className="text-[20px] sm:text-[26px] font-medium text-[var(--ink)] tracking-[-0.02em] leading-tight"
            >
              {MENUAFRICA_WORKFLOW_META.titre}
            </h2>
            <p className="text-[14px] text-[var(--muted)] leading-relaxed max-w-3xl">
              {MENUAFRICA_WORKFLOW_META.sousTitre}
            </p>
            <p className="text-[12.5px] text-[var(--subtle)] italic">
              {MENUAFRICA_WORKFLOW_META.mentionTransparence}
            </p>
          </div>

          <button
            type="button"
            data-close-modal="true"
            onClick={onClose}
            aria-label="Fermer le schéma MenuAfrica"
            className="min-w-[44px] min-h-[44px] rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Playback Controls + Always-visible Status Legend */}
        <div className="flex flex-col gap-3 bg-[var(--surface)] rounded-[8px] p-3 sm:p-4 border border-[var(--hairline)]">
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={toggleDemo}
                className="min-h-[44px] px-3 sm:px-4 rounded-[6px] bg-[#E87722] hover:bg-[#d66a19] text-[#0A2540] font-semibold text-[13px] sm:text-[14px] inline-flex items-center gap-1.5 sm:gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Lancer la démo</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSelectStep(getNextStepId(activeStepId, -1))}
                aria-label="Étape précédente"
                className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--muted)] inline-flex items-center justify-center gap-1 text-[13px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Précédente</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectStep(getNextStepId(activeStepId, 1))}
                aria-label="Étape suivante"
                className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[var(--ink)] hover:border-[var(--muted)] inline-flex items-center justify-center gap-1 text-[13px] font-medium cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <span className="hidden sm:inline">Suivante</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setActiveStepId(MENUAFRICA_STEPS[0].id);
                  setActiveLayerId(null);
                }}
                aria-label="Revenir à l’étape 1"
                className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-[6px] text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface-elevated)] inline-flex items-center justify-center gap-1.5 text-[13px] cursor-pointer transition-colors whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Début</span>
              </button>
            </div>

            <div className="text-[12px] text-[var(--subtle)] hidden xl:block whitespace-nowrap">
              Navigation : flèches ← → · Échap pour fermer
            </div>
          </div>

          {/* Always-visible Status Legend */}
          <div
            aria-label="Légende des statuts"
            className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2.5 border-t border-[var(--hairline)] text-[12px] text-[var(--muted)]"
          >
            {WORKFLOW_STATUS_LEGEND.map((item) => (
              <div key={item.statut} className="inline-flex items-center gap-1.5">
                <StatusBadge statut={item.statut} compact />
                <span className="text-[11.5px] text-[var(--subtle)]">{item.description}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Desktop / Tablet Progress SVG Track + 7 Step Nodes */}
        <div className="space-y-4">
          <div className="hidden lg:block px-8 pt-1" aria-hidden="true">
            <svg viewBox="0 0 840 18" className="w-full h-[18px] overflow-visible">
              <line
                x1="20"
                y1="9"
                x2="820"
                y2="9"
                stroke="var(--hairline)"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <line
                x1="20"
                y1="9"
                x2="820"
                y2="9"
                stroke="#E87722"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="800"
                strokeDashoffset={800 * (1 - progressRatio)}
                style={{
                  transition: prefersReducedMotion
                    ? 'none'
                    : 'stroke-dashoffset 320ms cubic-bezier(0.2, 0.7, 0.2, 1)',
                }}
              />
              {MENUAFRICA_STEPS.map((s, idx) => {
                const cx = 20 + (800 * idx) / (MENUAFRICA_STEPS.length - 1);
                const passed = activeStepIndex >= idx;
                const isCurrent = activeStepIndex === idx;
                return (
                  <g key={s.id}>
                    {isCurrent && isPlaying && !prefersReducedMotion && (
                      <circle cx={cx} cy="9" r="9" fill="#E87722" opacity="0.28">
                        <animate attributeName="r" values="6;11;6" dur="1.4s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.35;0.1;0.35" dur="1.4s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle
                      cx={cx}
                      cy="9"
                      r={isCurrent ? 6 : 4.5}
                      fill={passed ? '#E87722' : 'var(--surface-elevated)'}
                      stroke={passed ? '#E87722' : 'var(--hairline)'}
                      strokeWidth="2"
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          <div
            role="list"
            aria-label="Étapes du parcours MenuAfrica"
            className="hidden md:grid md:grid-cols-4 lg:grid-cols-7 gap-2.5"
          >
            {MENUAFRICA_STEPS.map((step) => {
              const isSelected = activeStepId === step.id;
              const isLayerMatch = isStepLinkedToLayer(step.id, activeLayerId);
              const isLayerDimmed = activeLayerId !== null && !isLayerMatch;

              return (
                <div key={step.id} role="listitem">
                  <button
                    ref={(el) => {
                      stepButtonRefs.current[step.id] = el;
                    }}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectStep(step.id)}
                    onMouseEnter={() => {
                      if (!isPlaying) setActiveStepId(step.id);
                    }}
                    onFocus={() => {
                      if (!isPlaying) setActiveStepId(step.id);
                    }}
                    onKeyDown={(e) => handleStepKeyDown(e, step.id)}
                    className={`w-full h-full min-h-[136px] p-3 rounded-[8px] border text-left flex flex-col justify-between gap-2 cursor-pointer transition-all duration-200 ${
                      isSelected
                        ? 'border-[#E87722] bg-[var(--surface)] shadow-sm ring-1 ring-[#E87722]/40'
                        : isLayerMatch
                        ? 'border-[#E87722] bg-[var(--surface)] ring-2 ring-[#E87722]/30'
                        : 'border-[var(--hairline)] bg-[var(--surface-elevated)] hover:border-[var(--muted)]'
                    } ${isLayerDimmed ? 'opacity-50' : 'opacity-100'}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span
                        className={`tnum text-[12px] font-semibold ${
                          isSelected ? 'text-[#B85108] dark:text-[#FF9E57]' : 'text-[var(--subtle)]'
                        }`}
                      >
                        0{step.numero}
                      </span>
                      <StepIcon
                        iconKey={step.iconKey}
                        className={`w-4 h-4 shrink-0 ${
                          isSelected ? 'text-[#E87722]' : 'text-[var(--muted)]'
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="text-[13px] font-medium text-[var(--ink)] leading-snug">
                        {step.titre}
                      </div>
                      <div className="text-[11px] text-[var(--subtle)] leading-tight">
                        {step.chip}
                      </div>
                    </div>

                    <div className="pt-1">
                      <StatusBadge statut={step.statut} compact />
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Mobile Vertical Accordion (< md) */}
          <div className="md:hidden space-y-2.5" aria-label="Étapes du parcours sur mobile">
            {MENUAFRICA_STEPS.map((step) => {
              const isOpen = activeStepId === step.id;
              const isLayerMatch = isStepLinkedToLayer(step.id, activeLayerId);

              return (
                <div
                  key={step.id}
                  className={`rounded-[8px] border transition-colors ${
                    isOpen || isLayerMatch
                      ? 'border-[#E87722] bg-[var(--surface)]'
                      : 'border-[var(--hairline)] bg-[var(--surface-elevated)]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => handleSelectStep(step.id)}
                    className="w-full min-h-[56px] p-3.5 text-left flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-[6px] bg-[var(--surface)] border border-[var(--hairline)] flex items-center justify-center shrink-0">
                        <StepIcon
                          iconKey={step.iconKey}
                          className={`w-4 h-4 ${isOpen ? 'text-[#E87722]' : 'text-[var(--muted)]'}`}
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="tnum text-[12px] font-semibold text-[#B85108] dark:text-[#FF9E57]">
                            0{step.numero}
                          </span>
                          <span className="text-[14px] font-medium text-[var(--ink)]">
                            {step.titre}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 text-[11.5px] text-[var(--subtle)]">
                          <span>{step.chip}</span>
                          <StatusBadge statut={step.statut} compact />
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-[var(--subtle)] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isOpen && (
                    <div className="px-3.5 pb-4 pt-2 border-t border-[var(--hairline)] space-y-4">
                      <StepThreeLayers step={step} />
                      <MenuAfricaPhonePreview activeStepId={step.id} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Desktop & Tablet 3-Layer Detail Panel + Phone Mockup */}
        <div
          className="hidden md:grid md:grid-cols-12 gap-6 items-start rounded-[10px] border border-[var(--hairline)] bg-[var(--bg)] p-5 sm:p-6"
          aria-live="polite"
        >
          <div className="md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-[var(--hairline)]">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-[8px] bg-[#E87722]/15 border border-[#E87722]/40 flex items-center justify-center shrink-0">
                  <StepIcon iconKey={activeStep.iconKey} className="w-4 h-4 text-[#B85108] dark:text-[#FF9E57]" />
                </div>
                <div>
                  <div className="text-[12px] font-medium text-[var(--subtle)] tnum">
                    {activeStep.id === MENUAFRICA_EXTENSION.id
                      ? 'Extension · Après la commande'
                      : `Étape ${activeStep.numero} sur 7 · ${activeStep.chip}`}
                  </div>
                  <h3 className="text-[18px] font-medium text-[var(--ink)]">{activeStep.titre}</h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge statut={activeStep.statut} />
                {activeStep.statutComplement && (
                  <span className="text-[11.5px] text-[var(--muted)]">
                    · {activeStep.statutComplement.label} :{' '}
                    <strong className="font-semibold text-[var(--ink)]">
                      {activeStep.statutComplement.statut}
                    </strong>
                  </span>
                )}
              </div>
            </div>

            <StepThreeLayers step={activeStep} />
          </div>

          <div className="md:col-span-4">
            <MenuAfricaPhonePreview activeStepId={activeStep.id} />
          </div>
        </div>

        {/* Collapsible Extension: Après la commande */}
        <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden">
          <button
            type="button"
            aria-expanded={isExtensionOpen}
            onClick={() => {
              const next = !isExtensionOpen;
              setIsExtensionOpen(next);
              if (next) {
                setIsPlaying(false);
                setActiveStepId(MENUAFRICA_EXTENSION.id);
              } else if (activeStepId === MENUAFRICA_EXTENSION.id) {
                setActiveStepId(MENUAFRICA_STEPS[6].id);
              }
            }}
            className="w-full min-h-[52px] px-4 py-3 text-left flex flex-wrap items-center justify-between gap-3 cursor-pointer hover:bg-[var(--surface-elevated)]/60 transition-colors"
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <Star className="w-4 h-4 text-[#E87722] shrink-0" aria-hidden="true" />
              <span className="text-[14px] font-medium text-[var(--ink)]">
                Extension : « Après la commande » — avis et boucle d’amélioration
              </span>
              <span className="text-[12px] text-[var(--subtle)]">({MENUAFRICA_EXTENSION.chip})</span>
              <StatusBadge statut={MENUAFRICA_EXTENSION.statut} compact />
            </div>
            <span className="inline-flex items-center gap-1 text-[13px] font-medium text-[var(--muted)]">
              <span>{isExtensionOpen ? 'Replier' : 'Déplier'}</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-200 ${isExtensionOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </span>
          </button>

          {isExtensionOpen && (
            <div className="p-4 sm:p-5 border-t border-[var(--hairline)] bg-[var(--bg)] space-y-4">
              <StepThreeLayers step={MENUAFRICA_EXTENSION} />
              <p className="text-[12px] text-[var(--subtle)]">
                Remarque : toute métrique de tableau de bord (vues, j’aime, temps par plat) sert uniquement à illustrer le fonctionnement ; aucune mesure client réelle n’est affichée ici.
              </p>
            </div>
          )}
        </div>

        {/* 3 Transversal Layers */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-[14px] font-medium text-[var(--ink)]">
              Couches transversales (survoler ou cliquer pour éclairer les étapes liées)
            </h3>
            {activeLayerId && (
              <button
                type="button"
                onClick={() => setActiveLayerId(null)}
                className="text-[12px] text-[var(--accent)] hover:underline cursor-pointer"
              >
                Réinitialiser le filtre visuel
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {MENUAFRICA_LAYERS.map((layer) => {
              const active = activeLayerId === layer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  aria-pressed={active}
                  onMouseEnter={() => setActiveLayerId(layer.id)}
                  onMouseLeave={() => setActiveLayerId((prev) => (prev === layer.id ? null : prev))}
                  onFocus={() => setActiveLayerId(layer.id)}
                  onBlur={() => setActiveLayerId((prev) => (prev === layer.id ? null : prev))}
                  onClick={() => setActiveLayerId((prev) => (prev === layer.id ? null : layer.id))}
                  className={`min-h-[44px] p-3.5 rounded-[8px] border text-left transition-colors cursor-pointer space-y-1.5 ${
                    active
                      ? 'border-[#E87722] bg-[var(--surface)]'
                      : 'border-[var(--hairline)] bg-[var(--surface-elevated)] hover:border-[var(--muted)]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[13.5px] font-medium text-[var(--ink)]">{layer.titre}</span>
                    <span className="tnum text-[11px] font-medium text-[#B85108] dark:text-[#FF9E57] whitespace-nowrap shrink-0">
                      {layer.etapesLiees.length} blocs
                    </span>
                  </div>
                  <p className="text-[12px] text-[var(--muted)] leading-snug">{layer.resume}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Accessible Ordered List Text Alternative */}
        <div className="rounded-[8px] border border-[var(--hairline)] bg-[var(--surface)] overflow-hidden">
          <button
            type="button"
            aria-expanded={isTextListOpen}
            onClick={() => setIsTextListOpen((prev) => !prev)}
            className="w-full min-h-[44px] px-4 py-2.5 text-left flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--surface-elevated)]/60 transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-[13.5px] font-medium text-[var(--ink)]">
              <ListOrdered className="w-4 h-4 text-[var(--muted)]" aria-hidden="true" />
              <span>Version texte accessible (liste ordonnée des 7 étapes + extension)</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[var(--subtle)] transition-transform duration-200 ${
                isTextListOpen ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          {isTextListOpen && (
            <div className="p-4 sm:p-5 border-t border-[var(--hairline)] bg-[var(--bg)]">
              <ol className="space-y-4 list-decimal pl-5 text-[13.5px] text-[var(--muted)] leading-relaxed">
                {getAllWorkflowSteps(true).map((step) => (
                  <li key={step.id} className="space-y-1">
                    <div className="font-medium text-[var(--ink)]">
                      {step.titre} — [{step.statut}
                      {step.statutComplement
                        ? ` · ${step.statutComplement.label} : ${step.statutComplement.statut}`
                        : ''}
                      ]
                    </div>
                    <div>
                      <strong className="text-[var(--ink)] font-medium">Ce que voit le client :</strong>{' '}
                      {step.vueClient}
                    </div>
                    <div>
                      <strong className="text-[var(--ink)] font-medium">Ce qui s’automatise :</strong>{' '}
                      {step.automatisation}
                    </div>
                    <div>
                      <strong className="text-[var(--ink)] font-medium">Technologies :</strong>{' '}
                      {step.technologies.join(' · ')}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="btn-secondary">
            Fermer
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={MENUAFRICA_WORKFLOW_META.exempleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary"
            >
              <span>{MENUAFRICA_WORKFLOW_META.exempleLabel}</span>
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact('MenuAfrica : du scan à la commande');
              }}
              className="btn-primary group"
            >
              <span>Échanger à ce sujet</span>
              <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function StepThreeLayers({ step }: { step: MenuAfricaWorkflowStep }) {
  return (
    <div className="space-y-4 text-[14px] leading-relaxed">
      <div className="space-y-1">
        <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
          1. Ce que voit le client
        </div>
        <p className="text-[var(--ink)]">{step.vueClient}</p>
      </div>

      <div className="space-y-1 pt-3 border-t border-[var(--hairline)]">
        <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
          2. Ce qui s’automatise
        </div>
        <p className="text-[var(--muted)]">{step.automatisation}</p>
      </div>

      <div className="space-y-2 pt-3 border-t border-[var(--hairline)]">
        <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
          3. Technologies
        </div>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13.5px] font-medium text-[var(--ink)]">
          {step.technologies.map((tech, idx) => (
            <span key={tech} className="inline-flex items-center gap-2.5">
              {idx > 0 && (
                <span aria-hidden="true" className="text-[var(--subtle)]">
                  ·
                </span>
              )}
              <span>{tech}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
