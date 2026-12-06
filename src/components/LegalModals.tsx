import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { LegalDocType } from '../utils/storage.ts';
import { PERSONAL_INFO } from '../data/portfolioData.ts';

interface LegalModalProps {
  activeDoc: LegalDocType | null;
  onClose: () => void;
  onOpenCookiePrefs: () => void;
}

export function LegalModal({ activeDoc, onClose, onOpenCookiePrefs }: LegalModalProps) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activeDoc) return;

    const prevFocused = document.activeElement as HTMLElement | null;
    const container = dialogRef.current;
    if (container) {
      const closeBtn = container.querySelector<HTMLElement>('button');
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
  }, [activeDoc, onClose]);

  if (!activeDoc) return null;

  const titles: Record<LegalDocType, string> = {
    confidentialite: 'Politique de confidentialité',
    cgu: "Conditions Générales d'Utilisation (CGU)",
    cookies: 'Politique relative aux cookies',
    mentions: 'Mentions légales',
  };

  const lastUpdatedByDoc: Record<LegalDocType, string> = {
    confidentialite: '17 novembre 2026',
    mentions: '17 novembre 2026',
    cgu: '6 décembre 2026',
    cookies: '6 décembre 2026',
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-[10px] bg-[var(--surface-elevated)] border border-[var(--hairline)] shadow-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--hairline)]">
          <div>
            <h2 id="legal-modal-title" className="text-[22px] font-medium text-[var(--ink)]">
              {titles[activeDoc]}
            </h2>
            <p className="text-[13px] text-[var(--muted)] mt-1 tnum">
              Dernière mise à jour : {lastUpdatedByDoc[activeDoc]}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fenêtre légale"
            className="w-9 h-9 rounded-[6px] flex items-center justify-center text-[var(--muted)] hover:text-[var(--ink)] hover:bg-[var(--surface)] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeDoc === 'confidentialite' && (
          <div className="space-y-4 text-[14px] text-[var(--muted)] leading-relaxed">
            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">1. Éditeur et responsable du traitement</h3>
              <p>
                Éditeur : <span className="text-[var(--ink)]">{PERSONAL_INFO.legalEditorName}</span> ({PERSONAL_INFO.legalEditorStatus}) —{' '}
                <a href={`mailto:${PERSONAL_INFO.legalEditorEmail}`} className="text-[var(--accent)] underline">
                  {PERSONAL_INFO.legalEditorEmail}
                </a>.
              </p>
              <p>
                Directeur de la publication &amp; contact dossier : <span className="text-[var(--ink)]">{PERSONAL_INFO.legalEditorName}</span> —{' '}
                <a href={`mailto:${PERSONAL_INFO.email}`} className="text-[var(--accent)] underline">
                  {PERSONAL_INFO.email}
                </a>.
              </p>
            </section>

            <section className="space-y-2">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">2. Données collectées</h3>
              <p>
                <strong className="font-medium text-[var(--ink)]">Ce que vous me transmettez.</strong> Lorsque vous utilisez un formulaire de contact, vous transmettez volontairement votre nom, votre téléphone ou votre e-mail et le contenu de votre message.
              </p>
              <p>
                <strong className="font-medium text-[var(--ink)]">Données techniques.</strong> Comme pour tout site internet, l’hébergeur (Cloudflare) traite des données techniques de connexion (adresse IP, date et heure, pages consultées) pour assurer le fonctionnement et la sécurité du site. Si vous arrivez par le QR code de mon CV, l’adresse du lien peut contenir une indication d’origine. Elle ne sert pas à vous identifier.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">3. Finalités et base légale</h3>
              <p>
                Ces informations servent exclusivement à répondre à vos propositions de stage en entreprise ou demandes d’échanges sur des besoins numériques simples, sur la base de votre démarche volontaire.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">4. Durée de conservation et destinataires</h3>
              <p>
                Les échanges reçus sont conservés le temps du suivi de candidature ou du besoin échangé, et au maximum 24 mois après le dernier contact. Glory Marion MOUNDONGO (nom de travail : Valry Moun) en est l’unique destinataire ; aucune donnée n’est cédée à des tiers.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">5. Hébergeur</h3>
              <p>
                Hébergement du site : {PERSONAL_INFO.hostInfo}.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">6. Vos droits</h3>
              <p>
                Vous disposez d’un droit d’accès, de rectification et de suppression de vos données en écrivant à{' '}
                <a href={`mailto:${PERSONAL_INFO.email}`} className="text-[var(--accent)] underline">
                  {PERSONAL_INFO.email}
                </a>.
              </p>
            </section>
          </div>
        )}

        {activeDoc === 'cgu' && (
          <div className="space-y-4 text-[14px] text-[var(--muted)] leading-relaxed">
            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">1. Objet du site</h3>
              <p>
                Ce site est le portfolio personnel de <span className="text-[var(--ink)] font-medium">Glory Marion MOUNDONGO</span> (nom de travail : <span className="text-[var(--ink)] font-medium">{PERSONAL_INFO.legalEditorName}</span>). Il présente son parcours, ses bases en gestion et ses projets numériques en vue d’un stage de 3 à 6 mois en commerce, comptabilité, recouvrement ou management à Brazzaville.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">2. Accès et prise de contact</h3>
              <p>
                La consultation du site est gratuite et libre d’accès. Les formulaires et boutons de contact permettent uniquement de préparer un message transmis par vos soins via e-mail ou WhatsApp, sans créer d’engagement automatique ni de relation contractuelle.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">3. Propriété intellectuelle</h3>
              <p>
                Les textes, maquettes, schémas et présentations créés pour ce site appartiennent à Glory Marion MOUNDONGO (nom de travail : {PERSONAL_INFO.legalEditorName}), sauf mention contraire. Les noms et marques d’outils tiers cités demeurent la propriété de leurs détenteurs respectifs. Toute reproduction à des fins commerciales sans accord préalable est interdite.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">4. Simulations fictives et projets présentés</h3>
              <p>
                Les modèles interactifs (recouvrement, commerce, comptabilité, management) utilisent exclusivement des données fictives à but pédagogique. Les projets numériques présentés reflètent de façon transparente des travaux réels ou en cours de développement, sans garantie de continuité de service pour un usage externe.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">5. Liens externes et responsabilité</h3>
              <p>
                Le site peut renvoyer vers des liens externes (exemples en ligne, messagerie WhatsApp ou ouverture d’e-mail). L’éditeur n’est pas responsable du fonctionnement, du contenu ou des conditions propres à ces plateformes tierces, ni d’éventuelles indisponibilités techniques ponctuelles.
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">6. Loi applicable</h3>
              <p>
                Les présentes Conditions Générales d’Utilisation sont soumises au droit applicable en République du Congo (Brazzaville).
              </p>
            </section>
          </div>
        )}

        {activeDoc === 'cookies' && (
          <div className="space-y-4 text-[14px] text-[var(--muted)] leading-relaxed">
            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">1. Principe général</h3>
              <p>
                Ce site n’utilise aucun cookie publicitaire ni traceur de suivi inter-sites. Il recourt uniquement à deux clés techniques enregistrées dans le stockage local de votre navigateur (<code className="text-[var(--ink)]">localStorage</code>) pour mémoriser vos préférences d’affichage et votre choix de consentement.
              </p>
            </section>

            <div className="overflow-x-auto border border-[var(--hairline)] rounded-[8px]">
              <table className="w-full text-left text-[13px]">
                <thead className="bg-[var(--surface)] text-[var(--ink)] border-b border-[var(--hairline)]">
                  <tr>
                    <th className="py-2.5 px-3 font-medium">Nom / Clé</th>
                    <th className="py-2.5 px-3 font-medium">Catégorie</th>
                    <th className="py-2.5 px-3 font-medium">Finalité</th>
                    <th className="py-2.5 px-3 font-medium">Durée</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--hairline)]">
                  <tr>
                    <td className="py-2.5 px-3 font-mono text-[var(--ink)]">mm_cookie_consent_v1</td>
                    <td className="py-2.5 px-3">Essentiel (stockage local)</td>
                    <td className="py-2.5 px-3">Enregistrement de votre choix sur la bannière de consentement</td>
                    <td className="py-2.5 px-3">Jusqu’à suppression ou modification dans le navigateur</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-mono text-[var(--ink)]">mm_theme_v1</td>
                    <td className="py-2.5 px-3">Essentiel (stockage local)</td>
                    <td className="py-2.5 px-3">Mémorisation de votre préférence entre thème clair et thème sombre</td>
                    <td className="py-2.5 px-3">Jusqu’à suppression ou modification dans le navigateur</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-[var(--ink)]">Mesure d’audience</td>
                    <td className="py-2.5 px-3">Optionnelle (désactivée par défaut)</td>
                    <td className="py-2.5 px-3">Prévue uniquement en cas d’accord explicite ; aucun outil d’analyse tiers n’est chargé actuellement</td>
                    <td className="py-2.5 px-3">Aucune donnée collectée sans accord</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">2. Gérer ou modifier vos choix</h3>
              <p>
                Vous pouvez modifier ou retirer votre choix à tout moment via le bouton ci-dessous, le lien « Gérer mes cookies » en bas de page, ou en effaçant les données de site depuis les paramètres de votre navigateur.
              </p>
            </section>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCookiePrefs();
                }}
                className="btn-secondary"
              >
                Gérer mes choix de cookies
              </button>
            </div>
          </div>
        )}

        {activeDoc === 'mentions' && (
          <div className="space-y-4 text-[14px] text-[var(--muted)] leading-relaxed">
            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">Éditeur du site</h3>
              <p>
                <span className="text-[var(--ink)] font-medium">{PERSONAL_INFO.legalEditorName}</span> — {PERSONAL_INFO.legalEditorStatus}.<br />
                Email éditeur :{' '}
                <a href={`mailto:${PERSONAL_INFO.legalEditorEmail}`} className="text-[var(--accent)] underline">
                  {PERSONAL_INFO.legalEditorEmail}
                </a>
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">Directeur de la publication &amp; identité</h3>
              <p>
                <span className="text-[var(--ink)] font-medium">{PERSONAL_INFO.legalEditorName}</span> — Nom de travail utilisé sur ce site (il s’agit de la même personne que <span className="text-[var(--ink)] font-medium">{PERSONAL_INFO.publicationDirector}</span>, titulaire d’une Licence Professionnelle en Administration des Entreprises, LPAE, ESGAE).
              </p>
              <p>
                Localisation : {PERSONAL_INFO.location}<br />
                Email :{' '}
                <a href={`mailto:${PERSONAL_INFO.email}`} className="text-[var(--accent)] underline">
                  {PERSONAL_INFO.email}
                </a>
                <br />
                Téléphones : {PERSONAL_INFO.phone1} / {PERSONAL_INFO.phone2}
              </p>
            </section>

            <section className="space-y-1">
              <h3 className="text-[15px] font-medium text-[var(--ink)]">Hébergement</h3>
              <p>
                {PERSONAL_INFO.hostInfo}
              </p>
            </section>
          </div>
        )}

        <div className="pt-4 border-t border-[var(--hairline)] flex justify-end">
          <button type="button" onClick={onClose} className="btn-primary">
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
