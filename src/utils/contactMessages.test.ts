import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STAGE_CONTACT_TOPICS,
  DIGITAL_CONTACT_TOPICS,
  getTopicsForOrigin,
  getOriginLabel,
  buildContactMessage,
  buildQuickContactLinks,
} from './contactMessages.ts';

test('getTopicsForOrigin and getOriginLabel distinguish Profil & Stage vs Digital Web', () => {
  assert.equal(getOriginLabel('stage'), 'Profil & Stage');
  assert.equal(getOriginLabel('digital'), 'Digital Web');
  assert.deepEqual(getTopicsForOrigin('stage'), STAGE_CONTACT_TOPICS);
  assert.deepEqual(getTopicsForOrigin('digital'), DIGITAL_CONTACT_TOPICS);
});

test('buildContactMessage generates stage-specific subject, body, whatsappUrl, and mailtoUrl', () => {
  const built = buildContactMessage({
    origin: 'stage',
    senderName: 'Claire Dubois',
    senderContact: '+242 06 555 01 01',
    topic: STAGE_CONTACT_TOPICS[0],
    message: 'Disponible mardi à 10h pour un entretien.',
  });

  assert.equal(built.origin, 'stage');
  assert.equal(built.originLabel, 'Profil & Stage');
  assert.equal(
    built.subject,
    '[Profil & Stage] Proposer un entretien (stage 3 à 6 mois) — Claire Dubois'
  );
  assert.match(built.body, /Origine : Profil & Stage/);
  assert.match(built.body, /Nom : Claire Dubois/);
  assert.match(built.body, /Disponible mardi à 10h/);
  assert.ok(built.whatsappUrl.startsWith('https://wa.me/242061133815?text='));
  assert.ok(built.mailtoUrl.startsWith('mailto:glory3marrion71@gmail.com?subject='));
  assert.ok(decodeURIComponent(built.whatsappUrl).includes('[Profil & Stage]') || decodeURIComponent(built.whatsappUrl).includes('Origine : Profil & Stage'));
});

test('buildContactMessage generates digital-specific project and service messages', () => {
  const projectMsg = buildContactMessage({
    origin: 'digital',
    senderName: 'Marc K.',
    senderContact: 'marc@exemple.cg',
    projectTitle: 'Relances automatisées avec n8n',
    message: 'Nous voulons adapter ce scénario à nos factures.',
  });

  assert.equal(projectMsg.origin, 'digital');
  assert.equal(projectMsg.originLabel, 'Digital Web');
  assert.equal(
    projectMsg.subject,
    '[Digital Web] Relances automatisées avec n8n — Marc K.'
  );
  assert.match(projectMsg.body, /Origine : Digital Web/);
  assert.match(projectMsg.body, /Projet concerné : Relances automatisées avec n8n/);

  const serviceMsg = buildContactMessage({
    origin: 'digital',
    senderName: 'Aline N.',
    senderContact: '+242 06 900 12 34',
    service: 'Tableau Excel ou présentation Canva / PowerPoint',
    delay: 'Cette semaine',
    message: 'Tableau mensuel de suivi.',
  });

  assert.equal(
    serviceMsg.subject,
    '[Digital Web] Tableau Excel ou présentation Canva / PowerPoint — Aline N.'
  );
  assert.match(serviceMsg.body, /Besoin : Tableau Excel ou présentation Canva \/ PowerPoint/);
  assert.match(serviceMsg.body, /Délai souhaité : Cette semaine/);
  assert.match(serviceMsg.body, /Précisions : Tableau mensuel de suivi\./);

  const openQuickFormMsg = buildContactMessage({
    origin: 'digital',
    senderName: 'Jean B.',
    senderContact: '+242 06 123 45 67',
    service: 'Mise en page rapport financier',
    message: 'Besoin rapide pour demain.',
  });
  assert.equal(
    openQuickFormMsg.subject,
    '[Digital Web] Mise en page rapport financier — Jean B.'
  );
  assert.equal(/Délai souhaité/.test(openQuickFormMsg.body), false);
});

test('buildQuickContactLinks builds context-aware links without user input', () => {
  const stageQuick = buildQuickContactLinks('stage');
  const digitalQuick = buildQuickContactLinks('digital', 'Site vitrine avec IA');

  assert.match(stageQuick.subject, /^\[Profil & Stage\]/);
  assert.match(stageQuick.body, /profil LPAE \(ESGAE\)/);

  assert.match(digitalQuick.subject, /^\[Digital Web\] Site vitrine avec IA/);
  assert.match(digitalQuick.body, /Projet concerné : Site vitrine avec IA/);
});
