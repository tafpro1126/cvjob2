import { PERSONAL_INFO } from '../data/portfolioData.ts';
import { ActiveTab } from '../types.ts';

export type ContactChannel = 'whatsapp' | 'email' | 'direct';

export interface ContactMessageInput {
  origin: ActiveTab;
  channel?: ContactChannel;
  senderName?: string;
  senderContact?: string;
  topic?: string;
  service?: string;
  delay?: string;
  projectTitle?: string;
  message?: string;
}

export interface BuiltContactMessage {
  origin: ActiveTab;
  originLabel: string;
  topic: string;
  subject: string;
  body: string;
  whatsappUrl: string;
  mailtoUrl: string;
}

export const STAGE_CONTACT_TOPICS = [
  'Proposer un entretien (stage 3 à 6 mois)',
  'Demande d’informations sur mon parcours (LPAE / DAS 1 & 2)',
  'Prise de contact générale',
] as const;

export const DIGITAL_CONTACT_TOPICS = [
  'Un petit besoin numérique (bureautique, automatisation, web)',
  'Échanger à propos d’un projet Digital Web',
  'Prise de contact générale',
] as const;

export function getTopicsForOrigin(origin: ActiveTab): readonly string[] {
  return origin === 'digital' ? DIGITAL_CONTACT_TOPICS : STAGE_CONTACT_TOPICS;
}

export function getOriginLabel(origin: ActiveTab): string {
  return origin === 'digital' ? 'Digital Web' : 'Profil & Stage';
}

export function buildContactMessage(input: ContactMessageInput): BuiltContactMessage {
  const origin: ActiveTab = input.origin === 'digital' ? 'digital' : 'stage';
  const originLabel = getOriginLabel(origin);
  const name = (input.senderName || '').trim();
  const contact = (input.senderContact || '').trim();
  const details = (input.message || '').trim();
  const projectTitle = (input.projectTitle || '').trim();
  const service = (input.service || '').trim();
  const delay = (input.delay || '').trim();

  const defaultTopic =
    origin === 'digital' ? DIGITAL_CONTACT_TOPICS[0] : STAGE_CONTACT_TOPICS[0];
  const topic = (input.topic || '').trim() || defaultTopic;

  let subject: string;
  let body: string;

  if (origin === 'digital') {
    if (service) {
      subject = `[${originLabel}] ${service} — ${name || 'Nouvelle demande'}`;
      const lines = [
        'Bonjour Marion,',
        '',
        `Origine : ${originLabel}`,
        `Nom : ${name || 'Non précisé'}`,
        `Contact : ${contact || 'Non précisé'}`,
        `Besoin : ${service}`,
      ];
      if (delay) {
        lines.push(`Délai souhaité : ${delay}`);
      }
      lines.push(`Précisions : ${details || 'À préciser ensemble'}`);
      body = lines.join('\n');
    } else {
      subject = projectTitle
        ? `[${originLabel}] ${projectTitle} — ${name || 'Nouveau contact'}`
        : `[${originLabel}] ${topic}${name ? ` — ${name}` : ''}`;

      const lines = [
        'Bonjour Marion,',
        '',
        `Origine : ${originLabel}`,
        `Objet : ${topic}`,
      ];
      if (projectTitle) {
        lines.push(`Projet concerné : ${projectTitle}`);
      }
      lines.push(
        `Nom : ${name || 'Non précisé'}`,
        `Contact : ${contact || 'Non précisé'}`,
        '',
        details ||
          (projectTitle
            ? `Nous souhaitons échanger avec vous à propos du projet « ${projectTitle} ».`
            : 'Nous avons consulté votre espace Digital Web et souhaitons échanger au sujet d’un besoin numérique.')
      );
      body = lines.join('\n');
    }
  } else {
    subject = `[${originLabel}] ${topic}${name ? ` — ${name}` : ''}`;
    body = [
      'Bonjour Marion,',
      '',
      `Origine : ${originLabel}`,
      `Objet : ${topic}`,
      `Nom : ${name || 'Non précisé'}`,
      `Contact : ${contact || 'Non précisé'}`,
      '',
      details ||
        'Nous avons consulté votre profil LPAE (ESGAE) et souhaitons échanger avec vous au sujet d’un stage de 3 à 6 mois à Brazzaville.',
    ].join('\n');
  }

  const whatsappUrl = `https://wa.me/${PERSONAL_INFO.phone1Raw}?text=${encodeURIComponent(body)}`;
  const mailtoUrl = `mailto:${PERSONAL_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return {
    origin,
    originLabel,
    topic,
    subject,
    body,
    whatsappUrl,
    mailtoUrl,
  };
}

export function buildQuickContactLinks(origin: ActiveTab, projectTitle?: string) {
  return buildContactMessage({ origin, projectTitle });
}
