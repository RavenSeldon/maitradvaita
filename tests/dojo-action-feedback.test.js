import test from 'node:test';
import assert from 'node:assert/strict';
import { createBout, beginBout, act, stepBout, pauseBout } from '../src/core/dojo.js';
import { createActionFeedback } from '../src/app/dojo-action-feedback.js';
const playing = (vow='feather') => {const s=createBout(vow);beginBout(s);return s;};

test('strike recovery fills from actual bout time and freezes while paused',()=>{
 const s=playing(),view=createActionFeedback();
 assert.equal(view(s).strike.state,'ready');assert(act(s,'strike'));
 let ui=view(s);assert.equal(ui.strike.state,'recovering');assert.equal(ui.strike.progress,0);
 stepBout(s,.05);ui=view(s);assert(ui.strike.progress>0&&ui.strike.progress<1);
 pauseBout(s);const paused=view(s);stepBout(s,.05);assert.deepEqual(view(s),paused);
 pauseBout(s);for(let i=0;i<10;i++)stepBout(s,.05);
 assert.equal(view(s).strike.state,'ready');assert.equal(view(s).strike.progress,1);
 assert(act(s,'strike'));assert.equal(view(s).strike.progress,0,'new move resets the rail');
});

test('feedback reflects vow restrictions, breath and earned counters without mutating combat',()=>{
 const view=createActionFeedback(),s=playing('echo');const before=JSON.stringify(s);
 assert.equal(view(s).strike.hint,'PARRY FIRST');assert.equal(JSON.stringify(s),before);
 s.player.token=true;assert.equal(view(s).strike.state,'ready');
 s.player.breath=14;assert.equal(view(s).strike.hint,'NEED 15');
 const anchor=playing('anchor');assert.equal(view(anchor).dodge.hint,'VOW LOCK');
});

test('guard remains available during strike recovery but waits for dodge landing',()=>{
 const s=playing(),view=createActionFeedback();act(s,'strike');
 assert.equal(view(s).guard.state,'ready');assert(act(s,'guard'));assert.equal(view(s).guard.state,'held');
 for(let i=0;i<10;i++)stepBout(s,.05);act(s,'guard-off');assert(act(s,'dodge'));
 assert.equal(view(s).guard.hint,'LAND FIRST');assert.equal(view(s).laugh.hint,'LAND FIRST');
});

test('laugh cooldown and exposure remain distinct; positive time never reads zero',()=>{
 const s=playing(),view=createActionFeedback();assert(act(s,'laugh'));
 assert.equal(view(s).laugh.hint,'WAIT 6s');assert.match(view(s).strike.hint,/EXPOSED/);
 for(let i=0;i<20;i++)stepBout(s,.05);
 assert.equal(view(s).strike.state,'ready');assert.equal(view(s).laugh.state,'recovering');
 s.player.cooldown=.001;assert.equal(view(s).strike.hint,'RECOVER 0.1s');
});

test('round transitions and resets do not advertise an actionable move',()=>{
 const s=playing(),view=createActionFeedback();s.transition=.8;
 assert(Object.values(view(s)).every(x=>x.state==='waiting'&&x.hint==='NEXT ROUND'));
 const fresh=createBout();assert(Object.values(view(fresh)).every(x=>x.state==='inactive'));
 beginBout(fresh);act(fresh,'dodge');assert.equal(view(fresh).dodge.progress,0);
});
