import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadData } from '../src/core/load.js';
import { readManifest } from '../src/core/manifests.js';
const src = readFileSync(new URL('../src/app/threshold.js', import.meta.url), 'utf8');
const data = loadData();
test('every door on the Threshold leads somewhere real', () => {
  const hrefs = [...src.matchAll(/[hH]ref: '(#\/[^']+)'/g)].map(m => m[1]);
  assert.equal(hrefs.length, 8, 'four doors, four ways back');
  for (const h of hrefs) {
    const [, screen, id, room] = h.split('/');
    if (screen === 'node') assert.ok(data.nodes.some(n => n.id === id), h);
    if (screen === 'chamber') assert.ok(readManifest('chambers').chambers.some(c => c.work === id && c.rooms.some(r => r.id === room)), h);
  }
});
test('the Threshold is marked as drafted and remembers only that a browser was welcomed', () => {
  assert.ok(src.includes('from the Author') && !src.includes('from the Author †'));
  assert.ok(src.includes("palace-came-for-v1")); assert.ok(!/fetch\(|navigator\.sendBeacon/.test(src), 'nothing leaves the browser');
});
test('every answer is remembered with a way back, and the Council knows each one', async () => {
  const { DOORS } = await import('../src/app/threshold.js');
  assert.deepEqual(DOORS.map(d => d.id), ['work', 'story', 'play', 'wander', 'strive']);
  for (const d of DOORS) assert.ok(d.back.length > 20, d.id);
  const council = readFileSync(new URL('../src/app/council.js', import.meta.url), 'utf8');
  for (const d of DOORS) assert.ok(council.includes(`${d.id}: { voice:`), d.id);
});
