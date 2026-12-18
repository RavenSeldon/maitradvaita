import test from 'node:test';
import assert from 'node:assert/strict';
import { authorNeon } from '../src/app/author-neon.js';
import { fourthSight } from '../src/app/fourth-sight.js';
import { readingPage } from '../src/app/reading.js';

test('front page links FKA twigs to Fourth Sight without placing the full banner on home', () => {
  const html = authorNeon();
  assert.match(html, /<strong><a class="author-fourth-sight-link" href="#\/reading\/fourth-sight"[^>]*>FKA twigs<\/a><\/strong>/);
  assert.doesNotMatch(html, /class="fourth-sight"/);
});

test('Fourth Sight plate stays intact inside the Reading Room and supports direct route', () => {
  const plate = fourthSight();
  assert.match(plate, /id="fourth-sight"/);
  assert.match(plate, /Silver thread[\s\S]*for FKA twigs/);
  assert.match(plate, /data-ahead/);
  const previous = globalThis.location;
  try {
    globalThis.location = { hash: '#/reading/fourth-sight' };
    const direct = readingPage();
    assert.match(direct, /id="fourth-sight"/);
    assert.doesNotMatch(direct, /archive-thread-page/);

    globalThis.location = { hash: '#/reading/connections' };
    const connections = readingPage();
    assert.match(connections, /archive-thread-page/);
  } finally {
    if (previous === undefined) delete globalThis.location;
    else globalThis.location = previous;
  }
});
