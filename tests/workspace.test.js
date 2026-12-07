import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { projectFor, localSystem, contextFor, systemLayout } from '../src/app/workspace-model.js';

const graph = buildGraph(loadData()), visible = view(graph);
test('a child record stays inside its project system', () => {
  assert.equal(projectFor(visible, 'sidus-e1').id, 'sidus');
  const system = localSystem(visible, 'sidus-e1');
  assert.equal(system.root.id, 'sidus');
  assert.ok(system.nodes.some(n => n.id === 'sidus-e0a'));
  assert.ok(system.edges.some(r => r.id === 'contains:sidus>sidus-e1'));
});
test('every local map is closed and never manufactures a semantic authorship route', () => {
  for (const n of visible.nodes) {
    const system = localSystem(visible, n.id), ids = new Set(system.nodes.map(n => n.id));
    for (const edge of system.edges) {
      assert.ok(ids.has(edge.from) && ids.has(edge.to));
      assert.notEqual(edge.family, 'CONTRIBUTION');
      if (edge.family !== 'CONTAINS') assert.ok(visible.relations.includes(edge));
    }
    assert.equal(systemLayout(system).size, system.nodes.length);
  }
});
test('backlinks preserve direction and relation type', () => {
  const context = contextFor(visible, 'method-preregistration');
  assert.ok(context.incoming.length > 1);
  assert.ok(context.incoming.every(r => r.to === 'method-preregistration'));
  assert.equal(context.incoming.filter(r => r.family === 'METHODOLOGICAL').length, 3);
  assert.ok(context.incoming.every(r => r.family === 'METHODOLOGICAL' || r.family === 'MOTIF'));
  assert.ok(contextFor(visible, 'sidus').incoming.some(r => r.family === 'CONTRIBUTION'));
});
test('hidden records and relations cannot leak into the workspace', () => {
  const withoutRecord = view(graph, { layers: new Set(['myth']) });
  assert.equal(localSystem(withoutRecord, 'sidus').nodes.length, 0);
  const recordsOnly = view(graph, { layers: new Set(['record']) });
  assert.equal(localSystem(recordsOnly, 'sidus', { containment: false }).edges.length, 0);
  assert.equal(contextFor(recordsOnly, 'sidus').incoming.length, 0);
  const noInterpretation = view(graph, { layers: new Set(['record', 'relation']) });
  assert.ok(localSystem(noInterpretation, 'sidus').edges.every(r => r.family !== 'STRUCTURAL_ANALOGY'));
});
