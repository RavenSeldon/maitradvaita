// Article VII: the temple grows through configuration, not engine edits.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { validateManifests, readManifest } from '../src/core/manifests.js';

const data = loadData();
const chambers = readManifest('chambers'), music = readManifest('music');

test('a new track is one manifest entry', () => {
  const m = { ...music, tracks: [{ ...music._example }] };
  assert.deepEqual(validateManifests(data, { chambers, music: m }).errors, []);
});

test('a track without a licence, or hosted remotely, is refused', () => {
  const bad = { ...music, tracks: [{ ...music._example, licence: '' }, { ...music._example, id: 'b', src: 'https://example.com/x.mp3' }] };
  assert.equal(validateManifests(data, { chambers, music: bad }).errors.length, 2);
});

test('silence is the default', () => {
  assert.ok(validateManifests(data, { chambers, music: { ...music, defaults: { autoplay: true } } }).errors.length > 0);
});

test('a chamber must name a real work and a known grammar, with a reason', () => {
  const c = { chambers: [...chambers.chambers, { id: 'ghost', work: 'nope', depth: 'deep', grammar: 'spiral' }] };
  assert.ok(validateManifests(data, { chambers: c, music }).errors.length >= 3);
});
