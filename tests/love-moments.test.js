import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOVE, loveLevel } from '../xi/3d/love-beacon.js';
import { MOMENTS, on, emit } from '../xi/3d/moments.js';

test('Love Beacon burns only at the blackest midnight', () => {
  assert.equal(loveLevel(.5), 0); assert.equal(loveLevel(.85), 0); assert.ok(loveLevel(.95) > .9); assert.equal(LOVE.line, 'Love stays lit.');
});

test('Handshake: moments broadcast to any listener, and the city emits all five', () => {
  let got = null; const off = on('not-two', d => { got = d; }); emit('not-two', { x: 1 }); off(); emit('not-two', { x: 2 });
  assert.deepEqual(got, { x: 1 });
  const city = readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8');
  for (const m of MOMENTS) assert.match(city, new RegExp(`emit\\('${m}'`), m);
});
