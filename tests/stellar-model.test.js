import { test } from 'node:test';
import assert from 'node:assert/strict';
import { attractorPoints, particleBudget } from '../src/app/stellar-model.js';
import { realms, realmWorks } from '../src/app/realms.js';
import { loadData } from '../src/core/load.js';

test('the integrated attractor remains finite and bounded at both detail levels', () => {
  for (const width of [390, 1440]) {
    const points = attractorPoints(particleBudget(width));
    assert.equal(points.length, particleBudget(width) * 3);
    assert.ok(points.every(n => Number.isFinite(n) && Math.abs(n) < 2));
    assert.equal(attractorPoints(particleBudget(width)), points, 'reuse point data on return');
  }
});
test('seven distinct galaxies preserve existing work coverage and Ariela is empty', () => {
  assert.equal(new Set(realms.map(r => r.galaxy)).size, 7);
  const data = loadData(), works = data.nodes.filter(n => n.kind === 'work');
  const assigned = realms.flatMap(r => realmWorks(r, data).map(n => n.id));
  assert.equal(assigned.length, works.length);
  assert.equal(new Set(assigned).size, works.length);
  assert.deepEqual(realmWorks(realms.find(r => r.id === 'ariela'), data), []);
});
