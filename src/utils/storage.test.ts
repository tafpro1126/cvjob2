import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInitialAnchor,
  hasCvVisitParam,
  resolveActiveNavSection,
  resolvePageForAnchor,
  resolveLegalHash,
  readCookiePreferences,
  saveCookiePreferences,
  isNotFoundRoute,
} from './storage';

test('resolveInitialAnchor always lands at top of Home unless an explicit valid section hash is present', () => {
  assert.equal(resolveInitialAnchor('', ''), null);
  assert.equal(resolveInitialAnchor('?src=cv', ''), null);
  assert.equal(resolveInitialAnchor('?tab=digital', ''), null);
  assert.equal(resolveInitialAnchor('?src=cv', '#home'), null);
  assert.equal(resolveInitialAnchor('?src=cv', '#stage'), 'stage');
  assert.equal(resolveInitialAnchor('', '#digital'), 'digital');
  assert.equal(resolveInitialAnchor('', '#projets'), 'projets');
  assert.equal(resolveInitialAnchor('', '#devis'), 'devis');
  assert.equal(resolveInitialAnchor('', '#contact'), 'contact');
  assert.equal(resolveInitialAnchor('', '#section-inconnue'), null);
});

test('resolvePageForAnchor separates Home and Digital Web pages cleanly', () => {
  assert.equal(resolvePageForAnchor(null), 'home');
  assert.equal(resolvePageForAnchor('home'), 'home');
  assert.equal(resolvePageForAnchor('stage'), 'home');
  assert.equal(resolvePageForAnchor('parcours'), 'home');
  assert.equal(resolvePageForAnchor('digital'), 'digital');
  assert.equal(resolvePageForAnchor('passerelle'), 'digital');
  assert.equal(resolvePageForAnchor('projets'), 'digital');
  assert.equal(resolvePageForAnchor('devis'), 'digital');
  assert.equal(resolvePageForAnchor('contact', 'home'), 'home');
  assert.equal(resolvePageForAnchor('contact', 'digital'), 'digital');
});

test('hasCvVisitParam detects ?src=cv tracking parameter accurately', () => {
  assert.equal(hasCvVisitParam('?src=cv'), true);
  assert.equal(hasCvVisitParam('?foo=1&src=cv'), true);
  assert.equal(hasCvVisitParam(''), false);
  assert.equal(hasCvVisitParam('?src=other'), false);
});

test('resolveActiveNavSection picks Home, Stage, Digital, or Contact accurately', () => {
  const homeSections = [
    { id: 'home' as const, top: 0 },
    { id: 'stage' as const, top: 720 },
    { id: 'contact' as const, top: 3200 },
  ];
  assert.equal(resolveActiveNavSection(homeSections, 0, 900, 4000, 96, 'home'), 'home');
  assert.equal(
    resolveActiveNavSection(
      [
        { id: 'home', top: -700 },
        { id: 'stage', top: 50 },
        { id: 'contact', top: 2400 },
      ],
      750,
      900,
      4000,
      96,
      'home'
    ),
    'stage'
  );
  assert.equal(resolveActiveNavSection(homeSections, 3300, 900, 4000, 96, 'home'), 'contact');

  const digitalSections = [
    { id: 'digital' as const, top: 0 },
    { id: 'contact' as const, top: 1800 },
  ];
  assert.equal(resolveActiveNavSection(digitalSections, 0, 900, 2600, 96, 'digital'), 'digital');
  assert.equal(
    resolveActiveNavSection(
      [
        { id: 'digital', top: -400 },
        { id: 'contact', top: 1400 },
      ],
      400,
      900,
      2600,
      96,
      'digital'
    ),
    'digital'
  );
  assert.equal(resolveActiveNavSection(digitalSections, 1800, 900, 2600, 96, 'digital'), 'contact');
});

test('resolveLegalHash maps legal anchor hashes accurately', () => {
  assert.equal(resolveLegalHash('#confidentialite'), 'confidentialite');
  assert.equal(resolveLegalHash('#CGU'), 'cgu');
  assert.equal(resolveLegalHash('#cookies'), 'cookies');
  assert.equal(resolveLegalHash('#mentions'), 'mentions');
  assert.equal(resolveLegalHash('#mentions-legales'), 'mentions');
  assert.equal(resolveLegalHash('#stage'), null);
});

test('isNotFoundRoute detects unknown paths and #404 cleanly', () => {
  assert.equal(isNotFoundRoute('/', ''), false);
  assert.equal(isNotFoundRoute('/index.html', ''), false);
  assert.equal(isNotFoundRoute('/', '#404'), true);
  assert.equal(isNotFoundRoute('/inexistant', ''), true);
});

test('cookie preferences fallback gracefully when window/localStorage is absent', () => {
  assert.equal(readCookiePreferences(), null);
  const saved = saveCookiePreferences(false);
  assert.equal(saved.essential, true);
  assert.equal(saved.analytics, false);
});
