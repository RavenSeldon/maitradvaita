import test from 'node:test';
import assert from 'node:assert/strict';
import { traceDash, slideMove } from '../xi/motion.js';
test('even the longest enhanced street dash stops before a thin wall', () => {
  const p = traceDash(0, 0, 1092, 0, x => x >= 100 && x <= 140);
  assert.ok(p.x < 100 && p.x >= 96); assert.equal(p.y, 0);
});
test('an open dash covers exactly its requested range with bounded sample intervals', () => {
  let last = { x: 0, y: 0 }, count = 0;
  const end = traceDash(0, 0, 168, 126, () => false, 4, (x, y) => { assert.ok(Math.hypot(x - last.x, y - last.y) <= 4.00001); last = { x, y }; count++; });
  assert.ok(Math.abs(Math.hypot(end.x, end.y) - 210) < 1e-8); assert.ok(count > 50);
});
test('a fast rooftop burst cannot skip a narrow building and can slide along its edge', () => {
  const p = slideMove(0, 0, 30, 10, x => x >= 3 && x <= 7);
  assert.ok(p.x < 3 && p.x >= 2.7); assert.ok(Math.abs(p.y - 10) < 1e-8);
});
test('zero movement does not drift', () => {
  assert.deepEqual(traceDash(5, 9, 0, 0, () => false), { x: 5, y: 9 });
  assert.deepEqual(slideMove(5, 9, 0, 0, () => false), { x: 5, y: 9 });
});
