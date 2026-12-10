import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { validateCouncil, councilFor, councilState, councilStep, councilOpening, visibleChoices } from '../src/core/council.js';
import { councilPage } from '../src/app/council.js';
const data = loadData(), graph = buildGraph(data), node = data.nodes.find(n => n.id === 'motif-council-threshold'), c = node.council;
const ids = s => visibleChoices(c, s).map(x => x.id);

test('the council is valid, WORKING myth, and carries no scores or dice', () => {
  assert.deepEqual(validateCouncil(node), []);
  assert.equal(node.status, 'WORKING'); assert.equal(node.drafted, 'baracus');
  assert.ok(!/"(score|probability|points|dice|roll|level)"/.test(JSON.stringify(c)));
});

test('failure teaches, turns the wheel, and opens the lower door and the tenth', () => {
  let s = councilOpening(c, councilState(c)).state;
  assert.deepEqual(ids(s), ['cut', 'pocket', 'predict', 'kick']);
  let r = councilStep(c, s, 'cut'); s = r.state;
  assert.equal(r.beats[0].kind, 'fail'); assert.equal(s.turns, 1); assert.deepEqual(s.carried, ['not-two']); assert.equal(s.scene, 'door');
  assert.ok(ids(s).includes('stairs'));
  r = councilStep(c, s, 'predict'); s = r.state;
  assert.deepEqual(s.carried, ['not-two', 'guest', 'golden'], 'curiosity tempered with wisdom arrives from both failures');
  assert.ok(!ids(s).includes('tenth'));
  r = councilStep(c, s, 'cut'); s = r.state;
  assert.equal(r.beats[0].kind, 'pass'); assert.equal(s.scene, 'claim'); assert.equal(s.turns, 2);
  r = councilStep(c, s, 'swallow'); s = r.state; assert.equal(s.turns, 3); assert.ok(ids(s).includes('bow'));
  r = councilStep(c, s, 'bow'); s = r.state; assert.equal(s.scene, 'door');
  assert.ok(ids(s).includes('tenth'));
  r = councilStep(c, s, 'tenth'); s = r.state;
  assert.deepEqual(s.carried, [], 'Amitābha sets everything down'); assert.equal(s.turns, 3, 'the wheel remembers');
  const exit = r.beats.find(b => b.kind === 'door');
  assert.equal(exit.href, '#/node/motif-nirvana', 'the tenth door opens onto the existing Nirvana room, not a rival one');
  assert.ok(data.nodes.some(n => `#/node/${n.id}` === exit.href));
  assert.ok(r.beats.some(b => b.voice === 'mahoraga') === false, 'a pass does not turn the wheel');
});

test('the council exists only where the myth layer is visible', () => {
  for (let mask = 0; mask < 16; mask++) {
    const layers = new Set(['record', 'relation', 'interpretation', 'myth'].filter((_, bit) => mask & (1 << bit)));
    const visible = view(graph, { layers });
    assert.equal(!!councilFor(visible, node.id), layers.has('myth'));
  }
});

test('stale or hostile saved state cannot invent thoughts, scenes or choices', () => {
  for (const bad of [null, 'x', [], { scene: 'vault', carried: ['golden', 'golden', 'credentials'], turns: -4, visits: ['vault'] }]) {
    const s = councilState(c, bad);
    assert.equal(s.scene, 'door'); assert.ok(s.carried.every(t => Object.hasOwn(c.thoughts, t))); assert.ok(s.turns >= 0);
    assert.equal(new Set(s.carried).size, s.carried.length);
  }
  const s = councilState(c, {});
  assert.equal(councilStep(c, s, 'tenth').state, s, 'a hidden door cannot be chosen');
  assert.equal(councilStep(c, s, 'nope').beats.length, 0);
});

test('every failure is answered by the wheel, and scene changes get a title card', () => {
  const r = councilStep(c, councilOpening(c, councilState(c)).state, 'kick');
  assert.ok(r.beats.some(b => b.kind === 'turn')); assert.ok(r.beats.some(b => b.voice === 'mahoraga'));
  const inside = councilStep(c, councilStep(c, r.state, 'stairs').state, 'leave');
  assert.ok(councilStep(c, r.state, 'stairs').beats.some(b => b.kind === 'card'));
  assert.equal(inside.state.scene, 'door');
});

test('the contract refuses record placement, unknown voices and unknown thoughts; the shell escapes text', () => {
  const clone = () => structuredClone(node);
  let bad = clone(); bad.kind = 'work'; assert.ok(validateCouncil(bad).some(e => e.includes('myth')));
  bad = clone(); bad.council.scenes[0].first.lines[1].voice = 'stranger'; assert.ok(validateCouncil(bad).length);
  bad = clone(); bad.council.scenes[0].choices[0].requires = ['enlightenment']; assert.ok(validateCouncil(bad).length);
  bad = clone(); bad.council.scenes[0].choices[5].pass.href = 'javascript:alert(1)'; assert.ok(validateCouncil(bad).length);
  bad = clone(); bad.council.title = '<img src=x onerror=alert(1)>';
  const html = councilPage({ nodes: [bad] }, bad.id);
  assert.ok(html.includes('&lt;img')); assert.ok(!html.includes('<img'));
  assert.ok(html.includes('lang="en" translate="no"'));
});

test('the expansions page gathers Nirvana, and XI opens the city without claiming any record', async () => {
  const { expansions, expansionsPage } = await import('../src/app/expansions.js');
  assert.deepEqual(expansions.map(x => x.numeral), ['X', 'XI']);
  assert.equal(expansions[1].rooms.length, 0, 'XI asserts no records; it is a game');
  assert.equal(expansions[1].play.href, './xi/');
  for (const id of expansions[0].rooms) assert.ok(data.nodes.some(n => n.id === id && n.kind === 'motif'), id);
  const helpers = { href: id => `#/node/${id}`, title: n => n.title };
  const withMyth = expansionsPage(view(graph, { layers: new Set(['record', 'relation', 'interpretation', 'myth']) }), helpers);
  assert.ok(withMyth.includes('#/node/motif-nirvana')); assert.ok(withMyth.includes('href="./xi/"'));
  const without = expansionsPage(view(graph, { layers: new Set(['record']) }), helpers);
  assert.ok(!without.includes('#/node/motif-'), 'myth rooms never leak without the myth layer');
});

test('the spice overflows from the Seventh Seat into the council, and stays myth', () => {
  const spice = data.nodes.find(n => n.id === 'motif-water-owed');
  assert.equal(spice.kind, 'motif'); assert.equal(spice.status, 'WORKING');
  assert.ok(data.relations.some(r => r.from === spice.id && r.to === 'seventh-seat' && r.family === 'MOTIF'));
  let s = councilOpening(c, councilState(c)).state;
  s = councilStep(c, s, 'kick').state; s = councilStep(c, s, 'stairs').state;
  assert.equal(s.scene, 'claim'); assert.ok(ids(s).includes('chair'));
  const r = councilStep(c, s, 'chair');
  assert.equal(r.beats[0].kind, 'pass'); assert.ok(r.state.carried.includes('water-owed')); assert.equal(r.state.scene, 'claim');
});

test('each fall costs more years than the last, mastery eases them, and the tenth door makes you young', async () => {
  const { reflection, YOUNG } = await import('../src/core/council.js');
  let s = councilOpening(c, councilState(c)).state;
  assert.equal(s.age, YOUNG); assert.equal(reflection(s.age), 'young');
  s = councilStep(c, s, 'kick').state; assert.equal(s.age, YOUNG + 1);
  s = councilStep(c, s, 'pocket').state; assert.equal(s.age, YOUNG + 3);
  let r = councilStep(c, s, 'cut'); s = r.state; assert.equal(s.age, YOUNG + 6, 'the third fall costs three years');
  assert.ok(r.beats.some(b => b.kind === 'age'));
  assert.ok(s.carried.includes('not-two'), 'mastery is kept');
  r = councilStep(c, s, 'cut'); s = r.state;
  assert.equal(r.beats[0].kind, 'pass'); assert.ok(r.beats.some(b => b.kind === 'eased')); assert.equal(s.debt, 2);
  assert.ok(!JSON.stringify(r.beats).match(/"age":\s*\d/), 'beats never carry the number');
  s = councilStep(c, councilStep(c, s, 'leave').state, 'tenth').state;
  assert.equal(s.age, YOUNG); assert.equal(s.debt, 0);
  assert.equal(councilState(c, { age: -5, debt: 'x' }).age, YOUNG);
});

test('level-ups are earned once, kept through Begin again, and unlock the stairs from the start', () => {
  let s = councilOpening(c, councilState(c)).state;
  assert.ok(!ids(s).includes('stairs'));
  let r = councilStep(c, s, 'kick'); s = r.state;
  assert.ok(s.levels.includes('rise')); assert.ok(r.beats.some(b => b.kind === 'level' && b.level === 'rise'));
  assert.equal(councilStep(c, s, 'pocket').beats.filter(b => b.kind === 'level').length, 0, 'earned only once');
  const fresh = councilState(c, { levels: s.levels });
  assert.equal(fresh.age, 20); assert.deepEqual(fresh.carried, []);
  assert.ok(ids(fresh).includes('stairs'), 'Rise opens the stairs on a fresh run');
  assert.deepEqual(councilState(c, { levels: ['god-mode', 'rise', 'rise'] }).levels, ['rise']);
  s = { ...councilOpening(c, councilState(c)).state, turns: 3 };
  r = councilStep(c, s, 'tenth');
  assert.ok(r.state.levels.includes('lightbringer'));
});

test('every level-up has a reveal line, and the page stays silent until asked', async () => {
  for (const l of c.levels) { assert.ok(l.toast && l.gloss.length > 40, l.id); }
  const html = councilPage({ nodes: [node] }, node.id);
  assert.ok(html.includes('data-council-sound aria-pressed="false"'), 'sound starts off');
});

test('Mañjuśrī’s Blade is WORKING myth drafted by Gemmi and unlocks Mañjuśrī’s Edge in the Council', () => {
  const blade = data.nodes.find(n => n.id === 'motif-manjushri');
  assert.ok(blade, 'motif-manjushri exists');
  assert.equal(blade.kind, 'motif');
  assert.equal(blade.status, 'WORKING');
  assert.equal(blade.drafted, 'gemmi');
  assert.ok(data.relations.some(r => r.from === 'motif-manjushri' && r.to === 'motif-council-threshold' && r.family === 'MOTIF'));
  let s = councilOpening(c, councilState(c)).state;
  s = councilStep(c, s, 'cut').state;
  s = councilStep(c, s, 'predict').state;
  s = councilStep(c, s, 'cut').state;
  assert.equal(s.scene, 'claim');
  assert.ok(ids(s).includes('sever'), 'Mañjuśrī’s neon blade choice appears once not-two is carried');
  const r = councilStep(c, s, 'sever');
  assert.equal(r.beats[0].kind, 'pass');
  assert.ok(r.state.carried.includes('clean-seam'));
  assert.ok(r.state.levels.includes('manjushri-edge'));
  assert.ok(r.beats.some(b => b.kind === 'level' && b.level === 'manjushri-edge'));
  assert.equal(r.state.scene, 'door');
});
