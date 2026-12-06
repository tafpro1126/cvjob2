import test from 'node:test';
import assert from 'node:assert/strict';
import { FACEBOOK_ADS_PROJECT, hasLearnedReflection } from './facebookAds.ts';

test('FACEBOOK_ADS_PROJECT contains exact validated copy, 3 figures, and 3 ordered proofs', () => {
  assert.equal(FACEBOOK_ADS_PROJECT.id, 'projet-2');
  assert.equal(FACEBOOK_ADS_PROJECT.category, 'Publicité en ligne');
  assert.equal(FACEBOOK_ADS_PROJECT.badge, 'Projet réel');
  assert.equal(FACEBOOK_ADS_PROJECT.title, 'Projet 2 : première campagne Facebook Ads');
  assert.deepEqual(FACEBOOK_ADS_PROJECT.tools, ['Facebook Ads', 'Canva', 'TikTok Ads (bases)']);

  assert.equal(FACEBOOK_ADS_PROJECT.figures.length, 3);
  assert.deepEqual(
    FACEBOOK_ADS_PROJECT.figures.map((f) => f.value),
    ['2 $', '1 190', 'Conversions']
  );

  assert.equal(FACEBOOK_ADS_PROJECT.proofs.length, 3);
  assert.equal(
    FACEBOOK_ADS_PROJECT.proofs[0].caption,
    'Annonce approuvée par Meta, le 15 novembre 2025.'
  );
  assert.equal(
    FACEBOOK_ADS_PROJECT.proofs[1].caption,
    'Reçu Meta : 2 $ facturés le 1er novembre 2025.'
  );
  assert.equal(
    FACEBOOK_ADS_PROJECT.proofs[2].caption,
    'Détail du reçu : campagne de test, 1 190 affichages.'
  );

  for (const proof of FACEBOOK_ADS_PROJECT.proofs) {
    assert.ok(proof.width > 0 && proof.height > 0);
    assert.ok(proof.src.startsWith('/assets/aistudio/'));
  }
});

test('hasLearnedReflection stays hidden while learned is null and activates on non-empty text', () => {
  assert.equal(FACEBOOK_ADS_PROJECT.learned, null);
  assert.equal(hasLearnedReflection(FACEBOOK_ADS_PROJECT), false);
  assert.equal(hasLearnedReflection({ ...FACEBOOK_ADS_PROJECT, learned: '   ' }), false);
  assert.equal(
    hasLearnedReflection({ ...FACEBOOK_ADS_PROJECT, learned: 'Note validée' }),
    true
  );
});

test('FACEBOOK_ADS_PROJECT avoids forbidden terms, promoted product name, and exposed PII', () => {
  const serialized = JSON.stringify(FACEBOOK_ADS_PROJECT);
  assert.equal(/\bclient\b/i.test(serialized), false);
  assert.equal(/chiffre d[’']affaires/i.test(serialized), false);
  assert.equal(/savanapass|dsmalrion|valry|1182017983140725|25004713002552607/i.test(serialized), false);
});
