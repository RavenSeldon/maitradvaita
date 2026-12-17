import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { expansionsPage } from '../src/app/expansions.js';
import { BEATS, newScore, scoreStep, scoreTotals } from '../xi/measure/score.js';

const play = (bits, score) => bits.reduce((state, bit) => scoreStep(state, bit ? 'mark' : 'rest'), score);

test('the score holds the first phrase through handoff and response', () => {
  const fresh = newScore();
  assert.equal(scoreStep(fresh, 'answer'), fresh);
  assert.equal(scoreTotals(fresh), null);
  const first = [1, 1, 0, 1, 0, 0, 0, 1];
  const handoff = play(first, fresh);
  assert.equal(handoff.phase, 'handoff');
  assert.deepEqual(handoff.A, first.map(Boolean));
  assert.equal(Object.isFrozen(handoff.A), true);
  assert.equal(scoreStep(handoff, 'mark'), handoff);
  const answering = scoreStep(handoff, 'answer');
  const finished = play([1, 0, 1, 1, 0, 0, 0, 0], answering);
  assert.equal(finished.phase, 'done');
  assert.equal(finished.A, handoff.A);
  assert.equal(finished.B.length, BEATS);
  assert.equal(scoreStep(finished, 'rest'), finished);
  assert.deepEqual(scoreTotals(finished), { both: 2, different: 3, neither: 3 });
  assert.deepEqual(scoreStep(finished, 'reset'), fresh);
});

test('silence is valid and the score has no required agreement', () => {
  const empty = Array(BEATS).fill(0);
  const full = Array(BEATS).fill(1);
  assert.deepEqual(scoreTotals(play(empty, scoreStep(play(empty, newScore()), 'answer'))), { both: 0, different: 0, neither: BEATS });
  assert.deepEqual(scoreTotals(play(full, scoreStep(play(empty, newScore()), 'answer'))), { both: 0, different: BEATS, neither: 0 });
});

test('XI offers the interior score through the city and Myth-layer expansions', () => {
  const page = layers => expansionsPage({ nodes: [], layers: new Set(layers) }, {});
  assert.match(page(['myth']), /href="\.\/xi\/measure\/\?from=palace"/);
  assert.doesNotMatch(page([]), /xi\/measure/);
  const html = readFileSync(new URL('../xi/index.html', import.meta.url), 'utf8');
  assert.match(html, /href="\.\/measure\/"[^>]*>A Measure Between Us/);
});
