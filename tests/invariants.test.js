// Each test names the article of docs/CANON.md it protects.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { validate } from '../src/core/validate.js';
import { buildGraph, view, route, weakestTier, nodeLayer, relLayer } from '../src/core/graph.js';
import { RELATIONS, TIERS } from '../src/core/vocab.js';

const data = loadData();
const g = buildGraph(data);
const clone = (o) => JSON.parse(JSON.stringify(o));
const errorsOf = (mut) => { const d = clone(data); mut(d); return validate(d).errors; };
const node = (d, id) => d.nodes.find((n) => n.id === id);
const rel = (d, id) => d.relations.find((r) => r.id === id);

test('II · removing Interpretation and Myth leaves a closed, valid graph', () => {
  const v = view(g, { layers: new Set(['record', 'relation']) });
  const ids = new Set(v.nodes.map((n) => n.id));
  for (const r of v.relations) assert.ok(ids.has(r.from) && ids.has(r.to));
  const { errors } = validate({ nodes: v.nodes, relations: v.relations, sources: data.sources });
  assert.deepEqual(errors, []);
  assert.ok(v.relations.every((r) => ['relation'].includes(relLayer(r))));
  assert.ok(v.nodes.every((n) => nodeLayer(n) === 'record'));
});

test('II · every view uses one filter: hiding a layer hides it everywhere', () => {
  const v = view(g, { layers: new Set(['record', 'relation', 'myth']) });
  assert.ok(!v.relations.some((r) => relLayer(r) === 'interpretation'));
  const v2 = view(g, { layers: new Set(['relation', 'interpretation', 'myth']) });
  assert.equal(v2.nodes.filter((n) => nodeLayer(n) === 'record').length, 0);
  assert.equal(v2.relations.filter((r) => r.family !== 'MOTIF').length, 0, 'no record nodes → no relations among them');
});

test('II · a documented relation cannot touch a myth node', () => {
  assert.ok(errorsOf((d) => { rel(d, 'rushi-names-maitradvaita').to = 'motif-still-point'; }).length > 0);
});

test('III · weakest link holds for every combination of three families', () => {
  const fams = Object.keys(RELATIONS);
  for (const a of fams) for (const b of fams) for (const c of fams) {
    const tiers = [a, b, c].map((f) => RELATIONS[f].tier);
    const worst = tiers.reduce((w, t) => (TIERS.indexOf(t) > TIERS.indexOf(w) ? t : w));
    assert.equal(weakestTier(tiers), worst);
  }
});

test('III · a route is not a proof', () => {
  const v = view(g);
  const r = route(v, 'schrociv-atlas', 'sidus-e1');
  assert.ok(r, 'a route exists through the preregistration method node');
  assert.equal(r.tier, 'documented');
  assert.equal(r.establishes, null);
  const r2 = route(v, 'sidus-e0a', 'huma-n');
  assert.ok(r2 && r2.tier !== 'documented', 'a route through an analogy or interpretation is weaker');
});

test('III · semantic routes never pass through the author', () => {
  // On the documented layers these two works are joined only by authorship.
  const documented = view(g, { layers: new Set(['record', 'relation']) });
  assert.equal(route(documented, 'bookworm', 'first-notice'), null, 'two works joined only by authorship have no semantic route');
  // With every layer on, any route that exists is honest: it never steps through a contributor.
  const v = view(g), people = new Set(v.nodes.filter(n => n.kind === 'contributor').map(n => n.id));
  const works = v.nodes.filter(n => n.kind === 'work').map(n => n.id);
  for (const a of works) for (const b of works) {
    const r = route(v, a, b); if (!r) continue;
    for (const id of r.steps) {
      const rel = v.relations.find(x => x.id === id);
      if (rel) assert.ok(!people.has(rel.from) && !people.has(rel.to), `${a} → ${b} via ${id}`);
    }
  }
});

test('III · authorship topology ≠ semantic topology', () => {
  assert.ok(errorsOf((d) => { d.relations.push({ ...clone(rel(d, 'downstream-reading')), id: 'x-bad', from: 'ben-amuwo' }); }).some((e) => e.includes('[III]')));
});

test('III · shared methods are nodes, not pairwise lines', () => {
  assert.ok(errorsOf((d) => { rel(d, 'atlas-uses-preregistration').to = 'seventh-seat'; }).some((e) => e.includes('method node')));
});

test('I · verification is derived from citations; acceptance never upgrades it', () => {
  assert.ok(errorsOf((d) => { const n = node(d, 'maitradvaita'); n.status = 'CANON'; n.acceptedBy = { who: 'ben-amuwo', on: '2026-12-06' }; n.verification = 'source'; })
    .some((e) => e.includes('verification')));
  assert.deepEqual(errorsOf((d) => { const n = node(d, 'maitradvaita'); n.status = 'CANON'; n.acceptedBy = { who: 'ben-amuwo', on: '2026-12-06' }; }), []);
});

test('I · AI-drafted claims never become CANON until the author accepts them', () => {
  assert.ok(errorsOf((d) => { node(d, 'sidus').status = 'CANON'; delete node(d, 'sidus').acceptedBy; }).some((e) => e.includes('cannot be CANON')));
});

test('I · no claim upgrade: a finding carries its source\'s scope', () => {
  assert.ok(errorsOf((d) => { delete node(d, 'sidus-e1').scope; }).some((e) => e.includes('scope')));
});

test('I · the graph is closed: no reference to anything that does not exist', () => {
  assert.ok(errorsOf((d) => { rel(d, 'seventh-seat-uses-preregistration').from = 'seventh-seat-missing'; }).some((e) => e.includes('closed')));
  assert.ok(errorsOf((d) => { node(d, 'sidus-e1').cites[0].source = 'nowhere'; }).some((e) => e.includes('unregistered')));
});

test('II · interpretations carry a caveat', () => {
  assert.ok(errorsOf((d) => { delete rel(d, 'downstream-reading').caveat; }).some((e) => e.includes('caveat')));
});

test('IV · a human contributor needs a public role or recorded consent', () => {
  assert.ok(errorsOf((d) => { d.nodes.push({ ...clone(node(d, 'kimi')), id: 'a-person', title: 'A person', as: 'human', system: undefined }); })
    .some((e) => e.includes('[IV]')));
});

test('V · unknown dates are never placed; the time lens filters every view', () => {
  assert.ok(errorsOf((d) => { node(d, 'bookworm').time = { datePrecision: 'unknown', publishedAt: '2026-05' }; }).some((e) => e.includes('[V]')));
  assert.ok(errorsOf((d) => { node(d, 'sidus-e0b').time = { datePrecision: 'day', publishedAt: '2026-10' }; }).some((e) => e.includes('[V]')));
  const before = view(g, { date: '2026-09-30' });
  const ids = new Set(before.nodes.map((n) => n.id));
  assert.ok(ids.has('sidus-e0a') && !ids.has('sidus-e0b') && !ids.has('seventh-seat'));
  assert.ok(before.undated.includes('bookworm'), 'undated works are listed apart, not placed');
  assert.ok(!before.relations.some((r) => r.to === 'seventh-seat' || r.from === 'seventh-seat'));
});

test('VI · ids are unique and stable in form', () => {
  assert.ok(errorsOf((d) => { d.nodes.push(clone(node(d, 'sidus'))); }).some((e) => e.includes('duplicate')));
  assert.ok(errorsOf((d) => { node(d, 'sidus').id = 'Sidus Work'; }).some((e) => e.includes('[VI]')));
});
