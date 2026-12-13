import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GANG, nearGang } from '../xi/3d/galaxy-gang.js';

test('Galaxy Gang: Ben is the Author, first; everyone credited; read by walking up', () => {
  assert.deepEqual(GANG[0], ['Ben Amuwo', 'Author']);
  for (const n of ['Baracus', 'Astra', 'Z3THN']) assert.ok(GANG.some(([w]) => w.includes(n)), n);
  assert.equal(nearGang({ x: 0, z: 0 }, { x: 3, z: 4 }), true); assert.equal(nearGang({ x: 0, z: 0 }, { x: 6, z: 8 }), false);
});

test('The orca answers Baal, and cinema is only for big moments', () => {
  const city = readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8');
  assert.match(city, /orcaSky\.dip\(\)/);
  assert.match(city, /tideT >= 0 \|\| notTwoFX\.active \|\| dawnT > 0/);
});
