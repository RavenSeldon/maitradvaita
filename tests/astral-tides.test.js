import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TIDES, TIDE_BEATS, tidesShouldStart, lookingUp, tidePhase, orcaPose } from '../xi/3d/astral-tides.js';

test('Astral Tides starts only after ~3 s of still looking up, once, never in a duel or Raven Midnight', () => {
  assert.equal(tidesShouldStart({ lookFor: 3 }), true);
  assert.equal(tidesShouldStart({ lookFor: 2.9 }), false);
  assert.equal(tidesShouldStart({ lookFor: 5, played: true }), false);
  assert.equal(tidesShouldStart({ lookFor: 5, duel: true }), false);
  assert.equal(tidesShouldStart({ lookFor: 5, midnight: .6 }), false);
  assert.equal(lookingUp({ pitch: -.3, still: true, onScreen: true }), true);
  assert.equal(lookingUp({ pitch: .2, still: true, onScreen: true }), false);
  assert.equal(lookingUp({ pitch: -.3, still: false, onScreen: true }), false);
  assert.equal(TIDES.gift, 10);
});

test('Astral Tides timeline: hold, fast breach, slow glide low over the street, rise home', () => {
  assert.deepEqual(['hold', 'breach', 'glide', 'rise', 'credit', 'done'].map((n, i) => tidePhase([.5, 1.5, 3, 6, 8, 10][i]).name), ['hold', 'breach', 'glide', 'rise', 'credit', 'done']);
  assert.ok(TIDE_BEATS.breach - TIDE_BEATS.hold < TIDE_BEATS.glide - TIDE_BEATS.breach, 'timing contrast');
  const home = { x: 0, y: 260, z: -400 };
  assert.ok(orcaPose(3.5, home).y < 50, 'glides low over the lanterns');
  assert.deepEqual(orcaPose(9, home), { ...home, s: 1 }, 'home again');
});

test('Astral Tides credits Ben and is wonder, not power', () => {
  const src = readFileSync(new URL('../xi/3d/astral-tides.js', import.meta.url), 'utf8');
  assert.match(src, /authored by Ben Amuwo/);
  assert.match(src, /You are not alone in these tides\./);
  assert.doesNotMatch(src, /strike\(|hits|damage|\b(gun|rifle|bullet)s?\b/i);
});
