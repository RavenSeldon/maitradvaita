import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadData } from '../src/core/load.js';
import { readManifest } from '../src/core/manifests.js';
const src = readFileSync(new URL('../src/app/threshold.js', import.meta.url), 'utf8');
const data = loadData();
test('every door on the Threshold leads somewhere real', () => {
  const hrefs = [...src.matchAll(/href: '(#\/[^']+)'/g)].map(m => m[1]);
  assert.equal(hrefs.length, 3);
  for (const h of hrefs) {
    const [, screen, id, room] = h.split('/');
    if (screen === 'node') assert.ok(data.nodes.some(n => n.id === id), h);
    if (screen === 'chamber') assert.ok(readManifest('chambers').chambers.some(c => c.work === id && c.rooms.some(r => r.id === room)), h);
  }
});
test('the Threshold is marked as drafted and remembers only that a browser was welcomed', () => {
  assert.ok(src.includes('from the Author †'));
  assert.equal((src.match(/localStorage\.setItem/g) || []).length, 1);
});
