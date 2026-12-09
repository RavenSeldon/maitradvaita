// Phase 02: the first deep chamber, and the primitives later chambers reuse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view, route } from '../src/core/graph.js';
import { readManifest, validateManifests, contrast, PALACE_NIGHT } from '../src/core/manifests.js';
import { RELATIONS } from '../src/core/vocab.js';
import { chamberModel, deepChamber, chamberOf, roomFor, walk, chamberGeometry, CHAMBER_VIEW } from '../src/app/chamber-model.js';
import { chamberPage, chamberTrail } from '../src/app/chamber.js';
import { tonguesPage } from '../src/app/tongues.js';
import { loadI18n } from '../src/core/i18n-load.js';

const data = { ...loadData(), i18n: loadI18n() }, graph = buildGraph(data);
const chambers = readManifest('chambers').chambers;
const all = new Set(['record', 'relation', 'interpretation', 'myth']);
const visible = (layers = all) => view(graph, { layers: new Set(layers) });
const schro = deepChamber(chambers, 'schrodingers-civilization');

test('Schrödinger’s Civilization is a deep triad: Record, Register, Tale', () => {
  assert.ok(schro);
  assert.deepEqual(schro.rooms.map(r => [r.id, r.node]), [['record', 'schrociv-atlas'], ['register', 'schrociv-audit'], ['tale', 'schrociv-tale']]);
  assert.equal(schro.rooms[2].passages.items.length, 23);
  for (const p of schro.rooms[2].passages.items) assert.match(p.url, /^https:\/\/benamuwo\.me\/schrodingers_civ\/tale\/[a-z0-9-]+\/$/);
  assert.equal(deepChamber(chambers, 'seventh-seat'), null, 'a landmark is not deep');
});

test('the manifest rejects rooms outside the work, nested rooms, extra triad rooms and unsafe passages', () => {
  const swap = rooms => ({ chambers: chambers.map(c => c.id === schro.id ? { ...schro, rooms } : c) });
  const errs = rooms => validateManifests(data, { chambers: swap(rooms) }).errors;
  assert.deepEqual(errs(schro.rooms), []);
  assert.ok(errs([...schro.rooms.slice(0, 2), { id: 'tale', label: 'X', node: 'seventh-seat' }]).length, 'a room in another work');
  assert.ok(errs([...schro.rooms.slice(0, 2), { id: 'deep', label: 'X', node: 'schrociv-atlas-finding-drift' }]).length, 'a room nested in a room');
  assert.ok(errs([...schro.rooms, { id: 'four', label: 'X', node: 'schrociv-tale-prologue' }]).length, 'a triad of four');
  assert.ok(errs([...schro.rooms.slice(0, 2), { ...schro.rooms[2], passages: { ...schro.rooms[2].passages, items: [{ title: 'x', url: 'http://example.com/' }] } }]).length, 'plain HTTP');
  assert.ok(validateManifests(data, { chambers: { chambers: chambers.map(c => c.id === 'seventh-seat' ? { ...c, rooms: [] } : c) } }).errors.length, 'rooms on a landmark');
});

test('every room is complete: a door home, sourced clearings, at least one path to another room', () => {
  const m = chamberModel(visible(), schro);
  assert.equal(m.rooms.length, 3);
  assert.deepEqual(m.unplaced, [], 'every record in the grove stands in a room');
  for (const room of m.rooms) {
    assert.ok(room.node.canonicalUrl, `${room.id} has its own door`);
    assert.ok(room.clearings.length >= 2, `${room.id} holds clearings`);
    assert.ok(room.paths.rooms.length >= 1, `${room.id} leads to another room`);
    for (const n of room.clearings) {
      assert.ok(n.cites.length && n.cites.every(c => c.checked && /^https:\/\//.test(c.checked.edition)), `${n.id} is checked against a public edition`);
      if (n.kind === 'finding') assert.ok(n.scope, `${n.id} carries its declared scope`);
      if (n.kind === 'question') assert.equal(n.status, 'OPEN_QUESTION');
    }
  }
  assert.ok(m.rooms[0].clearings.some(n => n.kind === 'finding') && m.rooms[1].clearings.some(n => n.kind === 'finding'));
});

test('Sīdus is a deep nested chamber: E0-A, E0-B and E1, each sourced and joined by its own citations', () => {
  const sidus = deepChamber(chambers, 'sidus');
  assert.ok(sidus);
  assert.equal(sidus.grammar, 'nested');
  assert.deepEqual(sidus.rooms.map(r => [r.id, r.node]), [['e0a', 'sidus-e0a'], ['e0b', 'sidus-e0b'], ['e1', 'sidus-e1']]);
  assert.deepEqual(validateManifests(data, { chambers: { chambers } }).errors, []);
  const m = chamberModel(visible(), sidus);
  assert.deepEqual(m.unplaced, [], 'every record in the grove stands in a room');
  for (const room of m.rooms) {
    assert.ok(room.node.canonicalUrl, `${room.id} has its own door`);
    assert.ok(room.clearings.length >= 2, `${room.id} holds clearings`);
    assert.ok(room.paths.rooms.length >= 1, `${room.id} leads to another room`);
    assert.ok(room.clearings.some(n => n.kind === 'finding'), `${room.id} holds a finding`);
    assert.ok(room.clearings.some(n => n.kind === 'question'), `${room.id} keeps what it leaves open`);
    for (const n of room.clearings) {
      assert.ok(n.cites.length && n.cites.every(c => c.checked && /^https:\/\//.test(c.checked.edition)), `${n.id} is checked against a public edition`);
      if (n.kind === 'finding') assert.ok(n.scope, `${n.id} carries its declared scope`);
      if (n.kind === 'question') { assert.equal(n.status, 'OPEN_QUESTION'); assert.ok(n.statusNote); }
      assert.equal(n.acceptedBy, undefined, `${n.id} stays † until Ben accepts it`);
      for (const f of ['createdAt', 'publishedAt']) if (n.time?.[f]) assert.match(n.time[f], /^2026-(09|10|11)/, `${n.id} ${f} comes from the programme's own record`);
    }
  }
  // The later records cite the earlier ones; nothing routes through the author.
  const cites = m.between.flatMap(b => b.relations).filter(r => r.subtype === 'cites').map(r => r.id).sort();
  assert.deepEqual(cites, ['e0b-record-cites-e0a-record', 'e1-paper-cites-e0a-record', 'e1-paper-cites-e0b-record']);
  assert.ok(m.between.flatMap(b => b.relations).every(r => r.family !== 'CONTRIBUTION'));
});

test('AI-drafted chamber records stay † with no acceptance, and no dates were invented', () => {
  const m = chamberModel(visible(), schro);
  const records = visible().nodes.filter(n => m.grove.has(n.id));
  for (const n of records) {
    if (n.drafted) assert.equal(n.acceptedBy, undefined, `${n.id} must not claim acceptance`);
    assert.notEqual(n.status, 'CANON');
    for (const f of ['createdAt', 'publishedAt']) if (n.time?.[f]) assert.match(n.time[f], /^2026-09/, `${n.id} ${f} comes from the September 2026 sprint`);
  }
  assert.equal(graph.byId.get('schrociv-reality-before-myth').time.datePrecision, 'unknown');
});

test('paths keep their register; interpretations carry caveats; authorship is never a path', () => {
  const m = chamberModel(visible(), schro);
  const paths = [...m.between.flatMap(b => b.relations), ...m.rooms.flatMap(r => Object.values(r.paths).flat()), ...m.groves.map(g => g.relation), ...m.shared.flatMap(s => s.relations)];
  assert.ok(paths.length > 8);
  for (const r of paths) {
    assert.notEqual(r.family, 'CONTRIBUTION');
    for (const id of [r.from, r.to]) assert.notEqual(graph.byId.get(id).kind, 'contributor');
    if (RELATIONS[r.family].caveat) assert.ok(r.caveat, `${r.id} needs its caveat`);
  }
  assert.ok(m.between.some(b => b.relations.some(r => RELATIONS[r.family].layer === 'interpretation')), 'one inferred path, marked as such');
  assert.ok(m.hands.every(h => h.relation.family === 'CONTRIBUTION'));
  assert.ok(m.hands.some(h => h.contributor.id === 'workers-federation'), 'the AI colleagues are credited');
  // The new rooms join without stepping through the author.
  const r = route(visible(), 'schrociv-tale', 'schrociv-audit-finding-gate');
  assert.ok(r && r.establishes === null);
  for (const id of r.steps) assert.notEqual(data.relations.find(x => x.id === id)?.family, 'CONTRIBUTION');
  assert.ok(!r.steps.some(id => id.includes('ben-amuwo')));
});

test('shared ideas lead out to the other groves that walk them', () => {
  const m = chamberModel(visible(), schro);
  const prereg = m.shared.find(s => s.node.id === 'method-preregistration');
  assert.deepEqual(prereg.alsoWalkedBy.map(w => w.id).sort(), ['seventh-seat', 'sidus']);
  assert.ok(m.shared.some(s => s.node.id === 'concept-minded-language'));
});

test('layers are honoured: no Record, no chamber; no Myth, no echoes; no Interpretation, no inferred path', () => {
  assert.equal(chamberModel(visible(['relation', 'interpretation', 'myth']), schro), null);
  const noMyth = chamberModel(visible(['record', 'relation', 'interpretation']), schro);
  assert.equal(noMyth.echoes.length, 0);
  assert.ok(noMyth.rooms.every(r => !r.paths.echoes.length));
  const noReading = chamberModel(visible(['record', 'relation', 'myth']), schro);
  assert.ok(noReading.between.flatMap(b => b.relations).every(r => RELATIONS[r.family].layer === 'relation'));
});

test('walking a room is a deterministic trail that never leaves it', () => {
  const v = visible(), m = chamberModel(v, schro);
  const step = walk(m, 'schrociv-audit-finding-gate');
  assert.equal(step.room.id, 'register');
  assert.equal(step.previous.id, 'schrociv-audit-finding-boundary');
  assert.equal(step.next.id, 'schrociv-audit-finding-openai');
  assert.equal(walk(m, 'schrociv-audit').previous, null);
  assert.equal(roomFor(v, schro, 'schrociv-tale-prologue').id, 'tale');
  assert.equal(chamberOf(v, chambers, 'schrociv-atlas-finding-drift').id, schro.id);
  assert.equal(chamberOf(v, chambers, 'seventh-seat'), null);
  assert.equal(walk(m, 'schrodingers-civilization'), null, 'the work is the threshold, not a clearing');
});

test('chamber geometry is fixed, distinct and inside its frame', () => {
  for (const [grammar, count] of [['triad', 3], ['nested', 4], ['knot', 5]]) {
    const { points } = chamberGeometry(grammar, count);
    assert.deepEqual(chamberGeometry(grammar, count).points, points);
    assert.equal(new Set(points.map(p => `${p.x},${p.y}`)).size, count);
    for (const p of points) assert.ok(p.x > 60 && p.x < CHAMBER_VIEW.width - 60 && p.y > 70 && p.y < CHAMBER_VIEW.height - 90);
  }
});

test('the chamber page leads into every other view, escapes text and never loops motion', () => {
  const html = chamberPage(visible(), schro, { glossary: data.i18n?.glossary, sources: data.sources });
  for (const href of ['#/systems/schrodingers-civilization', '#/strata/schrodingers-civilization', '#/reading', '#/node/motif-cats-tail', '#/chamber/schrodingers-civilization/register'])
    assert.ok(html.includes(`href="${href}"`), href);
  assert.ok(!/<script|requestAnimationFrame|setInterval|infinite/.test(html));
  // The map is drawn by the Systems renderer: same stars, filaments and sigil.
  assert.ok(html.includes('class="constellation-svg"') && html.includes('class="project-sigil"') && html.includes('constellation-edge contains'));
  assert.ok(!html.includes('chamber-vertex'), 'no bespoke map primitives');
  assert.ok(html.includes('Schrödinger&#39;s Civilization'));
  const trail = chamberTrail(visible(), schro, 'schrociv-atlas-finding-stale');
  assert.ok(trail.includes('rel="prev"') && trail.includes('#/chamber/schrodingers-civilization/record'));
  assert.ok(chamberTrail(visible(), schro, 'schrodingers-civilization').includes('Enter the chamber'));
});

test('the tongues point their words into the chamber', () => {
  const glossary = JSON.parse(JSON.stringify(data.i18n?.glossary || { words: [] }));
  const html = tonguesPage(glossary, visible(), [{ code: 'en', lang: 'en', name: 'English', status: 'source' }], { chambers });
  assert.ok(html.includes('href="#/chamber/schrodingers-civilization"'));
});

test('a chamber theme is borrowed, cited, legible and additive', () => {
  const t = schro.theme;
  assert.equal(t.source, 'schrociv-web-repo');
  assert.ok(contrast(t.accent, PALACE_NIGHT) >= 4.5 && contrast(t.accent, t.panel) >= 4.5, 'accent text meets WCAG AA');
  const errs = theme => validateManifests(data, { chambers: { chambers: chambers.map(c => c.id === schro.id ? { ...schro, theme } : c) } }).errors;
  assert.deepEqual(errs(t), []);
  assert.ok(errs({ ...t, accent: '#3a3550' }).length, 'a dim accent is refused');
  assert.ok(errs({ ...t, source: undefined }).length, 'an uncited theme is refused');
  assert.ok(errs({ ...t, font: 'Arial' }).length, 'themes carry tokens, not new type');
  assert.ok(errs({ ...t, motifs: ['sparkles'] }).length);
  const html = chamberPage(visible(), schro, { sources: data.sources });
  assert.ok(html.includes('--chamber-accent:#d0bce9') && html.includes('chamber-dot') && html.includes('is-themed'));
  // Unthemed chambers render exactly as before.
  assert.ok(!chamberPage(visible(), { ...schro, theme: undefined }, { sources: data.sources }).includes('is-themed'));
});
