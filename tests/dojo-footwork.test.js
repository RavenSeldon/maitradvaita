import test from 'node:test';
import assert from 'node:assert/strict';
import {stickVector,sparringCue} from '../src/app/dojo-footwork.js';
import {createBout,beginBout,stepBout} from '../src/core/dojo.js';

test('thumbstick has a quiet center, analog speed and bounded diagonal movement',()=>{
 assert.deepEqual(stickVector(2,2),{x:0,y:0});
 const slow=stickVector(12,0),fast=stickVector(32,0),diagonal=stickVector(90,90);
 assert(slow.x>0&&slow.x<0.4);assert.equal(fast.x,1);
 assert(Math.abs(Math.hypot(diagonal.x,diagonal.y)-1)<1e-10);
 assert.deepEqual(stickVector(Infinity,0),{x:0,y:0});
 const a=createBout(),b=createBout();beginBout(a);beginBout(b);
 for(let i=0;i<10;i++){stepBout(a,1/60,slow);stepBout(b,1/60,fast);}
 assert(a.player.x>330&&a.player.x<b.player.x);
});

test('sparring cues distinguish committed attacks, late timing and a reachable counter',()=>{
 const s=createBout();beginBout(s);
 s.enemy.phase='windup';s.enemy.timer=.5;
 for(const [pattern,detail] of [['mark','circle'],['cut','lane'],['sweep','wide circle']]){
  s.enemy.pattern=pattern;assert(sparringCue(s).detail.includes(detail));
 }
 assert.equal(sparringCue(s).tone,'windup');s.enemy.timer=.22;
 assert.equal(sparringCue(s).title,'IMPACT NEAR');
 s.player.token=true;assert.equal(sparringCue(s).title,'IMPACT NEAR','a saved counter cannot hide a committed attack');
 s.enemy.phase='recover';assert.equal(sparringCue(s).detail,'Step closer to land your counter');
 s.enemy.x=s.player.x+90;s.enemy.y=s.player.y;
 assert.equal(sparringCue(s).detail,'In range · strike to answer');
 s.player.exposed=.4;assert.equal(sparringCue(s).title,'FIND YOUR FEET');
 s.player.exposed=0;s.player.breath=5;assert.equal(sparringCue(s).title,'CATCH YOUR BREATH');
 s.player.breath=100;s.player.token=false;s.vow='echo';assert.equal(sparringCue(s).title,'ANSWER, DON’T CHASE');
 s.transition=.5;assert.equal(sparringCue(s).title,'ROUND CLEAR');
});
