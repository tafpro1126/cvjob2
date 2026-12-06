import test from 'node:test';
import assert from 'node:assert/strict';
import {
  resolveInitialAnchor,
  hasCvVisitParam,
  resolveActiveNavSection,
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

test('hasCvVisitParam detects ?src=cv tracking parameter accurately', () => {
  assert.equal(hasCvVisitParam('?src=cv'), true);
  assert.equal(hasCvVisitParam('?foo=1&src=cv'), true);
  assert.equal(hasCvVisitParam(''), false);
  assert.equal(hasCvVisitParam('?src=other'), false);
});

test('resolveActiveNavSection picks Home, Stage, Digital, or Contact accurately', () => {
  const sections = [
    { id: 'home' as const, top: 0 },
    { id: 'stage' as const, top: 720 },
    { id: 'digital' as const, top: 2900 },
    { id: 'contact' as const, top: 4600 },
  ];
  assert.equal(resolveActiveNavSection(sections, 0, 900, 5000), 'home');
  assert.equal(
    resolveActiveNavSection(
      [
        { id: 'home', top: -700 },
        { id: 'stage', top: 50 },
        { id: 'digital', top: 2200 },
        { id: 'contact', top: 3900 },
      ],
      750,
      900,
      5000
    ),
    'stage'
  );
  assert.equal(
    resolveActiveNavSection(
      [
        { id: 'home', top: -2850 },
        { id: 'stage', top: -2100 },
        { id: 'digital', top: 40 },
        { id: 'contact', top: 1750 },
      ],
      2900,
      900,
      5000
    ),
    'digital'
  );
  assert.equal(resolveActiveNavSection(sections, 4100, 900, 5000), 'contact');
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
