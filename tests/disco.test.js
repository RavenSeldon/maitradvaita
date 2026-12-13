import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DISCO, TRIAD, beatAt, flipped, discoOn, pulsesPerSecond } from '../xi/3d/disco.js';

test('Cyberdigital Disco: arms after 2 s of dancing, lasts at most 20 s, flips every 8 beats', () => {
  assert.equal(discoOn(1.9, 0), false); assert.equal(discoOn(2, 0), true); assert.equal(discoOn(5, 20), false);
  assert.deepEqual(beatAt(60 / 112 * 3.5), { beat: 3, phase: .5 });
  assert.equal(flipped(7), false); assert.equal(flipped(8), true); assert.equal(flipped(16), false);
  assert.deepEqual([...TRIAD], ['#ff2a6d', '#f7ef6a', '#7ef9ff']);
});

test('Photosensitive-safe and kid-safe: under 3 pulses a second, no strobe, our own tag, wired in', () => {
  assert.ok(pulsesPerSecond() < 3);
  assert.doesNotMatch(DISCO.tag.join(' '), /mustard/i);
  const src = readFileSync(new URL('../xi/3d/disco.js', import.meta.url), 'utf8');
  assert.match(src, /authored by Ben Amuwo/); assert.doesNotMatch(src, /strobe\(|\b(gun|rifle|bullet)s?\b/i);
  const city = readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8');
  assert.match(city, /emit\('disco'/); assert.match(city, /k === 'x'\) toggleDance\(\)/);
});
