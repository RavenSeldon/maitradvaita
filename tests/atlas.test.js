import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { LAYERS } from '../src/core/vocab.js';
import { localSystem } from '../src/app/workspace-model.js';
import { systemsSelection, constellationLayout, readingCollection } from '../src/app/atlas-model.js';

const graph = buildGraph(loadData()), visible = view(graph);
test('systems resolve children to their project and preserve the empty Ariela realm', () => {
  const selected = systemsSelection(visible, 'sidus-e1');
  assert.equal(selected.selected.id, 'sidus');
  assert.equal(selected.realm.id, 'research');
  const ariela = systemsSelection(visible, 'ariela');
  assert.equal(ariela.selected, null); assert.equal(ariela.works.length, 0);
});
test('constellation positions are finite, deterministic, and cover every real node', () => {
  for (const n of visible.nodes) {
    const system = localSystem(visible, n.id), points = constellationLayout(system);
    assert.equal(points.size, system.nodes.length);
    assert.deepEqual(points, constellationLayout(system));
    for (const p of points.values()) assert.ok(Number.isFinite(p.x) && p.x > 0 && p.x < 760 && p.y > 0 && p.y < 450);
  }
});
test('reading realms and shared shelves cover each visible record exactly once', () => {
  const collection = readingCollection(visible);
  const ids = collection.grouped.flatMap(g => g.branches.flatMap(b => [b.work.id, ...b.children.map(n => n.id)]));
  ids.push(...collection.shared.map(n => n.id));
  assert.deepEqual(ids.sort(), visible.nodes.map(n => n.id).sort());
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(collection.relations.length, visible.relations.length);
});
test('finding search retains its containing work as context, without inflating matches', () => {
  const result = readingCollection(visible, { query: 'finite budget', kind: 'finding' });
  assert.deepEqual(result.nodes.map(n => n.id), ['sidus-e1']);
  const group = result.grouped.find(g => g.realm.id === 'research');
  assert.equal(group.count, 1);
  assert.equal(group.branches[0].work.id, 'sidus');
  assert.equal(group.branches[0].matched, false);
});
test('relationship searches include subtypes and caveats, with no invented links', () => {
  const subtype = readingCollection(visible, { query: 'uses method' });
  assert.ok(subtype.relations.length > 0);
  assert.ok(subtype.relations.every(r => r.subtype === 'uses_method'));
  const caveat = readingCollection(visible, { query: 'no influence is shown' });
  assert.deepEqual(caveat.relations.map(r => r.id), ['seed-of-consent']);
});
test('systems and reading cannot recover hidden layers in any of the 16 combinations', () => {
  for (let mask = 0; mask < 16; mask++) {
    const layers = new Set(LAYERS.filter((_, i) => mask & (1 << i)));
    const v = view(graph, { layers }), ids = new Set(v.nodes.map(n => n.id));
    const collection = readingCollection(v);
    for (const group of collection.grouped) for (const branch of group.branches) {
      assert.ok(ids.has(branch.work.id));
      for (const child of branch.children) assert.ok(ids.has(child.id));
    }
    for (const r of collection.relations) assert.ok(v.relations.includes(r));
    const selection = systemsSelection(v, 'sidus', layers.has('relation'));
    if (!layers.has('record')) assert.equal(selection.system, null);
    for (const edge of selection.system?.edges || []) {
      assert.ok(ids.has(edge.from) && ids.has(edge.to));
      if (edge.family === 'CONTAINS') assert.ok(layers.has('relation'));
      else { assert.ok(v.relations.includes(edge)); assert.notEqual(edge.family, 'CONTRIBUTION'); }
    }
  }
});
