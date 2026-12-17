import test from 'node:test';
import assert from 'node:assert/strict';
import {ACCENT_LIFETIME,ACCENT_TRIANGLES,contactAccents} from '../src/app/dojo-impact.js';
import {createBout,beginBout,act} from '../src/core/dojo.js';
import {recordExchange} from '../src/core/dojo-review.js';

function bout(){const s=createBout();beginBout(s);return s;}
test('contact artwork has a bounded open center and finite geometry',()=>{
 assert.equal(ACCENT_TRIANGLES.length,12);
 for(const tri of ACCENT_TRIANGLES)for(const [x,y]of tri){assert(Number.isFinite(x)&&Number.isFinite(y));assert(Math.hypot(x,y)>=.46&&Math.hypot(x,y)<=1.25);}
});
test('actual strikes light the receiver; misses do not fabricate contact',()=>{
 const s=bout();s.enemy.x=s.player.x+150;s.enemy.y=s.player.y;
 assert(act(s,'strike'));assert.deepEqual(contactAccents(s),[]);
 s.player.cooldown=0;s.enemy.x=s.player.x+100;assert(act(s,'strike'));
 const snapshot=structuredClone(s),[mark]=contactAccents(s);
 assert.equal(mark.target,'enemy');assert.equal(mark.kind,'strike-hit');assert.equal(mark.x,s.enemy.x);assert.equal(mark.y,s.enemy.y);
 assert.deepEqual(s,snapshot);
 s.time+=ACCENT_LIFETIME;assert.deepEqual(contactAccents(s),[]);
});
test('only the latest confirmed contact per receiver is shown, with distinct guard and counter colors',()=>{
 const s=bout();recordExchange(s,'early');recordExchange(s,'perfect');recordExchange(s,'counter-hit');recordExchange(s,'dodged');
 const marks=contactAccents(s);assert.equal(marks.length,2);assert.equal(marks.find(m=>m.target==='player').kind,'perfect');assert.equal(marks.find(m=>m.target==='enemy').kind,'counter-hit');assert.notEqual(marks[0].color,marks[1].color);
 const start=contactAccents(s,true);s.time+=.1;const later=contactAccents(s,true);assert.deepEqual(start,later,'quiet mode does not animate or pulse contact facets');
 assert.notEqual(contactAccents(s)[0].scale,marks[0].scale);assert(contactAccents(s)[0].opacity<marks[0].opacity);
 s.round++;assert.deepEqual(contactAccents(s),[]);s.phase='paused';recordExchange(s,'caught');assert.deepEqual(contactAccents(s),[]);
});
