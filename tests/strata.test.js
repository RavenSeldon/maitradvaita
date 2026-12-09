import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { LAYERS, RELATIONS } from '../src/core/vocab.js';
import { realms } from '../src/app/realms.js';
import { strataModel, planeZ, strataFocus, threadHeight } from '../src/app/strata-model.js';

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

test('a child focus preserves its system and separates semantic threads from contributions', () => {
  const v = view(graph), focus = strataFocus(v, 'sidus-e1');
  assert.equal(focus.root.id, 'sidus');
  // The system is the whole grove: the work and every record nested beneath it, chamber clearings included.
  const rootOf = id => { let n = graph.byId.get(id); while (n.parent) n = graph.byId.get(n.parent); return n.id; };
  assert.deepEqual([...focus.members].sort(), v.nodes.filter(n => rootOf(n.id) === 'sidus').map(n => n.id).sort());
  assert.ok(['sidus-e0a', 'sidus-e0b', 'sidus-e1', 'sidus-e1-paper'].every(id => focus.members.has(id)));
  assert.ok(focus.relations.some(r => r.to === 'method-preregistration'));
  assert.ok(focus.relations.every(r => r.family !== 'CONTRIBUTION'));
  assert.ok(focus.contributions.every(r => r.family === 'CONTRIBUTION'));
  assert.ok(!focus.members.has('ben-amuwo'));
});

test('shared methods expose directed incoming connections without absorbing the projects', () => {
  const focus = strataFocus(view(graph), 'method-preregistration');
  assert.deepEqual([...focus.members], ['method-preregistration']);
  const incoming = focus.relations.filter(r => r.to === 'method-preregistration');
  assert.equal(incoming.filter(r => r.family === 'METHODOLOGICAL').length, 3);
  // Lore may echo a shared method; it arrives as myth and is never counted as method use.
  assert.ok(incoming.every(r => ['METHODOLOGICAL', 'MOTIF'].includes(r.family)));
  const author = strataFocus(view(graph), 'ben-amuwo');
  assert.equal(author.relations.length, 0);
  assert.ok(author.contributions.length > 0);
});

test('focus never recovers hidden records or threads under any combination of layers', () => {
  for (let mask = 0; mask < 16; mask++) {
    const layers = new Set(LAYERS.filter((_, i) => mask & (1 << i)));
    const v = view(graph, { layers }), ids = new Set(v.nodes.map(n => n.id));
    for (const n of graph.nodes) {
      const focus = strataFocus(v, n.id);
      for (const id of focus.members) assert.ok(ids.has(id));
      for (const r of [...focus.relations, ...focus.contributions]) {
        assert.ok(v.relations.includes(r)); assert.ok(ids.has(r.from) && ids.has(r.to));
      }
      if (!ids.has(n.id)) assert.equal(focus.root, null);
    }
  }
});

test('thread geometry meets its plane without overshooting unequal-height endpoints', () => {
  const model = strataModel(view(graph), realms, all);
  for (const t of model.threads) {
    const a = model.points.get(t.from).z, b = model.points.get(t.to).z;
    assert.equal(threadHeight(a, b, t.apex, 0), a);
    assert.equal(threadHeight(a, b, t.apex, 1), b);
    assert.equal(threadHeight(a, b, t.apex, .5), t.apex);
    for (let i = 0; i <= 100; i++) {
      const z = threadHeight(a, b, t.apex, i / 100);
      assert.ok(z >= Math.min(a, b) && z <= t.apex, t.id);
    }
  }
});
