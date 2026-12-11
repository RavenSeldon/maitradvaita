import test from 'node:test';
import assert from 'node:assert/strict';
import { KATA_MOVES, KATA_GRACE, freshKata, beginKata, advanceKata, currentKata, kataHits } from '../xi/3d/light-kata-state.js';
const finish = s => advanceKata(s, currentKata(s).duration).state;

test('light kata charges each start and cycles three completed attacks inside the grace period', () => {
  let state = freshKata(), charge = 100;
  const expected = [['palm', 92], ['elbow', 82], ['crescent', 68], ['palm', 60]];
  for (const [id, balance] of expected) {
    const started = beginKata(state, charge); assert.equal(started.move.id, id); assert.equal(started.charge, balance);
    charge = started.charge; state = finish(started.state); assert.equal(state.active, false); assert.equal(state.window, KATA_GRACE);
    assert.equal(currentKata(state), null);
  }
});

test('active attacks and insufficient aura reject without mutating state or shortening recovery', () => {
  const idle = freshKata(); assert.equal(beginKata(idle, 7), null); assert.deepEqual(idle, freshKata());
  const started = beginKata(idle, 8); assert.equal(started.charge, 0); assert.equal(idle.active, false);
  const recovery = advanceKata(started.state, .22).state, copy = { ...recovery };
  assert.equal(recovery.active, true); assert.equal(beginKata(recovery, 100), null); assert.deepEqual(recovery, copy);
  const done = finish(started.state); assert.equal(beginKata(done, 9), null); assert.equal(beginKata(done, 10).move.id, 'elbow');
  for (const charge of [NaN, Infinity, -1]) assert.equal(beginKata(idle, charge), null);
});

test('windup crossing emits one contact, then active and recovery phases remain finite', () => {
  let state = beginKata(freshKata(), 100).state;
  let frame = advanceKata(state, .13); assert.equal(frame.strike, false); state = frame.state;
  frame = advanceKata(state, .01); assert.equal(frame.strike, true); assert.equal(frame.state.contact, true); state = frame.state;
  frame = advanceKata(state, .07); assert.equal(frame.strike, false); assert.equal(frame.completed, false); state = frame.state;
  frame = advanceKata(state, .22); assert.equal(frame.strike, false); assert.equal(frame.completed, true); assert.equal(frame.state.active, false);
  assert.equal(advanceKata(frame.state, .1).strike, false);
});

test('a large frame emits contact only once and consumes grace by the elapsed overshoot', () => {
  const started = beginKata(freshKata(), 100), frame = advanceKata(started.state, started.move.duration + .2);
  assert.equal(frame.strike, true); assert.equal(frame.completed, true); assert.equal(frame.move.id, 'palm');
  assert.ok(Math.abs(frame.state.window - .35) < 1e-10); assert.equal(frame.state.elapsed, started.move.duration);
  const later = advanceKata(frame.state, 10); assert.equal(later.strike, false); assert.equal(later.state.window, 0); assert.equal(later.completed, false);
});

test('expired combo grace restarts Palm; negative and nonfinite time do not advance a move', () => {
  const started = beginKata(freshKata(), 100);
  for (const dt of [-1, NaN, Infinity, 0]) { const frame = advanceKata(started.state, dt); assert.equal(frame.state, started.state); assert.equal(frame.strike, false); }
  const recovered = finish(started.state), almost = advanceKata(recovered, .54).state;
  assert.equal(beginKata(almost, 100).move.id, 'elbow');
  const expired = advanceKata(recovered, .55).state; assert.equal(beginKata(expired, 100).move.id, 'palm');
});

test('misses keep their paid aura cost and contact checks respect facing, range and height', () => {
  const started = beginKata(freshKata(), 25), origin = { x: 0, y: 0, z: 0, yaw: 0 }, move = started.move;
  assert.equal(kataHits(move, origin, { x: 0, y: 0, z: -2, radius: .2 }), false);
  advanceKata(started.state, move.duration); assert.equal(started.charge, 17, 'a miss never refunds its start cost');
  assert.equal(kataHits(move, origin, { x: 0, y: 0, z: 3.5, radius: .5 }), true);
  assert.equal(kataHits(move, origin, { x: 0, y: 0, z: 3.51, radius: .5 }), false);
  assert.equal(kataHits(move, origin, { x: 0, y: 1.8, z: 2, radius: .5 }), true);
  assert.equal(kataHits(move, origin, { x: 0, y: 1.81, z: 2, radius: .5 }), false);
  assert.equal(kataHits(move, { ...origin, yaw: Math.PI / 2 }, { x: 2, y: 0, z: 0 }), true);
  assert.equal(kataHits(move, origin, { x: 2, y: 0, z: 0 }), false);
});

test('each move uses its own cone, with boundary contacts included and malformed coordinates rejected', () => {
  const origin = { x: 1, y: 2, z: 3, yaw: -.4 };
  for (const move of KATA_MOVES) {
    const angle = origin.yaw + move.halfAngle;
    assert.equal(kataHits(move, origin, { x: origin.x + Math.sin(angle) * move.range, y: 2, z: origin.z + Math.cos(angle) * move.range }), true);
    assert.equal(kataHits(move, origin, { x: origin.x + Math.sin(angle + .001) * 2, y: 2, z: origin.z + Math.cos(angle + .001) * 2 }), false);
    assert.equal(kataHits(move, origin, { ...origin }), true);
    assert.equal(kataHits(move, origin, { x: NaN, y: 2, z: 3 }), false);
  }
});
