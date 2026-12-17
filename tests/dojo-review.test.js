import test from 'node:test';
import assert from 'node:assert/strict';
import { createBout, beginBout, pauseBout, act, stepBout } from '../src/core/dojo.js';
import { REVIEW_LIMIT, summarizeReview, reviewInsight } from '../src/core/dojo-review.js';
function wind(s, seconds=.1) {
  Object.assign(s.enemy, { x:s.player.x+65,y:s.player.y,phase:'windup',timer:seconds,aimX:s.player.x,aimY:s.player.y });
}
function tick(s, count) { for(let i=0;i<count;i++)stepBout(s,1/60); }
function bout(){const s=createBout('anchor');beginBout(s);return s;}
test('review observes actual timing, damage and range outcomes without changing combat',()=>{
  const s=bout(); wind(s); s.enemy.hp=5; act(s,'guard');tick(s,7);
  assert.equal(s.parries,1);assert.equal(s.review.events[0].kind,'perfect');
  assert.ok(s.review.events[0].guardAge<=.23);
  act(s,'strike');assert.equal(s.hits,1);
  assert.equal(s.review.events.at(-1).kind,'counter-hit');
  s.player.cooldown=0;s.enemy.x=870;act(s,'strike');
  assert.equal(s.review.events.at(-1).kind,'strike-miss');
  assert.match(reviewInsight(s.review),/108 units/);
  assert.deepEqual(summarizeReview(s.review),{incoming:1,perfect:1,safe:1,lostResolve:0,landed:1,attempted:2});
});
test('early, unguarded, outside and protected outcomes remain distinct',()=>{
  const s=bout();wind(s,.5);act(s,'guard');tick(s,31);
  assert.equal(s.review.events.at(-1).kind,'early');assert.ok(s.review.events.at(-1).guardAge>.23);
  act(s,'guard-off');wind(s);tick(s,7);
  assert.equal(s.review.events.at(-1).kind,'caught');assert.equal(s.player.hp,4);
  wind(s);tick(s,7);assert.equal(s.review.events.at(-1).kind,'protected');
  wind(s);s.enemy.aimX=800;tick(s,7);assert.equal(s.review.events.at(-1).kind,'clear');
  assert.deepEqual(summarizeReview(s.review),{incoming:4,perfect:0,safe:3,lostResolve:1,landed:0,attempted:0});
});
test('review retains lifetime totals, bounds detail, freezes on pause and resets on new bout',()=>{
  const s=bout();for(let i=0;i<50;i++){wind(s);s.enemy.aimX=800;tick(s,7);}
  assert.equal(s.review.events.length,REVIEW_LIMIT);
  assert.equal(s.review.total,50);assert.equal(summarizeReview(s.review).safe,50);
  pauseBout(s);const frozen=structuredClone(s);tick(s,99);assert.deepEqual(s,frozen);
  assert.equal(createBout().review.total,0);
});

test('coaching follows the latest actual outcome and acknowledges correction',()=>{
  const s=bout();act(s,'strike');assert.match(reviewInsight(s.review),/108 units/);
  s.player.cooldown=0;wind(s);s.enemy.hp=5;act(s,'guard');tick(s,7);
  assert.match(reviewInsight(s.review),/Perfect guard/);
  act(s,'strike');assert.match(reviewInsight(s.review),/Counter landed/);
  assert.doesNotMatch(reviewInsight(s.review),/108 units|choose your counter/);
});
