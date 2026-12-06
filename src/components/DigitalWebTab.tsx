import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { ProjectCase } from '../types.ts';
import {
  DIGITAL_PROJECTS_DATA,
  SERVICES_DATA,
  PERSONAL_INFO,
} from '../data/portfolioData.ts';
import { Check, ChevronDown, ChevronRight, ExternalLink, Send, X } from 'lucide-react';
import { Reveal } from './MotionPrimitives.tsx';
import { buildContactMessage } from '../utils/contactMessages.ts';

const MenuAfricaWorkflowModal = lazy(() => import('./MenuAfricaWorkflowModal.tsx'));
const FacebookAdsProjectModal = lazy(() => import('./FacebookAdsProjectModal.tsx'));

type ProjectFilter = 'all' | 'automation' | 'ads' | 'web';

interface CustomSelectOption {
  value: string;
  label: string;
}

interface CustomSelectProps {
  id: string;
  label: string;
  value: string;
  options: CustomSelectOption[];
  onChange: (val: string) => void;
}

function CustomSelect({ id, label, value, options, onChange }: CustomSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const currentLabel = options.find((o) => o.value === value)?.label || value;

  return (
    <div ref={containerRef} className="relative">
      <label id={`${id}-label`} htmlFor={id} className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
        {label}
      </label>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}`}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] flex items-center justify-between gap-2 text-left cursor-pointer hover:border-[var(--muted)] transition-colors"
      >
        <span className="truncate">{currentLabel}</span>
        <ChevronDown className={`w-4 h-4 text-[var(--subtle)] shrink-0 transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="dropdown-panel absolute left-0 right-0 top-full mt-1.5 z-30 py-1 max-h-60 overflow-y-auto"
        >
          {options.map((opt) => {
            const selected = opt.value === value;
            return (
              <li key={opt.value} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-[14px] flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[var(--accent-subtle)] text-[var(--accent)] font-medium'
                      : 'text-[var(--ink)] hover:bg-[var(--surface)]'
                  }`}
                >
                  <span>{opt.label}</span>
                  {selected && <Check className="w-4 h-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

interface DigitalWebTabProps {
  onOpenContact: (projectTitle?: string) => void;
}

export function DigitalWebTab({ onOpenContact }: DigitalWebTabProps) {
  const [selectedCategory, setSelectedCategory] = useState<ProjectFilter>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectCase | null>(null);
  const [isMenuAfricaWorkflowOpen, setIsMenuAfricaWorkflowOpen] = useState<boolean>(false);
  const [isFacebookAdsOpen, setIsFacebookAdsOpen] = useState<boolean>(false);
  const [activeShotIdx, setActiveShotIdx] = useState<number>(0);

  const openProjectView = (project: ProjectCase) => {
    if (project.hasWorkflow) {
      setIsMenuAfricaWorkflowOpen(true);
    } else if (project.hasFacebookAdsDetails) {
      setIsFacebookAdsOpen(true);
    } else {
      setSelectedProject(project);
    }
  };

  const [quoteName, setQuoteName] = useState<string>('');
  const [quoteContact, setQuoteContact] = useState<string>('');
  const [quoteService, setQuoteService] = useState<string>(SERVICES_DATA[0].title);
  const [quoteDelay, setQuoteDelay] = useState<string>('Flexible (selon disponibilité)');
  const [quoteDetails, setQuoteDetails] = useState<string>('');
  const [quoteError, setQuoteError] = useState<string>('');
  const [quoteSuccess, setQuoteSuccess] = useState<string>('');
  const [isSubmittingQuote, setIsSubmittingQuote] = useState<boolean>(false);

  const modalRef = useRef<HTMLDivElement | null>(null);

  const filteredProjects = DIGITAL_PROJECTS_DATA.filter((p) => {
    if (selectedCategory === 'all') return true;
    return p.category === selectedCategory;
  });

  useEffect(() => {
    if (!selectedProject) return;
    setActiveShotIdx(0);

    const prevFocused = document.activeElement as HTMLElement | null;
    const container = modalRef.current;
    if (container) {
      const closeBtn = container.querySelector<HTMLElement>('button');
      closeBtn?.focus();
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setSelectedProject(null);
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusables = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        );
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
  }, [selectedProject]);

  // Custom selectors strictly without "Stage en entreprise"
  const serviceOptions: CustomSelectOption[] = SERVICES_DATA.map((s) => ({
    value: s.title,
    label: s.title,
  }));

  const delayOptions: CustomSelectOption[] = [
    { value: 'Cette semaine', label: 'Cette semaine' },
    { value: 'Sous 2 semaines', label: 'Sous 2 semaines' },
    { value: 'Flexible (selon disponibilité)', label: 'Flexible (selon disponibilité)' },
  ];

  const builtQuote = buildContactMessage({
    origin: 'digital',
    senderName: quoteName,
    senderContact: quoteContact,
    service: quoteService,
    delay: quoteDelay,
    message: quoteDetails,
  });

  const handleQuoteChannelClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    channel: 'email' | 'whatsapp'
  ) => {
    if (!quoteName.trim() || !quoteContact.trim()) {
      e.preventDefault();
      setQuoteError('Merci d’indiquer votre nom et un moyen de vous répondre (téléphone ou e-mail).');
      setQuoteSuccess('');
      return;
    }
    setQuoteError('');
    setQuoteSuccess('Votre message Digital Web a été préparé et enregistré.');
    fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        origin: 'digital',
        channel,
        requireContact: true,
        senderName: quoteName,
        senderContact: quoteContact,
        service: quoteService,
        delay: quoteDelay,
        message: quoteDetails,
      }),
    }).catch(() => {
      // Laisse l’utilisateur continuer vers WhatsApp ou sa messagerie
    });
  };

  const handleQuoteDirectSubmit = async () => {
    if (!quoteName.trim() || !quoteContact.trim()) {
      setQuoteError('Merci d’indiquer votre nom et un moyen de vous répondre (téléphone ou e-mail).');
      setQuoteSuccess('');
      return;
    }
    setIsSubmittingQuote(true);
    setQuoteError('');
    setQuoteSuccess('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: 'digital',
          channel: 'direct',
          requireContact: true,
          senderName: quoteName,
          senderContact: quoteContact,
          service: quoteService,
          delay: quoteDelay,
          message: quoteDetails,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setQuoteError(data?.error || 'Impossible d’enregistrer votre demande pour le moment.');
        return;
      }
      setQuoteSuccess(`Votre demande Digital Web a bien été transmise (réf. ${data.id}).`);
    } catch {
      setQuoteError('Connexion au serveur indisponible. Utilisez WhatsApp ou e-mail ci-dessous.');
    } finally {
      setIsSubmittingQuote(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 space-y-24 lg:space-y-32">

      {/* SECTION 1 : AUTO-FORMATION NUMÉRIQUE */}
      <section id="passerelle" className="scroll-mt-24">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4 space-y-3">
              <div className="text-[13px] font-medium text-[var(--accent)]">
                Auto-formation numérique
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-light text-[var(--ink)] tracking-[-0.02em] leading-[1.15]">
                Ce que je pratique à côté de la gestion.
              </h2>
            </div>

            <div className="lg:col-span-8 space-y-5 text-[16px] sm:text-[17px] text-[var(--muted)] leading-[1.65]">
              <p>
                Depuis Juillet 2023, je me forme en autonomie aux outils numériques. Je suis à l’aise au quotidien avec Word, Excel, PowerPoint et Canva pour produire des documents propres et lisibles.
              </p>
              <p>
                J’apprends aussi les bases de l’automatisation (n8n, Zapier, API), de la publicité en ligne (Facebook Ads et TikTok Ads — avec une première campagne Facebook réalisée sans résultats concluants) et de la création web avec l’aide de l’IA. Ce sont des outils complémentaires à mon objectif principal : un stage en gestion d’entreprise à {PERSONAL_INFO.location}.
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      {/* SECTION 2 : MES PROJETS NUMÉRIQUES */}
      <section id="projets" className="scroll-mt-24 pt-16 border-t border-[var(--hairline)]">
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <div className="text-[13px] font-medium text-[var(--accent)]">
                Apprentissage pratique
              </div>
              <h2 className="text-[28px] sm:text-[34px] font-light text-[var(--ink)] tracking-[-0.02em] leading-[1.15]">
                Mes projets numériques
              </h2>
              <p className="text-[15px] text-[var(--muted)]">
                Chaque fiche précise s’il s’agit d’un essai réel ou d’une démonstration, les outils utilisés et le résultat honnête.
              </p>
            </div>

            <div role="tablist" aria-label="Filtrer mes projets numériques" className="flex flex-wrap items-center gap-4 sm:gap-6 border-b border-[var(--hairline)]">
              {[
                { id: 'all' as const, label: `Tous (${DIGITAL_PROJECTS_DATA.length})` },
                { id: 'automation' as const, label: 'Automatisation' },
                { id: 'ads' as const, label: 'Publicités' },
                { id: 'web' as const, label: 'Web & IA' },
              ].map((tab) => {
                const active = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(tab.id)}
                    className={`relative pb-3 text-[14px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active ? 'text-[var(--ink)]' : 'text-[var(--subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`absolute left-0 right-0 -bottom-[1px] h-[2px] bg-[var(--accent)] transition-transform duration-200 origin-left ${
                        active ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredProjects.map((project, idx) => (
            <Reveal key={project.id} delayMs={idx * 60}>
              <article className="project-card overflow-hidden flex flex-col h-full">
                <button
                  type="button"
                  onClick={() => openProjectView(project)}
                  className="text-left flex-1 flex flex-col justify-between cursor-pointer w-full group"
                >
                  <div>
                    {/* Device frame preview slot for SVG workflow illustration or real screenshot(s) */}
                    <div className="h-48 bg-[var(--surface)] overflow-hidden relative flex items-center justify-center p-4">
                      <div className="project-card-media w-full h-full flex items-center justify-center">
                        {project.svgPreview === 'menuafrica-workflow' ? (
                          <div className="w-full max-w-[300px] h-full flex items-center justify-center">
                            <svg
                              viewBox="0 0 280 140"
                              className="w-full h-full"
                              role="img"
                              aria-label="Illustration vectorielle du parcours MenuAfrica du QR code à la commande"
                            >
                              <rect
                                x="12"
                                y="10"
                                width="74"
                                height="120"
                                rx="12"
                                fill="var(--surface-elevated)"
                                stroke="var(--hairline)"
                                strokeWidth="1.5"
                              />
                              <rect x="38" y="16" width="22" height="3" rx="1.5" fill="var(--hairline)" />
                              <rect x="20" y="26" width="58" height="32" rx="5" fill="#0A2540" />
                              <rect x="26" y="32" width="14" height="14" rx="2" fill="#E87722" />
                              <rect x="45" y="34" width="26" height="4" rx="1.5" fill="#FFFFFF" />
                              <rect x="45" y="42" width="18" height="3" rx="1.5" fill="#FFFFFF" opacity="0.65" />
                              <rect x="20" y="64" width="58" height="16" rx="4" fill="var(--surface)" />
                              <rect x="25" y="70" width="32" height="4" rx="1.5" fill="var(--ink)" opacity="0.7" />
                              <rect x="20" y="84" width="58" height="16" rx="4" fill="var(--surface)" />
                              <rect x="25" y="90" width="26" height="4" rx="1.5" fill="var(--ink)" opacity="0.5" />
                              <rect x="20" y="105" width="58" height="16" rx="4" fill="#E87722" />
                              <text x="49" y="116" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="#0A2540">
                                Commander
                              </text>

                              <line
                                x1="104"
                                y1="34"
                                x2="262"
                                y2="34"
                                stroke="var(--hairline)"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                              <line
                                x1="104"
                                y1="34"
                                x2="220"
                                y2="34"
                                stroke="#E87722"
                                strokeWidth="2"
                                strokeLinecap="round"
                              />
                              {[
                                { x: 108, label: 'QR', active: true },
                                { x: 158, label: 'Menu', active: true },
                                { x: 208, label: 'IA', active: true },
                                { x: 258, label: 'WA', active: false },
                              ].map((node) => (
                                <g key={node.label}>
                                  <circle
                                    cx={node.x}
                                    cy="34"
                                    r="9"
                                    fill={node.active ? '#E87722' : 'var(--surface-elevated)'}
                                    stroke={node.active ? '#E87722' : 'var(--hairline)'}
                                    strokeWidth="1.5"
                                  />
                                  <text
                                    x={node.x}
                                    y="36.5"
                                    textAnchor="middle"
                                    fontSize="6.5"
                                    fontWeight="700"
                                    fill={node.active ? '#0A2540' : 'var(--muted)'}
                                  >
                                    {node.label}
                                  </text>
                                </g>
                              ))}

                              <rect
                                x="102"
                                y="56"
                                width="166"
                                height="66"
                                rx="8"
                                fill="var(--surface-elevated)"
                                stroke="var(--hairline)"
                                strokeWidth="1.2"
                              />
                              <text x="114" y="74" fontSize="8.5" fontWeight="600" fill="var(--ink)">
                                Schéma interactif · 7 étapes
                              </text>
                              <text x="114" y="88" fontSize="7.3" fill="var(--muted)">
                                Scan → Menu → Langue → Bibin AI
                              </text>
                              <text x="114" y="100" fontSize="7.3" fill="var(--muted)">
                                → Plat → Panier → WhatsApp / Caisse
                              </text>
                              <text
                                x="114"
                                y="113"
                                fontSize="7"
                                fontWeight="600"
                                className="fill-[#B85108] dark:fill-[#FF9E57]"
                              >
                                Cliquer pour explorer le flux
                              </text>
                            </svg>
                          </div>
                        ) : project.mockupType === 'desktop' ? (
                          <div className="w-full max-w-[275px] rounded-[8px] bg-[#0A2540] text-white p-2.5 shadow-md space-y-2">
                            <div className="flex items-center justify-between text-[10px] text-white/75 px-0.5">
                              <span className="inline-flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                                <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
                              </span>
                              <span>
                                {project.screenshots && project.screenshots.length > 1
                                  ? `${project.screenshots.length} captures`
                                  : 'Capture écran'}
                              </span>
                            </div>
                            {project.screenshots && project.screenshots.length > 0 ? (
                              <div className="relative h-28 rounded-[5px] overflow-hidden bg-slate-900 border border-white/15">
                                <img
                                  src={project.screenshots[0].src}
                                  alt={project.screenshots[0].alt}
                                  loading="lazy"
                                  className={`w-full h-full object-cover ${
                                    project.screenshots[0].objectPosition === 'center'
                                      ? 'object-center'
                                      : 'object-top'
                                  }`}
                                />
                                {project.screenshots[1] && (
                                  <div className="absolute right-1.5 bottom-1.5 w-20 h-12 rounded-[4px] overflow-hidden border border-white/70 shadow-lg bg-white">
                                    <img
                                      src={project.screenshots[1].src}
                                      alt={project.screenshots[1].alt}
                                      loading="lazy"
                                      className="w-full h-full object-cover object-center"
                                    />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="h-24 rounded bg-white/10 border border-dashed border-white/25 flex items-center justify-center text-[11px] text-white/80">
                                [IMAGE]
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="w-28 h-36 rounded-[14px] bg-[#0A2540] text-white p-2.5 shadow-md flex flex-col justify-between">
                            <div className="w-8 h-1 rounded-full bg-white/25 mx-auto shrink-0" />
                            <div className="flex-1 my-2 rounded-[6px] overflow-hidden border border-white/15 bg-white">
                              {project.screenshots && project.screenshots.length > 0 && (
                                <img
                                  src={project.screenshots[0].src}
                                  alt={project.screenshots[0].alt}
                                  loading="lazy"
                                  className="w-full h-full object-cover object-[left_top] block"
                                />
                              )}
                            </div>
                            <div className="w-7 h-1 rounded-full bg-white/25 mx-auto shrink-0" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-medium text-[var(--accent)]">{project.categoryLabel}</span>
                        <span className="px-2 py-0.5 rounded-[4px] bg-[var(--surface)] font-medium text-[var(--ink)]">
                          {project.badge}
                        </span>
                      </div>
                      <h3 className="text-[18px] font-medium text-[var(--ink)] leading-snug">
                        {project.title}
                      </h3>
                      <p className="text-[14px] text-[var(--muted)] leading-relaxed">
                        {project.summary}
                      </p>
                      <div className="pt-1 text-[13px] text-[var(--subtle)]">
                        Outils : {project.stack.join(' · ')}
                      </div>
                    </div>
                  </div>
                </button>

                <div className="px-6 pb-5 pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-2 text-[14px] font-medium">
                  <button
                    type="button"
                    onClick={() => openProjectView(project)}
                    className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline cursor-pointer min-h-[44px]"
                  >
                    <span>{project.hasWorkflow ? 'Ouvrir le schéma interactif' : 'Voir les détails'}</span>
                    <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
                  </button>
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12.5px] font-normal text-[var(--muted)] hover:text-[var(--accent)] underline underline-offset-2 truncate max-w-[210px] min-h-[44px]"
                    >
                      <span>{project.demoLabel || project.demoUrl}</span>
                      {project.demoLabel && <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />}
                    </a>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SECTION 3 : UN PETIT BESOIN ? PARLONS-EN (Formulaire discret) */}
      <section id="devis" className="scroll-mt-24 pt-16 border-t border-[var(--hairline)] space-y-10">
        <Reveal>
          <div className="bg-[var(--surface)] rounded-[10px] p-6 sm:p-10 space-y-6">
            <div className="max-w-xl space-y-1.5">
              <div className="text-[13px] font-medium text-[var(--accent)]">
                Coup de main bureautique ou numérique
              </div>
              <h2 className="text-[24px] sm:text-[28px] font-light text-[var(--ink)] tracking-[-0.02em]">
                Un petit besoin ? Parlons-en
              </h2>
              <p className="text-[14px] text-[var(--muted)]">
                Si vous avez besoin d’un coup de main ponctuel sur Word, Excel, PowerPoint, Canva ou un essai simple sur n8n/Zapier, laissez votre nom et votre contact.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="quote-name" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                  Votre nom *
                </label>
                <input
                  id="quote-name"
                  type="text"
                  value={quoteName}
                  onChange={(e) => {
                    setQuoteName(e.target.value);
                    if (quoteError) setQuoteError('');
                  }}
                  placeholder="Nom et prénom"
                  className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)]"
                />
              </div>

              <div>
                <label htmlFor="quote-contact" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                  Téléphone, WhatsApp ou e-mail *
                </label>
                <input
                  id="quote-contact"
                  type="text"
                  value={quoteContact}
                  onChange={(e) => {
                    setQuoteContact(e.target.value);
                    if (quoteError) setQuoteError('');
                  }}
                  placeholder="Ex : +242 06 ... ou e-mail"
                  className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)]"
                />
              </div>

              <CustomSelect
                id="quote-service-select"
                label="Sujet"
                value={quoteService}
                options={serviceOptions}
                onChange={setQuoteService}
              />

              <CustomSelect
                id="quote-delay-select"
                label="Délai souhaité"
                value={quoteDelay}
                options={delayOptions}
                onChange={setQuoteDelay}
              />

              <div className="md:col-span-2">
                <label htmlFor="quote-details" className="block text-[13px] font-medium text-[var(--ink)] mb-1.5">
                  Précisions (optionnel)
                </label>
                <input
                  id="quote-details"
                  type="text"
                  value={quoteDetails}
                  onChange={(e) => setQuoteDetails(e.target.value)}
                  placeholder="Décrivez brièvement ce dont vous avez besoin"
                  className="w-full h-[44px] px-3.5 rounded-[6px] bg-[var(--surface-elevated)] border border-[var(--hairline)] text-[14px] text-[var(--ink)] placeholder:text-[var(--subtle)]"
                />
              </div>
            </div>

            {quoteError && (
              <p role="alert" className="text-[13px] font-medium text-red-600 dark:text-red-400">
                {quoteError}
              </p>
            )}

            {quoteSuccess && (
              <p role="status" className="text-[13px] font-medium text-emerald-700 dark:text-emerald-400">
                {quoteSuccess}
              </p>
            )}

            <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleQuoteDirectSubmit}
                disabled={isSubmittingQuote}
                className="btn-secondary w-full sm:w-auto gap-1.5"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isSubmittingQuote ? 'Envoi...' : 'Enregistrer la demande'}</span>
              </button>
              <a
                href={builtQuote.mailtoUrl}
                onClick={(e) => handleQuoteChannelClick(e, 'email')}
                className="btn-secondary w-full sm:w-auto"
              >
                Envoyer par e-mail
              </a>
              <a
                href={builtQuote.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => handleQuoteChannelClick(e, 'whatsapp')}
                className="btn-primary group w-full sm:w-auto"
              >
                <span>Envoyer sur WhatsApp</span>
                <ChevronRight className="w-4 h-4 chevron-slide" aria-hidden="true" />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ACCESSIBLE PROJECT DETAIL MODAL */}
      {selectedProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          onClick={() => setSelectedProject(null)}
        >
          <div
            ref={modalRef}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-6 sm:p-8 space-y-6"
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
              <div>
                <div className="text-[12px] font-medium text-[var(--accent)]">
                  {selectedProject.categoryLabel} · {selectedProject.badge}
                </div>
                <h3 id="project-modal-title" className="text-[22px] font-medium text-[var(--ink)] mt-1">
                  {selectedProject.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Fermer la fiche projet"
                className="w-9 h-9 rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedProject.screenshots && selectedProject.screenshots.length > 0 && (
              <div className="space-y-3">
                <div className="rounded-[8px] overflow-hidden border border-[var(--hairline)] bg-[var(--surface)]">
                  <img
                    src={
                      (selectedProject.screenshots[activeShotIdx] || selectedProject.screenshots[0]).src
                    }
                    alt={
                      (selectedProject.screenshots[activeShotIdx] || selectedProject.screenshots[0]).alt
                    }
                    className="w-full h-auto max-h-[340px] object-contain mx-auto block"
                  />
                  {(selectedProject.screenshots[activeShotIdx] || selectedProject.screenshots[0]).caption && (
                    <div className="px-3.5 py-2 border-t border-[var(--hairline)] text-[12.5px] text-[var(--muted)] bg-[var(--surface)]">
                      {(selectedProject.screenshots[activeShotIdx] || selectedProject.screenshots[0]).caption}
                    </div>
                  )}
                </div>

                {selectedProject.screenshots.length > 1 && (
                  <div className="grid grid-cols-2 gap-3">
                    {selectedProject.screenshots.map((shot, idx) => {
                      const active = idx === activeShotIdx;
                      return (
                        <button
                          key={shot.src}
                          type="button"
                          onClick={() => setActiveShotIdx(idx)}
                          className={`rounded-[6px] overflow-hidden border text-left transition-all cursor-pointer bg-[var(--surface)] ${
                            active
                              ? 'border-[var(--accent)] ring-2 ring-[var(--accent)]/25'
                              : 'border-[var(--hairline)] opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={shot.src}
                            alt={shot.alt}
                            className="w-full aspect-[16/9] object-contain block"
                          />
                          {shot.caption && (
                            <div className="px-2.5 py-1.5 text-[12px] font-medium text-[var(--ink)] truncate border-t border-[var(--hairline)] bg-[var(--surface)]">
                              {shot.caption}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-5 text-[15px] leading-relaxed">
              <div className="space-y-1">
                <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
                  1. Ce qui a été fait
                </div>
                <p className="text-[var(--muted)]">{selectedProject.workDone}</p>
              </div>

              <div className="space-y-1.5 pt-4 border-t border-[var(--hairline)]">
                <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
                  2. Outils utilisés
                </div>
                <p className="text-[var(--ink)] font-medium text-[14px]">
                  {selectedProject.stack.join(' · ')}
                </p>
              </div>

              <div className="space-y-1 pt-4 border-t border-[var(--hairline)]">
                <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
                  3. Résultat honnête
                </div>
                <p className="text-[var(--muted)]">{selectedProject.honestResult}</p>
              </div>

              {selectedProject.demoUrl && (
                <div className="space-y-1 pt-4 border-t border-[var(--hairline)]">
                  <div className="text-[12px] font-medium text-[var(--subtle)] uppercase tracking-wider">
                    Lien du site
                  </div>
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-[14px] font-medium text-[var(--accent)] hover:underline break-all"
                  >
                    {selectedProject.demoUrl}
                  </a>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--hairline)] flex flex-wrap items-center justify-between gap-3">
              <button type="button" onClick={() => setSelectedProject(null)} className="btn-secondary">
                Fermer
              </button>
              <div className="flex flex-wrap items-center gap-2.5">
                {selectedProject.demoUrl && (
                  <a
                    href={selectedProject.demoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                  >
                    Voir le site
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedProject.title;
                    setSelectedProject(null);
                    onOpenContact(title);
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
      )}

      {/* LAZY-LOADED MENUAFRICA INTERACTIVE WORKFLOW MODAL */}
      {isMenuAfricaWorkflowOpen && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-label="Chargement du schéma MenuAfrica"
            >
              <div className="rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] px-6 py-4 text-[14px] text-[var(--ink)]">
                Chargement du schéma interactif MenuAfrica…
              </div>
            </div>
          }
        >
          <MenuAfricaWorkflowModal
            onClose={() => setIsMenuAfricaWorkflowOpen(false)}
            onOpenContact={onOpenContact}
          />
        </Suspense>
      )}

      {/* LAZY-LOADED FACEBOOK ADS PROJECT 2 MODAL */}
      {isFacebookAdsOpen && (
        <Suspense
          fallback={
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
              role="dialog"
              aria-modal="true"
              aria-label="Chargement de la fiche Facebook Ads"
            >
              <div className="rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] px-6 py-4 text-[14px] text-[var(--ink)]">
                Chargement de la fiche projet…
              </div>
            </div>
          }
        >
          <FacebookAdsProjectModal
            onClose={() => setIsFacebookAdsOpen(false)}
            onOpenContact={onOpenContact}
          />
        </Suspense>
      )}

    </div>
  );
}
