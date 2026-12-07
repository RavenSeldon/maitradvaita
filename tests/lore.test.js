// The upper planes: lore stays myth, readings stay caveated, and the same
// filter governs the lore panel, the wander, record pages and placement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { validate } from '../src/core/validate.js';
import { LAYERS, RELATIONS, NODE_KINDS } from '../src/core/vocab.js';
import { realms } from '../src/app/realms.js';
import { strataModel } from '../src/app/strata-model.js';
import { loreModel, nextEcho, echoesOf } from '../src/app/lore-model.js';
import { relationRegister, standing, REGISTERS } from '../src/app/register.js';

const data = loadData(), graph = buildGraph(data), all = new Set(LAYERS);
const clone = x => JSON.parse(JSON.stringify(x));
const subsets = [...Array(16).keys()].map(mask => new Set(LAYERS.filter((_, i) => mask & (1 << i))));

test('lore and glyphs are rejected anywhere but the myth layer, and malformed lore is rejected', () => {
  const d = clone(data);
  d.nodes.find(n => n.id === 'sidus').lore = ['A poem on a record.'];
  d.nodes.find(n => n.id === 'rushi').glyph = { text: '星', gloss: 'star' };
  const m = d.nodes.find(n => n.kind === 'motif');
  m.lore = []; m.glyph = { text: '星星星', gloss: '' };
  const errors = validate(d).errors;
  assert.ok(errors.some(e => e.startsWith('sidus:') && e.includes('myth nodes only')));
  assert.ok(errors.some(e => e.startsWith('rushi:') && e.includes('myth nodes only')));
  assert.ok(errors.some(e => e.startsWith(`${m.id}:`) && e.includes('1 to 6')));
  assert.ok(errors.some(e => e.startsWith(`${m.id}:`) && e.includes('glyph')));
});

test('every motif is drafted, unaccepted lore that asserts nothing, and every reading carries its caveat', () => {
  const { readings, motifs } = loreModel(view(graph));
  assert.ok(motifs.length >= 10 && readings.length >= 10);
  for (const { node } of motifs) {
    assert.equal(NODE_KINDS[node.kind], 'myth');
    assert.notEqual(node.status, 'CANON', `${node.id} must not claim CANON`);
    assert.ok(node.drafted && !node.acceptedBy, `${node.id} stays drafted until Ben accepts it`);
    assert.equal(standing(node).mark, '†');
  }
  for (const r of readings) {
    assert.ok(r.caveat && r.caveat.trim(), `${r.id} needs a caveat`);
    assert.equal(relationRegister(r), 'inferred');
  }
  // The authorial topology is untouched: no lore or reading ever touches a contributor.
  const people = new Set(data.nodes.filter(n => n.kind === 'contributor').map(n => n.id));
  for (const r of data.relations.filter(r => r.family !== 'CONTRIBUTION')) assert.ok(!people.has(r.from) && !people.has(r.to), r.id);
});

test('registers follow the CANON layer, never verification or acceptance', () => {
  for (const [family, spec] of Object.entries(RELATIONS)) {
    const expected = family === 'CONTRIBUTION' ? 'authored' : { relation: 'known', interpretation: 'inferred', myth: 'imagined' }[spec.layer];
    assert.equal(relationRegister({ family }), expected, family);
    assert.equal(relationRegister({ family, verification: 'source', acceptedBy: { who: 'ben-amuwo', on: '2026-12-06' } }), expected);
    assert.ok(REGISTERS[expected]);
  }
  assert.equal(relationRegister({ family: 'CONTAINS' }), 'known');
  assert.equal(relationRegister({ family: 'NOT_A_FAMILY' }), null);
});

test('the lore panel, the wander and record echoes obey the one filter in every layer combination', () => {
  for (const layers of subsets) {
    const v = view(graph, { layers }), ids = new Set(v.nodes.map(n => n.id)), relIds = new Set(v.relations.map(r => r.id));
    const lore = loreModel(v);
    if (!layers.has('myth')) assert.equal(lore.motifs.length, 0);
    if (!layers.has('interpretation')) assert.equal(lore.readings.length, 0);
    for (const r of lore.readings) assert.ok(relIds.has(r.id) && ids.has(r.from) && ids.has(r.to));
    for (const m of lore.motifs) {
      assert.ok(ids.has(m.node.id));
      for (const e of m.echoes) assert.ok(relIds.has(e.id) && ids.has(e.from) && ids.has(e.to), e.id);
    }
    const stop = nextEcho(lore);
    if (stop) assert.ok(lore.motifs.find(m => m.node.id === stop).echoes.length > 0);
    for (const n of v.nodes) for (const e of echoesOf(v, n.id)) assert.ok(ids.has(e.motif.id) && relIds.has(e.relation.id));
  }
});

test('wandering visits every motif with a visible echo exactly once per cycle, deterministically', () => {
  const lore = loreModel(view(graph)), stops = lore.motifs.filter(m => m.echoes.length).map(m => m.node.id);
  const seen = []; let at = null;
  for (let i = 0; i < stops.length; i++) { at = nextEcho(lore, at); seen.push(at); }
  assert.deepEqual(seen, stops);
  assert.equal(nextEcho(lore, at), stops[0]);
  assert.equal(nextEcho(lore, 'not-a-motif'), stops[0]);
  assert.equal(nextEcho({ motifs: [] }), null);
});

test('motifs hang on the myth plane, apart from each other, in the same place every time', () => {
  const v = view(graph), m = strataModel(v, realms, all), again = strataModel(v, realms, all);
  const motifs = v.nodes.filter(n => n.kind === 'motif').map(n => m.points.get(n.id));
  for (const p of motifs) assert.equal(p.z, 3);
  for (let i = 0; i < motifs.length; i++) for (let j = i + 1; j < motifs.length; j++)
    assert.ok(Math.hypot(motifs[i].x - motifs[j].x, motifs[i].y - motifs[j].y) > .2, 'two motifs share a point of sky');
  assert.deepEqual([...m.points], [...again.points]);
  // A motif with no visible echo still gets a place (no NaN, no crash).
  const lonely = view(buildGraph({ nodes: data.nodes, relations: data.relations.filter(r => r.family !== 'MOTIF') }));
  for (const n of lonely.nodes.filter(n => n.kind === 'motif')) {
    const p = strataModel(lonely, realms, all).points.get(n.id);
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
  }
});

test('lore text survives as data: hostile strings are escaped by the shared chip helpers', async () => {
  const { registerChip, standingNote } = await import('../src/app/register.js');
  const html = standingNote({ drafted: '<img src=x onerror=alert(1)>' }) + registerChip('imagined') + registerChip('nope');
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('&lt;img'));
});
