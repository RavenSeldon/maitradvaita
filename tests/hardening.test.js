import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { validate } from '../src/core/validate.js';
import { buildGraph, view, route } from '../src/core/graph.js';
const data = loadData();
const mutate = change => { const d = structuredClone(data); change(d); return d; };
const node = (d, id = 'sidus') => d.nodes.find(n => n.id === id);

test('a containment cycle is rejected and cannot hang graph filtering', () => {
  for (const parent of ['sidus', 'sidus-e1']) {
    const d = mutate(d => { node(d).parent = parent; });
    assert.ok(validate(d).errors.some(e => e.includes('containment cycle')));
    assert.ok(!view(buildGraph(d)).nodes.some(n => n.id === 'sidus' || n.id === 'sidus-e1'));
  }
});
test('duplicate or malformed source keys cannot silently replace a citation target', () => {
  assert.ok(validate(mutate(d => d.sources.push({ ...d.sources[0], title: 'A different source' }))).errors.some(e => e.includes('duplicate source')));
  assert.ok(validate(mutate(d => { d.sources[0].key = ''; })).errors.some(e => e.includes('source key')));
});
test('acceptance requires the registered author, independently of verification', () => {
  for (const who of ['baracus', 'unknown', 'sidus']) {
    const d = mutate(d => Object.assign(node(d), { status: 'CANON', acceptedBy: { who, on: '2026-12-06' } }));
    assert.ok(validate(d).errors.some(e => e.includes('registered author')));
  }
  const d = mutate(d => Object.assign(node(d), { status: 'CANON', acceptedBy: { who: 'ben-amuwo', on: '2026-12-06' } }));
  assert.deepEqual(validate(d).errors, []);
  assert.equal(node(d).verification, node(data).verification);
});
test('claim dates reject impossible days and accept actual leap days', () => {
  for (const field of ['asOf', 'reviewedAt']) for (const date of ['2026-99-99', '2026-02-29', '2024-04-31']) {
    assert.ok(validate(mutate(d => { node(d)[field] = date; })).errors.some(e => e.includes(field)));
  }
  assert.deepEqual(validate(mutate(d => { node(d).reviewedAt = '2024-02-29'; })).errors, []);
  assert.ok(validate(mutate(d => { node(d).cites[0].checked.on = '2026-02-30'; })).errors.some(e => e.includes('checked citation')));
});
test('historical dates honor their declared precision without accepting invalid months', () => {
  assert.ok(validate(mutate(d => { node(d).time = { datePrecision: 'month', publishedAt: '2026-13' }; })).errors.some(e => e.includes('[V]')));
  assert.ok(validate(mutate(d => { node(d).time = { datePrecision: 'unknown', supersededAt: '2026-12-06' }; })).errors.some(e => e.includes('[V]')));
});
test('semantic routing does not restore hidden containment or invent missing endpoints', () => {
  const g = buildGraph(data), v = view(g, { layers: new Set(['record']) });
  assert.equal(route(v, 'sidus', 'sidus-e1'), null);
  assert.equal(route(view(g), 'not-a-record', 'not-a-record'), null);
  assert.deepEqual(route(view(g), 'sidus', 'sidus-e1').steps, ['contains:sidus>sidus-e1']);
  assert.equal(route(v, 'sidus', 'sidus').establishes, null);
});

test('myth links cannot create a semantic shortcut through an author', () => {
  const d = mutate(d => {
    const motif = d.relations.find(r => r.family === 'MOTIF');
    d.relations.push({ ...motif, id: 'invalid-author-in', from: 'bookworm', to: 'ben-amuwo' },
      { ...motif, id: 'invalid-author-out', from: 'ben-amuwo', to: 'first-notice' });
  });
  assert.equal(validate(d).errors.filter(e => e.includes('semantic relations never route')).length, 2);
  // Lore may honestly join these works through its own motifs; what must never
  // happen is a route that uses the invalid links through the author.
  const r = route(view(buildGraph(d)), 'bookworm', 'first-notice');
  assert.ok(!r || !r.steps.some(s => s.startsWith('invalid-author')), JSON.stringify(r?.steps));
  const documented = new Set(['record', 'relation']);
  assert.equal(route(view(buildGraph(d), { layers: documented }), 'bookworm', 'first-notice'), null);
});
