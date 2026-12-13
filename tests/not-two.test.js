import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { NOT_TWO, notTwoReady, notTwoHits, NOT_TWO_TARGETS } from '../xi/3d/not-two.js';

test('Not-Two Light: Red Light within 0.8 s of a Blue Light landing; 40 Àṣẹ; 3 s cooldown', () => {
  assert.deepEqual([NOT_TWO.window, NOT_TWO.cost, NOT_TWO.cooldown, NOT_TWO.reach], [.8, 40, 3, 1.6]);
  assert.equal(notTwoReady({ sinceBlue: .3, ase: 40 }), true);
  assert.equal(notTwoReady({ sinceBlue: .81, ase: 100 }), false, 'window closed');
  assert.equal(notTwoReady({ sinceBlue: -1, ase: 100 }), false, 'no pull yet');
  assert.equal(notTwoReady({ sinceBlue: .3, ase: 39 }), false, 'cannot afford: falls back to Red Light');
  assert.equal(notTwoReady({ sinceBlue: .3, ase: 0, flare: 2 }), true, 'a flare pays');
  assert.equal(notTwoReady({ sinceBlue: .3, ase: 90, cd: .5 }), false, 'cooldown');
  assert.equal(notTwoReady({ sinceBlue: .3, ase: 90, busy: true }), false);
});

test('Not-Two Light is our own: no copied names, no weapons, wired to the shared control', () => {
  const src = readFileSync(new URL('../xi/3d/not-two.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /hollow|murasaki|\b(gun|rifle|bullet)s?\b/i);
  const city = readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8');
  assert.match(city, /if \(notTwoNow\(\)\) return notTwoLight\(\)/);
});

test('The blade that cuts ignorance, not people: only a willing contest is in the hit list', () => {
  assert.deepEqual([...NOT_TWO_TARGETS], ['duel', 'lantern', 'baal']);
  const all = ['duel', 'lantern', 'baal', 'walker', 'car', 'stitch', 'orca', 'child', 'building'].map(kind => ({ kind }));
  assert.deepEqual(notTwoHits([false, null, ...all]).map(t => t.kind), ['duel', 'lantern', 'baal']);
});
