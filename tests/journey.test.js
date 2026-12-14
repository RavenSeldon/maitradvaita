import test from 'node:test';
import assert from 'node:assert/strict';
import { createSavedPlaces, createReadingPlaces, placeKey } from '../src/app/journey-model.js';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';

const memory = () => { const values = new Map(); return { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }; };
test('undo restores bookmark order and storage without exposing filtered records', () => {
  const storage = memory(), saved = createSavedPlaces(storage);
  const all = { nodes: ['first', 'hidden', 'last'].map(id => ({ id })) };
  const filtered = { nodes: [all.nodes[0], all.nodes[2]] };
  for (const n of all.nodes) saved.toggle(n.id, all);
  saved.toggle('first', filtered);
  assert.equal(saved.canUndo, true);
  assert.equal(saved.undo(), true);
  assert.deepEqual(saved.visible(filtered).map(n => n.id), ['first', 'last']);
  assert.deepEqual(createSavedPlaces(storage).visible(all), all.nodes);
  assert.equal(saved.undo(), false);
  saved.clear();
  assert.equal(saved.size, 0);
  saved.clear(); // An empty clear must not discard the existing undo.
  saved.undo();
  assert.deepEqual(saved.visible(all), all.nodes);
  assert.equal(saved.size, 3);
});
test('undo is session-only, works without storage, and never overwrites a later addition', () => {
  const storage = memory(), saved = createSavedPlaces(storage);
  const all = { nodes: ['first', 'second'].map(id => ({ id })) };
  saved.toggle('first', all); saved.clear();
  assert.equal(createSavedPlaces(storage).canUndo, false);
  assert.equal(saved.toggle('missing', all), false);
  assert.equal(saved.canUndo, true);
  saved.toggle('second', all);
  assert.equal(saved.undo(), false);
  assert.deepEqual(saved.visible(all), [all.nodes[1]]);
  const denied = createSavedPlaces(null);
  denied.toggle('first', all); denied.clear(); denied.undo();
  assert.equal(denied.has('first'), true);
  assert.equal(denied.persistent, false);
});
test('saved places persist IDs only and never recover a hidden record in any layer combination', () => {
  const storage = memory(), saved = createSavedPlaces(storage), graph = buildGraph(loadData()), all = view(graph);
  for (const node of all.nodes) assert.equal(saved.toggle(node.id, all), true);
  const restored = createSavedPlaces(storage);
  for (let mask = 0; mask < 16; mask++) {
    const layers = ['record', 'relation', 'interpretation', 'myth'].filter((_, bit) => mask & (1 << bit));
    const filtered = view(graph, { layers: new Set(layers) });
    assert.deepEqual(restored.visible(filtered).map(n => n.id), all.nodes.filter(n => filtered.nodes.some(v => v.id === n.id)).map(n => n.id));
  }
  assert.equal(saved.toggle('missing', all), false);
  assert.equal(saved.toggle(all.nodes[0].id, { nodes: [] }), false);
  assert.equal(saved.has(all.nodes[0].id), true);
  saved.toggle(all.nodes[0].id, all);
  assert.equal(createSavedPlaces(storage).has(all.nodes[0].id), false);
  saved.clear(); assert.deepEqual(createSavedPlaces(storage).visible(all), []);
});
test('saved places survive denied storage in memory, reject corrupt input and bound capacity without silently evicting', () => {
  const denied = { getItem() { throw Error('denied'); }, setItem() { throw Error('denied'); } };
  const saved = createSavedPlaces(denied), visible = { nodes: Array.from({ length: 101 }, (_, i) => ({ id: `place-${i}` })) };
  for (const n of visible.nodes.slice(0, 100)) saved.toggle(n.id, visible);
  assert.equal(saved.persistent, false); assert.equal(saved.visible(visible).length, 100);
  assert.equal(saved.toggle('place-100', visible), false);
  assert.equal(saved.has('place-0'), true);
  for (const value of ['null', '{}', '{', '[1,"<script>","good","good"]']) {
    const store = createSavedPlaces({ getItem: () => value });
    assert.equal(store.visible({ nodes: [{ id: 'good' }] }).length, value.includes('good') ? 1 : 0);
  }
});
test('reading places preserve scroll and both open and closed disclosures across a session reload', () => {
  const storage = memory(), places = createReadingPlaces(storage);
  const layers = new Set(['myth', 'record']);
  const key = placeKey('#/node/sidus-e1', layers);
  const state = { y: 864, details: [['local-system', false], ['citation-sidus-e1', true]] };
  places.put(key, state);
  assert.deepEqual(createReadingPlaces(storage).get(key), state);
  assert.equal(placeKey('#/node/sidus-e1', new Set(['record', 'myth'])), key);
  assert.notEqual(placeKey('#/node/sidus-e1', new Set(['record'])), key);
  assert.equal(placeKey('#/strata/sidus', layers), null);
  assert.ok(placeKey('#/chamber/sidus/e1', layers));
});
test('reading state tolerates malformed storage, bounds memory and retains recent places', () => {
  const storage = memory(), places = createReadingPlaces(storage);
  for (let i = 0; i < 101; i++) places.put(`place-${i}`, { y: i, details: [] });
  assert.equal(places.get('place-0'), undefined);
  assert.equal(createReadingPlaces(storage).get('place-100').y, 100);
  places.put('bad', { y: Infinity, details: [['valid', true], ['bad', 'yes'], null] });
  assert.deepEqual(places.get('bad'), { y: 0, details: [['valid', true]] });
  for (const input of ['null', '{}', '[null,2,[]]', '{']) assert.doesNotThrow(() => createReadingPlaces({ getItem: () => input }));
  const denied = createReadingPlaces({ getItem() { throw Error(); }, setItem() { throw Error(); } });
  denied.put('local', { y: 10 }); assert.equal(denied.get('local').y, 10);
});
