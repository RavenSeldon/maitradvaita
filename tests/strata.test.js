import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { LAYERS, RELATIONS } from '../src/core/vocab.js';
import { realms } from '../src/app/realms.js';
import { strataModel, planeZ } from '../src/app/strata-model.js';

const graph = buildGraph(loadData());
const all = new Set(LAYERS);
test('every visible record has a place, and every thread has both ends', () => {
  const v = view(graph), m = strataModel(v, realms, all);
  assert.equal(m.points.size, v.nodes.length);
  for (const t of m.threads) assert.ok(m.points.has(t.from) && m.points.has(t.to), t.id);
});
test('a thread rises to the plane of its claim; authorship stays on the floor', () => {
  const m = strataModel(view(graph), realms, all);
  for (const t of m.threads) {
    if (t.family === 'CONTRIBUTION' || t.family === 'CONTAINS') assert.equal(t.apex, 0);
    else assert.equal(t.apex, planeZ(RELATIONS[t.family].layer), t.id);
  }
});
test('no semantic thread touches the author at the centre', () => {
  const m = strataModel(view(graph), realms, all);
  assert.ok(m.author);
  for (const t of m.threads) if (t.from === m.author || t.to === m.author) assert.equal(t.family, 'CONTRIBUTION');
});
test('a hidden layer removes its plane and everything on it (one filter)', () => {
  for (const off of LAYERS) {
    const layers = new Set(LAYERS.filter(l => l !== off)), v = view(graph, { layers }), m = strataModel(v, realms, layers);
    assert.ok(!m.planes.some(p => p.layer === off));
    for (const t of m.threads) if (t.family !== 'CONTAINS') assert.ok(v.relations.some(r => r.id === t.id));
    if (off === 'relation') assert.ok(!m.threads.some(t => t.family === 'CONTAINS'));
  }
});
test('placement is deterministic', () => {
  const a = strataModel(view(graph), realms, all), b = strataModel(view(graph), realms, all);
  assert.deepEqual([...a.points], [...b.points]);
});
