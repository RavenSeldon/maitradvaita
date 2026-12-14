import test from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { validateEncounter, encounterFor, encounterState, encounterConsequences, encounterArrival } from '../src/core/encounters.js';
import { encounterPage } from '../src/app/encounter.js';
const data = loadData(), graph = buildGraph(data), node = data.nodes.find(n => n.id === 'motif-nirvana');
test('after-hours scene choices are complete, replayable authored fiction with no scores or random gates', () => {
  assert.deepEqual(validateEncounter(node), []);
  const e = node.encounter;
  assert.equal(e.scenes.length, 3); assert.equal(e.scenes.flatMap(s => s.choices).length, 9);
  for (const scene of e.scenes) for (const choice of scene.choices) {
    const saved = encounterState(e, { scene: scene.id, choices: { [scene.id]: choice.id }, pocket: [`${scene.id}/${choice.id}`] });
    assert.equal(saved.choices[scene.id], choice.id); assert.equal(saved.pocket[0], `${scene.id}/${choice.id}`);
  }
  assert.ok(!/"(score|probability|points|level|unlock)"/.test(JSON.stringify(e)));
});
test('encounter is unavailable in all layer combinations without myth', () => {
  for (let mask = 0; mask < 16; mask++) {
    const layers = new Set(['record','relation','interpretation','myth'].filter((_, bit) => mask & (1 << bit)));
    const visible = view(graph, { layers });
    assert.equal(!!encounterFor(visible, node.id), layers.has('myth'));
    assert.equal(!!encounterPage(visible, node.id), layers.has('myth'));
  }
});
test('stale or malformed saved choices cannot invent scenes, thoughts or duplicate pocket entries', () => {
  const e = node.encounter;
  for (const corrupt of [null, false, [], 'text', { scene: 'missing', choices: { cup: 'unknown' }, pocket: ['cup/credentials', 'cup/credentials', 'missing/choice'] }]) {
    const s = encounterState(e, corrupt); assert.equal(s.scene, 'cup');
    assert.ok(s.pocket.length <= 1); assert.deepEqual(s.choices, {});
  }
});
test('encounter contract refuses record placement, dangling voices, duplicate scenes and invalid choices', () => {
  const clone = () => structuredClone(node);
  let bad = clone(); bad.kind = 'work'; assert.ok(validateEncounter(bad).some(s => s.includes('myth')));
  bad = clone(); bad.encounter.scenes[0].lines[0].voice = 'unknown'; assert.ok(validateEncounter(bad).length);
  bad = clone(); bad.encounter.scenes[1].id = 'cup'; assert.ok(validateEncounter(bad).length);
  bad = clone(); bad.encounter.scenes[0].choices[0].thought = ''; assert.ok(validateEncounter(bad).length);
  bad = clone(); bad.encounter.scenes[0].choices[1].id = bad.encounter.scenes[0].choices[0].id; assert.ok(validateEncounter(bad).length);
});
test('the vignette shell escapes text and keeps its original language explicit', () => {
  const bad = structuredClone(node); bad.encounter.title = '<img src=x onerror=alert(1)>';
  const html = encounterPage({ nodes: [bad] }, bad.id);
  assert.ok(html.includes('&lt;img')); assert.ok(!html.includes('<img src=x'));
  assert.ok(!/<img[^>]*onerror=/.test(html));
  assert.ok(html.includes('lang="en" translate="no"'));
  assert.equal((html.match(/data-scene=/g) || []).length, 3);
});

test('all 27 paths finish with exactly their selected traces and upstream echoes', () => {
  const e = node.encounter, [cup, mirror, door] = e.scenes;
  for (const a of cup.choices) for (const b of mirror.choices) for (const c of door.choices) {
    const result = encounterConsequences(e, { scene: door.id, choices: { cup: a.id, mirror: b.id, door: c.id } });
    assert.equal(result.complete, true);
    assert.deepEqual(result.traces.map(t => t.text), [a.leaves, b.leaves, c.leaves]);
    assert.deepEqual(result.echoes, door.echoes.filter(x => [a.id, b.id].some(id => x.when.endsWith('/' + id))).flatMap(x => x.lines));
  }
});

test('replaying and resetting replace consequences without carrying stale prose', () => {
  const e = node.encounter;
  const first = { scene: 'door', choices: { cup: 'grail', mirror: 'pose', door: 'entrance' } };
  const before = encounterConsequences(e, first);
  const after = encounterConsequences(e, { ...first, choices: { ...first.choices, cup: 'tea' } });
  assert.notEqual(before.traces[0].text, after.traces[0].text);
  assert.ok(!after.echoes.some(l => /Grail/.test(l.text)));
  assert.deepEqual(after.traces.slice(1), before.traces.slice(1));
  const reset = encounterConsequences(e, { pocket: ['cup/grail'], traces: before.traces });
  assert.equal(reset.complete, false); assert.deepEqual(reset.traces, []); assert.deepEqual(reset.echoes, []);
  assert.equal(encounterConsequences(e, { choices: { cup: 'fake', mirror: 'pose', door: 'hold' } }).complete, false);
});

test('echo references and ending prose are validated instead of accepting dangling branches', () => {
  const bad = structuredClone(node);
  bad.encounter.scenes[1].echoes[0].when = 'cup/fake';
  assert.ok(validateEncounter(bad).some(e => e.includes('echoes')));
  bad.encounter.scenes[1].echoes[0].when = 'mirror/pose';
  assert.ok(validateEncounter(bad).some(e => e.includes('echoes')));
  delete bad.encounter.scenes[0].choices[0].leaves;
  assert.ok(validateEncounter(bad).some(e => e.includes('traces')));
});

test('Council arrival requires its visible authored level and tolerates broken storage', () => {
  assert.equal(encounterArrival({ nodes: data.nodes }, ['lightbringer']), true);
  for (const levels of [null, {}, 'lightbringer', ['rise'], []]) assert.equal(encounterArrival({ nodes: data.nodes }, levels), false);
  assert.equal(encounterArrival({ nodes: [] }, ['lightbringer']), false);
});
