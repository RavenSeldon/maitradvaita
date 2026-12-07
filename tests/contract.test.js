// The real data must hold the contract. This is the build gate.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { validate } from '../src/core/validate.js';
import { validateManifests } from '../src/core/manifests.js';

const data = loadData();

test('the data contract holds with zero errors', () => {
  const { errors } = validate(data);
  assert.deepEqual(errors, []);
});

test('manifests: every work has a chamber entry; music is opt-in and self-hosted', () => {
  assert.deepEqual(validateManifests(data).errors, []);
});

test('Article IV: every AI collaborator is named as AI, with its system', () => {
  const ai = data.nodes.filter((n) => n.kind === 'contributor' && n.as === 'ai');
  assert.deepEqual(ai.map((n) => n.id).sort(), ['baracus', 'deep', 'gemmi', 'kimi', 'sol-astra', 'workers-federation']);
  for (const n of ai) assert.ok(n.system);
});

test('Article IV: no manufactured credit (AI contributions only where a source documents them)', () => {
  for (const r of data.relations.filter((r) => r.family === 'CONTRIBUTION'))
    assert.ok(r.cites.length > 0, `${r.id} has no source`);
});
