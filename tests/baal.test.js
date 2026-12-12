import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BAAL_RULES, freshBaal, baalStep, baalSide } from '../xi/3d/baal.js';

const B = { x: 0, z: 0 };
const step = (s, t, x, z) => baalStep(s, { type: 'step', t, at: { x, z } }, B);

test('Baal rules: three sides, 8 m, 4 s to befuddle; 3 s to convert with Red Light; +40', () => {
  assert.deepEqual([BAAL_RULES.sides, BAAL_RULES.sideRadius, BAAL_RULES.befuddleWindow, BAAL_RULES.convertWindow, BAAL_RULES.reward], [3, 8, 4, 3, 40]);
  assert.notEqual(baalSide(B, { x: 0, z: 5 }), baalSide(B, { x: 5, z: 0 }));
  let r = step(freshBaal(), 0, 0, 5); r = step(r.state, 1, 0, 6);
  assert.equal(r.state.mode, 'drift', 'two steps on the same side do not count twice');
  r = step(r.state, 1.5, 5, 0); r = step(r.state, 2, -5, 0);
  assert.equal(r.change, 'befuddled'); assert.equal(r.state.until, 5);
  const miss = baalStep(r.state, { type: 'red', t: 3, from: { x: 10, z: 10 }, to: { x: 20, z: 10 } }, B);
  assert.equal(miss.state.mode, 'befuddled', 'a red line that misses changes nothing');
  const hit = baalStep(r.state, { type: 'red', t: 3, from: { x: -10, z: 1 }, to: { x: 10, z: 1 } }, B);
  assert.equal(hit.change, 'converted');
  const late = baalStep(r.state, { type: 'red', t: 5.5, from: { x: -10, z: 1 }, to: { x: 10, z: 1 } }, B);
  assert.equal(late.change, 'recovered'); assert.equal(late.state.mode, 'drift');
});

test('Baal rules: steps too far or too slow do not befuddle; red before befuddling does nothing', () => {
  let r = step(freshBaal(), 0, 0, 9); assert.equal(r.state.steps.length, 0);
  r = step(freshBaal(), 0, 0, 5); r = step(r.state, 2, 5, 0); r = step(r.state, 4.5, -5, 0);
  assert.equal(r.state.mode, 'drift', 'the first step expired after 4 s');
  const early = baalStep(freshBaal(), { type: 'red', t: 1, from: { x: -10, z: 0 }, to: { x: 10, z: 0 } }, B);
  assert.equal(early.change, null);
});

test('Baal is original, unarmed and wired into the city', () => {
  const src = readFileSync(new URL('../xi/3d/baal.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\b(gun|pistol|rifle|bullet|firearm|blood|gore)s?\b/i);
  assert.match(readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8'), /createBaal\(/);
});
