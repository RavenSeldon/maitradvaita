import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BLUE_RULES, blueReady, pickPullTarget, clearLine } from '../xi/3d/blue-light.js';

const flat = () => 0;
test('Blue Light rules: 25 Àṣẹ, 0.6 s still, 24 m, locks Red Light 1.2 s', () => {
  assert.deepEqual([BLUE_RULES.cost, BLUE_RULES.still, BLUE_RULES.range, BLUE_RULES.redLock], [25, .6, 24, 1.2]);
  assert.equal(blueReady({ stillFor: .5, ase: 100 }), false, 'moving or not yet still');
  assert.equal(blueReady({ stillFor: .6, ase: 24 }), false, 'not enough Àṣẹ');
  assert.equal(blueReady({ stillFor: .6, ase: 0, flare: 3 }), true, 'flare pays');
  assert.equal(blueReady({ stillFor: 1, ase: 50, redCd: .2 }), false);
  assert.equal(blueReady({ stillFor: 1, ase: 50, busy: true }), false);
  assert.equal(blueReady({ stillFor: 1, ase: 50 }), true);
});

test('Blue Light picks what you face, in range, and stops short of it', () => {
  const o = { x: 0, y: 0, z: 0, yaw: 0 };
  assert.equal(pickPullTarget(o, [{ x: 0, z: 30, kind: 'lantern' }], flat), null, 'out of range');
  assert.equal(pickPullTarget(o, [{ x: 0, z: -10, kind: 'lantern' }], flat), null, 'behind you');
  const t = pickPullTarget(o, [{ x: 0, z: 20, kind: 'lantern' }, { x: 1, z: 10, kind: 'lantern' }], flat);
  assert.equal(t.kind, 'lantern'); assert.ok(Math.hypot(t.x - 1, t.z - 10) > 2 && t.z < 10, 'nearest, stopped short');
  const wall = (x, z) => (z > 5 && z < 6 ? 30 : 0);
  assert.equal(pickPullTarget(o, [{ x: 0, z: 12 }], wall), null, 'a tall wall blocks the line');
});

test('Blue Light finds a roof edge ahead when nothing else is in reach', () => {
  const o = { x: 0, y: 0, z: 0, yaw: 0 };
  const roof = (x, z) => (z >= 10 ? 8 : 0);
  const e = pickPullTarget(o, [], roof);
  assert.equal(e.kind, 'roof'); assert.equal(e.y, 8); assert.ok(e.z > 10);
  assert.equal(pickPullTarget(o, [], (x, z) => (z >= 10 ? 40 : 0)), null, 'too high to reach');
  assert.equal(pickPullTarget(o, [], flat), null, 'nothing ahead');
  assert.equal(clearLine({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 10 }, flat), true);
});

test('Blue Light shares the Red Light control and carries no weapons', () => {
  const src = readFileSync(new URL('../xi/3d/blue-light.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /\b(gun|pistol|rifle|bullet|firearm)s?\b/i);
  const city = readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8');
  assert.match(city, /const blue = blueTarget\(\); if \(blue\) return blueLight\(blue\)/);
});
