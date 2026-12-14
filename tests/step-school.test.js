import test from 'node:test';
import assert from 'node:assert/strict';
import { freshSchool, startSchool, recordSchoolStep } from '../xi/3d/step-school-state.js';
const step = (s, chain = 1, airborne = false, distance = 13) => recordSchoolStep(s, { distance, chain, airborne });
test('Step School credits completed movement, then airborne movement, then a fresh three-step chain', () => {
  let s = startSchool();
  s = step(s); assert.equal(s.lesson, 1);
  s = step(s, 2, false); assert.equal(s.lesson, 1);
  s = step(s, 3, true); assert.equal(s.lesson, 2); assert.equal(s.chainProgress, 0);
  s = step(s, 3); assert.equal(s.finished, false);
  s = step(s, 1); s = step(s, 2); s = step(s, 3);
  assert.equal(s.finished, true); assert.equal(s.chainProgress, 3);
  assert.equal(step(s), s, 'completion is finite');
});
test('blocked, malformed, inactive and non-flash events cannot award lessons', () => {
  const idle = freshSchool(); assert.equal(step(idle), idle);
  let s = startSchool();
  for (const distance of [NaN, Infinity, -1]) assert.equal(recordSchoolStep(s, { distance, chain: 1 }), s);
  for (const kind of ['red', 'knock']) assert.equal(recordSchoolStep(s, { distance: 30, chain: 1, kind }), s);
  s = step(s, 1, false, 4.99); assert.equal(s.lesson, 0); assert.match(s.feedback, /wall/);
  s = step(s, 1, false, 5); assert.equal(s.lesson, 1);
  s = recordSchoolStep(s, { distance: 13, airborne: 'true' }); assert.equal(s.lesson, 1);
});
test('a collision or missing middle step breaks the verified chain, and restart is independent', () => {
  const initial = startSchool(); let s = step(step(initial), 1, true);
  s = step(s, 1); s = step(s, 3); assert.equal(s.finished, false); assert.equal(s.chainProgress, 0);
  s = step(s, 1); s = step(s, 2, false, 1); s = step(s, 3); assert.equal(s.finished, false);
  s = step(s, 1); s = step(s, 2); s = step(s, 3); assert.equal(s.finished, true);
  assert.deepEqual(startSchool(), initial); assert.equal(initial.lesson, 0); assert.equal(initial.attempts, 0);
});

test('Light School needs a completed blue pull followed by an in-window, collision-resolved fusion',async()=>{
 const {recordSchoolLight}=await import('../xi/3d/step-school-state.js');
 let s=startSchool('light');assert.equal(recordSchoolStep(s,{distance:13}),s,'flash steps cannot skip light lessons');
 assert.equal(recordSchoolLight(s,{kind:'fusion',distance:30,sinceBlue:.2}),s);
 s=recordSchoolLight(s,{kind:'blue',distance:5.4});assert.equal(s.lesson,1);assert(s.blueArmed);
 for(const sinceBlue of [-1,.801,NaN])assert.equal(recordSchoolLight(s,{kind:'fusion',distance:30,sinceBlue}),s);
 const blocked=recordSchoolLight(s,{kind:'fusion',distance:2,sinceBlue:.2});assert(!blocked.finished&&!blocked.blueArmed);
 const plain=recordSchoolLight(s,{kind:'red',distance:30});assert(!plain.finished&&!plain.blueArmed);assert.match(plain.feedback,/plain Red/);
 const won=recordSchoolLight(s,{kind:'fusion',distance:30,sinceBlue:.8});assert(won.finished);assert.equal(recordSchoolLight(won,{kind:'blue',distance:6}),won);
 assert.equal(recordSchoolLight(startSchool(),{kind:'blue',distance:6}).lesson,0,'courses stay independent');
});
