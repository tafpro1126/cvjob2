import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MENUAFRICA_EXTENSION,
  MENUAFRICA_LAYERS,
  MENUAFRICA_STEPS,
  MENUAFRICA_WORKFLOW_META,
  WORKFLOW_STATUS_LEGEND,
  getAllWorkflowSteps,
  getNextStepId,
  getStepById,
  isStepLinkedToLayer,
} from './menuAfricaWorkflow.ts';

const VALID_STATUSES = ['FONCTIONNEL', 'EN COURS', 'PRÉVU'];

test('MenuAfrica workflow contains 7 ordered steps plus 1 collapsible extension', () => {
  assert.equal(MENUAFRICA_STEPS.length, 7);
  assert.deepEqual(
    MENUAFRICA_STEPS.map((s) => s.numero),
    [1, 2, 3, 4, 5, 6, 7]
  );
  assert.equal(MENUAFRICA_EXTENSION.id, 'extension-avis');
  assert.equal(getAllWorkflowSteps(true).length, 8);
  assert.equal(getAllWorkflowSteps(false).length, 7);
});

test('MenuAfrica workflow uses strict truth statuses and accurate language constraints', () => {
  assert.deepEqual(
    WORKFLOW_STATUS_LEGEND.map((item) => item.statut),
    VALID_STATUSES
  );

  for (const step of getAllWorkflowSteps(true)) {
    assert.ok(VALID_STATUSES.includes(step.statut), `Invalid status on ${step.id}`);
    if (step.statutComplement) {
      assert.ok(
        VALID_STATUSES.includes(step.statutComplement.statut),
        `Invalid sub-status on ${step.id}`
      );
    }
    assert.ok(step.vueClient.length > 0);
    assert.ok(step.automatisation.length > 0);
    assert.ok(step.technologies.length > 0);
    assert.ok(step.chip.length > 0);
  }

  const langStep = getStepById('etape-3');
  assert.ok(langStep);
  assert.equal(langStep.statut, 'EN COURS');
  assert.match(langStep.vueClient, /4 langues confirmées.*français, anglais, arabe, chinois.*\+3 à venir/i);

  const orderStep = getStepById('etape-7');
  assert.ok(orderStep);
  assert.equal(orderStep.statut, 'EN COURS');
  assert.equal(orderStep.statutComplement?.statut, 'PRÉVU');
});

test('Transversal layers map accurately to workflow steps', () => {
  assert.equal(MENUAFRICA_LAYERS.length, 3);
  assert.equal(isStepLinkedToLayer('etape-1', 'securite'), true);
  assert.equal(isStepLinkedToLayer('etape-2', 'bibin-ai'), false);
  assert.equal(isStepLinkedToLayer('etape-4', 'bibin-ai'), true);
  assert.equal(isStepLinkedToLayer('extension-avis', 'donnees'), true);
  assert.equal(isStepLinkedToLayer('etape-1', null), false);
});

test('Step cycling wraps cleanly in both directions and includes transparency mention', () => {
  assert.equal(getNextStepId('etape-1', 1), 'etape-2');
  assert.equal(getNextStepId('etape-7', 1), 'etape-1');
  assert.equal(getNextStepId('etape-1', -1), 'etape-7');
  assert.equal(
    MENUAFRICA_WORKFLOW_META.mentionTransparence,
    'Conçu et construit par moi, en m’appuyant sur des outils modernes, dont l’IA.'
  );
});

test('MenuAfrica workflow avoids exposing internal table names, secrets, or forbidden claims', () => {
  const serialized = JSON.stringify({
    MENUAFRICA_WORKFLOW_META,
    MENUAFRICA_STEPS,
    MENUAFRICA_EXTENSION,
    MENUAFRICA_LAYERS,
  });
  assert.equal(/supabase_key|service_role|sk_|select \* from|insert into/i.test(serialized), false);
});
