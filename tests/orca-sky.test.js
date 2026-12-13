import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ORCA_STARS, skyPoint } from '../xi/3d/orca-sky.js';

test('Galactic Orca sky: a closed star thread mapped upright onto the sky', () => {
  assert.deepEqual(ORCA_STARS[0], ORCA_STARS.at(-1), 'the thread closes');
  const fin = skyPoint([349, 26]), belly = skyPoint([365, 297]);
  assert.ok(fin.y > belly.y, 'the dorsal fin is above the belly (SVG y is flipped)');
  const xs = ORCA_STARS.map(p => skyPoint(p).x);
  assert.ok(Math.max(...xs) - Math.min(...xs) <= 560, 'fits the sky width');
});

test('Galactic Orca sky is original, credited, unarmed and wired in', () => {
  const src = readFileSync(new URL('../xi/3d/orca-sky.js', import.meta.url), 'utf8');
  assert.match(src, /Nigerian Galactic Orca/); assert.match(src, /Astra/);
  assert.doesNotMatch(src, /\b(gun|rifle|bullet)s?\b/i);
  assert.match(readFileSync(new URL('../xi/3d/persephone.js', import.meta.url), 'utf8'), /createOrcaSky\(/);
});
