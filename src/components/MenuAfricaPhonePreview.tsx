import { MENUAFRICA_WORKFLOW_META, OrderProgressStage, getStepById } from '../data/menuAfricaWorkflow.ts';

interface MenuAfricaPhonePreviewProps {
  activeStepId: string;
}

const STAGE_INDEX: Record<OrderProgressStage, number> = {
  Parcourir: 0,
  Sélection: 1,
  Panier: 2,
  Commande: 3,
  Avis: 3,
};

export function MenuAfricaPhonePreview({ activeStepId }: MenuAfricaPhonePreviewProps) {
  const step = getStepById(activeStepId);
  const progressStage: OrderProgressStage = step?.etapeProgression ?? 'Parcourir';
  const activeRailIdx = STAGE_INDEX[progressStage];

  return (
    <div className="rounded-[10px] border border-[var(--hairline)] bg-[var(--surface)] p-4 flex flex-col items-center gap-3">
      <div className="w-full flex items-center justify-between text-[11px] font-medium text-[var(--subtle)]">
        <span>Aperçu téléphone (schéma)</span>
        <span className="tnum">Étape {step && step.numero <= 7 ? `${step.numero}/7` : 'Ext.'}</span>
      </div>

      {/* Pure geometric SVG phone shell */}
      <svg
        viewBox="0 0 220 390"
        className="w-full max-w-[205px] h-auto drop-shadow-sm"
        role="img"
        aria-label={`Maquette schématique téléphone pour ${step?.titre ?? 'MenuAfrica'}`}
      >
        <rect
          x="6"
          y="6"
          width="208"
          height="378"
          rx="26"
          fill="var(--surface-elevated)"
          stroke="var(--hairline)"
          strokeWidth="2"
        />
        <rect x="82" y="18" width="56" height="6" rx="3" fill="var(--hairline)" />
        <rect
          x="16"
          y="34"
          width="188"
          height="326"
          rx="16"
          fill="var(--bg)"
          stroke="var(--hairline)"
          strokeWidth="1"
        />

        {/* Persistent order progress rail: Parcourir -> Sélection -> Panier -> Commande */}
        <g transform="translate(24, 46)">
          <rect x="0" y="0" width="172" height="24" rx="6" fill="var(--surface)" />
          {MENUAFRICA_WORKFLOW_META.progressionCommande.map((label, idx) => {
            const x = 6 + idx * 41;
            const isCurrent = idx === activeRailIdx;
            const isDone = idx < activeRailIdx;
            return (
              <g key={label} transform={`translate(${x}, 4)`}>
                <rect
                  x="0"
                  y="0"
                  width="38"
                  height="16"
                  rx="4"
                  fill={isCurrent ? '#E87722' : isDone ? 'var(--ink)' : 'transparent'}
                  opacity={isDone ? 0.14 : 1}
                />
                <text
                  x="19"
                  y="11"
                  textAnchor="middle"
                  fontSize="6.5"
                  fontWeight={isCurrent ? '700' : '500'}
                  fill={isCurrent ? '#0A2540' : 'var(--muted)'}
                >
                  {label}
                </text>
              </g>
            );
          })}
        </g>

        {activeStepId === 'etape-1' && (
          <g transform="translate(24, 84)">
            <text x="86" y="14" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="var(--ink)">
              Scan sur table
            </text>
            <rect
              x="36"
              y="28"
              width="100"
              height="100"
              rx="10"
              fill="var(--surface)"
              stroke="#E87722"
              strokeWidth="1.75"
              strokeDasharray="6 4"
            />
            <rect x="52" y="44" width="20" height="20" rx="2" fill="var(--ink)" />
            <rect x="57" y="49" width="10" height="10" rx="1" fill="var(--bg)" />
            <rect x="100" y="44" width="20" height="20" rx="2" fill="var(--ink)" />
            <rect x="105" y="49" width="10" height="10" rx="1" fill="var(--bg)" />
            <rect x="52" y="92" width="20" height="20" rx="2" fill="var(--ink)" />
            <rect x="57" y="97" width="10" height="10" rx="1" fill="var(--bg)" />
            <rect x="80" y="52" width="12" height="12" rx="1.5" fill="#E87722" />
            <rect x="80" y="72" width="22" height="10" rx="1.5" fill="var(--ink)" opacity="0.65" />
            <rect x="98" y="90" width="22" height="22" rx="2" fill="var(--ink)" opacity="0.8" />
            <rect x="14" y="148" width="144" height="34" rx="7" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="86" y="162" textAnchor="middle" fontSize="7.5" fill="var(--subtle)">
              Lien court opaque détecté
            </text>
            <text x="86" y="175" textAnchor="middle" fontSize="9" fontWeight="600" fill="var(--ink)">
              /q/Kx7mP2nR
            </text>
            <rect x="14" y="196" width="144" height="32" rx="7" fill="var(--surface)" />
            <text x="86" y="215" textAnchor="middle" fontSize="8" fill="var(--muted)">
              Session 2 h ouverte · sans compte
            </text>
          </g>
        )}

        {activeStepId === 'etape-2' && (
          <g transform="translate(24, 82)">
            <rect x="0" y="0" width="172" height="60" rx="8" fill="#0A2540" />
            <circle cx="28" cy="30" r="14" fill="#E87722" />
            <rect x="48" y="20" width="84" height="8" rx="3" fill="#FFFFFF" />
            <rect x="48" y="34" width="58" height="6" rx="2" fill="#FFFFFF" opacity="0.65" />
            <rect x="0" y="70" width="48" height="18" rx="5" fill="#E87722" />
            <text x="24" y="82" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="#0A2540">
              Plats
            </text>
            <rect x="54" y="70" width="52" height="18" rx="5" fill="var(--surface)" />
            <text x="80" y="82" textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              Grillades
            </text>
            <rect x="112" y="70" width="56" height="18" rx="5" fill="var(--surface)" />
            <text x="140" y="82" textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              Boissons
            </text>
            <rect x="0" y="98" width="172" height="58" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <rect x="8" y="106" width="42" height="42" rx="6" fill="var(--hairline)" />
            <rect x="58" y="110" width="82" height="8" rx="2" fill="var(--ink)" />
            <rect x="58" y="124" width="60" height="6" rx="2" fill="var(--subtle)" opacity="0.6" />
            <rect x="58" y="138" width="44" height="8" rx="2" fill="#E87722" opacity="0.85" />
            <rect x="0" y="164" width="172" height="58" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <rect x="8" y="172" width="42" height="42" rx="6" fill="var(--hairline)" />
            <rect x="58" y="176" width="76" height="8" rx="2" fill="var(--ink)" />
            <rect x="58" y="190" width="90" height="6" rx="2" fill="var(--subtle)" opacity="0.6" />
            <text x="58" y="210" fontSize="7.5" fontWeight="600" fill="var(--subtle)">
              Épuisé aujourd’hui
            </text>
          </g>
        )}

        {activeStepId === 'etape-3' && (
          <g transform="translate(24, 84)">
            <rect x="0" y="0" width="172" height="40" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <circle cx="20" cy="20" r="10" fill="#E87722" opacity="0.2" stroke="#E87722" strokeWidth="1.2" />
            <text x="20" y="23" textAnchor="middle" fontSize="7.5" fontWeight="700" fill="var(--ink)">
              FR
            </text>
            <text x="40" y="17" fontSize="8" fontWeight="600" fill="var(--ink)">
              Langue &amp; Thème
            </text>
            <text x="40" y="29" fontSize="6.8" fill="var(--subtle)">
              4 confirmées (+3 à venir)
            </text>
            {[
              { label: 'Français', x: 0, y: 50, active: false },
              { label: 'English', x: 88, y: 50, active: false },
              { label: 'العربية (RTL)', x: 0, y: 84, active: true },
              { label: '中文', x: 88, y: 84, active: false },
            ].map((lang) => (
              <g key={lang.label} transform={`translate(${lang.x}, ${lang.y})`}>
                <rect
                  x="0"
                  y="0"
                  width="84"
                  height="26"
                  rx="6"
                  fill={lang.active ? '#E87722' : 'var(--surface)'}
                  stroke={lang.active ? '#E87722' : 'var(--hairline)'}
                />
                <text
                  x="42"
                  y="16"
                  textAnchor="middle"
                  fontSize="7.8"
                  fontWeight={lang.active ? '700' : '500'}
                  fill={lang.active ? '#0A2540' : 'var(--ink)'}
                >
                  {lang.label}
                </text>
              </g>
            ))}
            <rect x="0" y="124" width="172" height="72" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="160" y="142" textAnchor="end" fontSize="8" fontWeight="600" fill="var(--ink)">
              قائمة الطعام · RTL
            </text>
            <rect x="44" y="152" width="116" height="6" rx="2" fill="var(--muted)" opacity="0.6" />
            <rect x="74" y="164" width="86" height="6" rx="2" fill="var(--subtle)" opacity="0.5" />
            <text x="16" y="184" fontSize="8" fontWeight="700" fill="var(--ink)">
              Prix inchangé
            </text>
            <rect x="0" y="206" width="172" height="28" rx="6" fill="var(--surface)" />
            <text x="86" y="223" textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              Bascule clair / sombre mémorisée
            </text>
          </g>
        )}

        {activeStepId === 'etape-4' && (
          <g transform="translate(24, 82)">
            <rect x="0" y="0" width="172" height="26" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <circle cx="14" cy="13" r="4.5" fill="none" stroke="var(--subtle)" strokeWidth="1.4" />
            <text x="24" y="16" fontSize="7.8" fill="var(--subtle)">
              Rechercher · Trier par prix
            </text>
            <rect x="0" y="36" width="172" height="128" rx="9" fill="var(--surface)" stroke="#E87722" strokeWidth="1.4" />
            <circle cx="18" cy="54" r="9" fill="#E87722" />
            <text x="18" y="57" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0A2540">
              ✦
            </text>
            <text x="34" y="53" fontSize="8.5" fontWeight="700" fill="var(--ink)">
              Bibin AI (carte du resto)
            </text>
            <text x="34" y="64" fontSize="6.8" fill="var(--subtle)">
              Aide au choix · Allergènes · Accords
            </text>
            <rect x="10" y="76" width="112" height="22" rx="6" fill="var(--bg)" />
            <text x="16" y="90" fontSize="7.2" fill="var(--ink)">
              « Plat sans piment + boisson ? »
            </text>
            <rect x="26" y="106" width="136" height="46" rx="6" fill="var(--surface-elevated)" stroke="var(--hairline)" />
            <text x="34" y="121" fontSize="7.2" fontWeight="600" fill="var(--ink)">
              Suggestion sur la carte :
            </text>
            <text x="34" y="133" fontSize="7" fill="var(--muted)">
              Poulet braisé doux + jus bissap
            </text>
            <text x="34" y="144" fontSize="6.5" fill="var(--subtle)">
              Jamais intrusif · ne commande pas
            </text>
            <rect x="0" y="176" width="172" height="46" rx="8" fill="var(--surface)" />
            <text x="86" y="196" textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              Filtrage instantané · plats épuisés
            </text>
            <text x="86" y="210" textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              signalés directement en base
            </text>
          </g>
        )}

        {activeStepId === 'etape-5' && (
          <g transform="translate(24, 82)">
            <rect x="0" y="0" width="172" height="84" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <circle cx="86" cy="42" r="24" fill="#E87722" opacity="0.2" />
            <circle cx="86" cy="42" r="14" fill="var(--ink)" opacity="0.2" />
            <text x="86" y="45" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="var(--ink)">
              Fiche plat
            </text>
            <rect x="0" y="94" width="110" height="9" rx="2" fill="var(--ink)" />
            <rect x="130" y="94" width="42" height="9" rx="2" fill="#E87722" />
            <rect x="0" y="110" width="156" height="6" rx="2" fill="var(--subtle)" opacity="0.55" />
            <rect x="0" y="120" width="128" height="6" rx="2" fill="var(--subtle)" opacity="0.4" />
            <rect x="0" y="138" width="54" height="24" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="27" y="153" textAnchor="middle" fontSize="7.5" fill="var(--ink)">
              Vues
            </text>
            <rect x="59" y="138" width="54" height="24" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="86" y="153" textAnchor="middle" fontSize="7.5" fill="var(--ink)">
              ♥ J’aime
            </text>
            <rect x="118" y="138" width="54" height="24" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="145" y="153" textAnchor="middle" fontSize="7.5" fill="var(--ink)">
              Partager
            </text>
            <rect x="0" y="182" width="172" height="32" rx="7" fill="#E87722" />
            <text x="86" y="201" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0A2540">
              Ajouter au panier
            </text>
          </g>
        )}

        {activeStepId === 'etape-6' && (
          <g transform="translate(24, 82)">
            <rect x="0" y="0" width="172" height="58" rx="8" fill="var(--surface)" opacity="0.55" />
            <rect x="10" y="14" width="90" height="7" rx="2" fill="var(--subtle)" opacity="0.4" />
            <rect x="10" y="28" width="120" height="6" rx="2" fill="var(--subtle)" opacity="0.3" />
            <rect x="0" y="68" width="172" height="164" rx="12" fill="var(--surface-elevated)" stroke="#E87722" strokeWidth="1.5" />
            <rect x="70" y="76" width="32" height="3.5" rx="2" fill="var(--hairline)" />
            <text x="12" y="96" fontSize="8.5" fontWeight="700" fill="var(--ink)">
              Panier à portée du pouce
            </text>
            <rect x="12" y="106" width="148" height="28" rx="5" fill="var(--surface)" />
            <text x="20" y="123" fontSize="7.5" fill="var(--ink)">
              Plat 1 · ×1
            </text>
            <text x="150" y="123" textAnchor="end" fontSize="7.5" fontWeight="600" fill="var(--ink)">
              + / -
            </text>
            <rect x="12" y="140" width="148" height="28" rx="5" fill="var(--surface)" />
            <text x="20" y="157" fontSize="7.5" fill="var(--ink)">
              Boisson · ×2
            </text>
            <text x="150" y="157" textAnchor="end" fontSize="7.5" fontWeight="600" fill="var(--ink)">
              + / -
            </text>
            <text x="12" y="186" fontSize="7" fill="var(--subtle)">
              Conservé localement · expire 2 h
            </text>
            <rect x="12" y="196" width="148" height="26" rx="6" fill="#E87722" />
            <text x="86" y="212" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0A2540">
              Total · Valider
            </text>
          </g>
        )}

        {activeStepId === 'etape-7' && (
          <g transform="translate(24, 82)">
            <text x="86" y="12" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--ink)">
              3 gestes · Table identifiée
            </text>
            <rect x="0" y="24" width="82" height="34" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="41" y="44" textAnchor="middle" fontSize="7.8" fontWeight="600" fill="var(--ink)">
              Demander aide
            </text>
            <rect x="90" y="24" width="82" height="34" rx="6" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="131" y="44" textAnchor="middle" fontSize="7.8" fontWeight="600" fill="var(--ink)">
              Addition
            </text>
            <rect x="0" y="68" width="172" height="36" rx="7" fill="#E87722" />
            <text x="86" y="89" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0A2540">
              Envoyer la commande
            </text>
            <rect x="0" y="118" width="172" height="54" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="12" y="136" fontSize="7.8" fontWeight="700" fill="var(--ink)">
              Alerte WhatsApp équipe
            </text>
            <text x="12" y="149" fontSize="7" fill="var(--muted)">
              Table + heure + panier envoyé
            </text>
            <text x="12" y="162" fontSize="7" fill="var(--subtle)">
              Envoi optionnel caisse HubRise
            </text>
            <rect x="0" y="182" width="172" height="44" rx="8" fill="var(--surface)" />
            <text x="86" y="200" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="var(--ink)">
              Paiement à table aujourd’hui
            </text>
            <text x="86" y="214" textAnchor="middle" fontSize="7" fill="var(--subtle)">
              Stripe Connect : PRÉVU
            </text>
          </g>
        )}

        {activeStepId === 'extension-avis' && (
          <g transform="translate(24, 82)">
            <text x="86" y="12" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="var(--ink)">
              Après la commande
            </text>
            <rect x="0" y="24" width="172" height="48" rx="8" fill="var(--surface)" stroke="var(--hairline)" />
            <text x="86" y="42" textAnchor="middle" fontSize="11" fill="#E87722">
              ★ ★ ★ ★ ★
            </text>
            <text x="86" y="58" textAnchor="middle" fontSize="7" fill="var(--muted)">
              Avis client enregistré
            </text>
            <rect x="0" y="82" width="172" height="84" rx="8" fill="var(--surface)" stroke="#E87722" strokeWidth="1.2" />
            <text x="10" y="98" fontSize="7.5" fontWeight="700" fill="var(--ink)">
              Tableau de bord (exemple)
            </text>
            <text x="10" y="112" fontSize="7" fill="var(--muted)">
              • Tonalité &amp; thèmes extraits par IA
            </text>
            <text x="10" y="125" fontSize="7" fill="var(--muted)">
              • Brouillon de réponse proposé
            </text>
            <text x="10" y="138" fontSize="7" fill="var(--muted)">
              • Rapport hebdo (lundi) &amp; mensuel
            </text>
            <text x="10" y="154" fontSize="6.5" fill="var(--subtle)">
              Données illustratives uniquement
            </text>
            <rect x="0" y="178" width="172" height="44" rx="8" fill="var(--surface)" />
            <text x="86" y="198" textAnchor="middle" fontSize="7.5" fontWeight="600" fill="var(--ink)">
              Carte ajustée → visible à l’étape 2
            </text>
            <text x="86" y="211" textAnchor="middle" fontSize="7" fill="var(--subtle)">
              Boucle d’amélioration continue
            </text>
          </g>
        )}

        <rect x="74" y="370" width="72" height="4" rx="2" fill="var(--hairline)" />
      </svg>

      <p className="text-[12px] text-[var(--subtle)] text-center leading-snug">
        Illustration vectorielle sans capture réelle.
      </p>
    </div>
  );
}
