import test from 'node:test';
import assert from 'node:assert/strict';
import {createBout,beginBout,pauseBout,stepBout} from '../src/core/dojo.js';
import {createDojoInput} from '../src/core/dojo-input.js';
import {createDojoPresentation} from '../src/app/dojo-presentation.js';
const playing=(vow='feather')=>{const s=createBout(vow);beginBout(s);return s;};

test('one late strike waits for recovery, pays once and never skips the cooldown',()=>{
 const s=playing(),input=createDojoInput();s.player.cooldown=.08;s.player.breath=80;
 assert.equal(input.request(s,'strike'),'queued');assert.equal(s.player.breath,80);assert.equal(input.queuedAction,'strike');
 for(let i=0;i<4;i++){stepBout(s,1/60);assert.equal(input.flush(s),false);}
 assert.equal(s.player.slash,0);stepBout(s,1/60);assert.equal(input.flush(s),true);
 assert(Math.abs(s.player.breath-(80+17/60*5-15))<1e-9);assert.equal(s.player.cooldown,.42);
 const once=structuredClone(s);assert.equal(input.flush(s),false);assert.deepEqual(s,once);assert.equal(input.queuedAction,null);
});
test('latest deliberate action replaces the queued move and retains its dodge direction',()=>{
 const s=playing(),input=createDojoInput();s.player.cooldown=.05;
 input.request(s,'strike');const direction={x:-1,y:0};assert.equal(input.request(s,'dodge',direction),'queued');direction.x=1;
 for(let i=0;i<4;i++){stepBout(s,1/60);input.flush(s);}
 assert(s.player.dodge>0);assert.equal(s.player.dx,-1);assert.equal(s.player.slash,0);assert.equal(input.queuedAction,null);
});
test('buffer never bypasses vows, resource costs, exposure or explicit one-beat practice',()=>{
 for(const setup of [s=>s.player.cooldown=.2,s=>s.player.breath=0,s=>s.player.exposed=.03,s=>s.stepped=true]){
  const s=playing(),input=createDojoInput();s.player.cooldown=.05;setup(s);assert.equal(input.request(s,'strike'),'ignored');assert.equal(input.queuedAction,null);
 }
 const anchor=playing('anchor'),echo=playing('echo');anchor.player.cooldown=echo.player.cooldown=.05;
 const input=createDojoInput();assert.equal(input.request(anchor,'dodge'),'ignored');assert.equal(input.request(echo,'strike'),'ignored');
 echo.player.token=true;assert.equal(input.request(echo,'strike'),'queued');echo.player.token=false;echo.player.cooldown=0;
 assert.equal(input.flush(echo),false);assert.equal(echo.player.breath,100);
});
test('guard, pause, round transition, expiry and explicit cancellation discard pending attacks',()=>{
 for(const stop of ['guard','pause','round','transition','expiry','clear']){
  const s=playing(),input=createDojoInput();s.player.cooldown=.05;input.request(s,'strike');
  if(stop==='guard')input.request(s,'guard');if(stop==='pause')pauseBout(s);if(stop==='round')s.round++;
  if(stop==='transition')s.transition=.4;if(stop==='expiry')s.time+=.2;if(stop==='clear')input.clear();
  s.player.cooldown=0;assert.equal(input.flush(s),false,stop);assert.equal(input.queuedAction,null);assert.equal(s.player.slash,0);assert.equal(s.player.breath,100);
 }
});
test('frame interpolation preserves authoritative combat and crosses angle wrapping by the short path',()=>{
 const s=playing(),view=createDojoPresentation();s.player.face=Math.PI-.02;view.capture(s);
 stepBout(s,1/60,{x:1});s.player.face=-Math.PI+.02;const current=structuredClone(s);
 const frame=view.sample(s,.5);assert.equal(frame.time,s.time/2);
 assert.equal(frame.player.x,(330+s.player.x)/2);assert(Math.abs(frame.player.face-Math.PI)<1e-8);
 frame.player.x=-999;frame.enemy.timer=99;assert.deepEqual(s,current);
});
test('display samples advance smoothly at 60, 90, 120 and 144 Hz without changing simulation travel',()=>{
 for(const hz of [60,90,120,144]){
  const s=playing(),view=createDojoPresentation();let accumulator=0,last=-1,stationary=0;
  for(let frame=0;frame<hz;frame++){
   accumulator+=1/hz;
   while(accumulator+1e-10>=1/60){view.capture(s);stepBout(s,1/60,{x:1});accumulator-=1/60;}
   const display=view.sample(s,Math.max(0,accumulator)*60);
   assert(display.time>=last);if(frame>3&&display.time===last)stationary++;
   assert(display.player.x<=s.player.x);last=display.time;
  }
  assert.equal(stationary,0,`${hz}Hz must not repeat a 60Hz transform between combat ticks`);
  assert(Math.abs(s.player.x-560)<1e-8,'same one-second authoritative distance');
 }
});
test('immediate input contact never rewinds on the following interpolated frame',()=>{
 const s=playing(),view=createDojoPresentation();view.capture(s);stepBout(s,1/60,{x:1});
 const exact=view.sample(s);assert.equal(exact,s);assert.equal(view.sample(s,.2).time,s.time);
 view.capture(s);stepBout(s,1/60,{x:1});assert(view.sample(s,.5).time>exact.time-1/60);
});
test('pause, stepping, new rounds and clock reset snap to the true state with no ghost interpolation',()=>{
 const s=playing(),view=createDojoPresentation();view.capture(s);stepBout(s,1/60,{x:1});
 pauseBout(s);assert.equal(view.sample(s,.2),s);pauseBout(s);s.stepped=true;assert.equal(view.sample(s,.2),s);
 s.stepped=false;s.round++;assert.equal(view.sample(s,.2),s);
 const fresh=createBout();view.reset();assert.equal(view.sample(fresh,.2),fresh);
});
test('interpolated countdowns do not smear new attacks or cross enemy phase boundaries',()=>{
 const s=playing(),view=createDojoPresentation();s.player.cooldown=.08;s.enemy.phase='windup';s.enemy.timer=.2;view.capture(s);
 stepBout(s,1/60);const frame=view.sample(s,.5);assert(Math.abs(frame.player.cooldown-(.08-1/120))<1e-10);
 assert(Math.abs(frame.enemy.timer-(.2-1/120))<1e-10);
 s.player.slash=.18;s.enemy.phase='recover';s.enemy.timer=.9;const hit=view.sample(s,.6);
 assert.equal(hit.player.slash,.18);assert.equal(hit.enemy.timer,.9);
});


test('Stillness keeps the room quiet without pinning combat footwork; OS reduced motion stays supported',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const {Scene}=await import('../xi/vendor/three.min.js');
 const quiet=createDojoFighter(new Scene()),reduced=createDojoFighter(new Scene());let lift=0;
 for(let i=0;i<=90;i++){
  const time=i/60;for(const [rig,reduce] of [[quiet,false],[reduced,true]]){
   rig.root.position.x=time*1.4;rig.update({time,speed:1.4,quiet:true,reduced:reduce});
  }
  for(const foot of quiet.root.children.filter(o=>o.name==='contact-sole'))lift=Math.max(lift,foot.position.y);
 }
 assert(lift>.10,'a quiet room still lets a moving fighter lift a foot');
 for(const foot of reduced.root.children.filter(o=>o.name==='contact-sole'))assert(foot.position.y<.10,'reduced-motion stance keeps its simplified foot placement');
 const idle=createDojoFighter(new Scene());idle.update({time:0,quiet:true});
 const body=idle.root.getObjectByName('body').position.toArray();
 idle.update({time:.5,quiet:true});assert.deepEqual(idle.root.getObjectByName('body').position.toArray(),body,'Stillness removes idle breathing and shifting');
});

test('deliberately held guard buffers the last 100ms of a dodge without waiting for strike recovery',()=>{
 const s=playing(),input=createDojoInput();s.player.dodge=.08;s.player.cooldown=.24;
 assert.equal(input.request(s,'guard',{},true),'queued');assert.equal(s.player.guard,false);
 for(let i=0;i<4;i++){stepBout(s,1/60);assert.equal(input.flush(s),false);}
 stepBout(s,1/60);assert.equal(input.flush(s),true);assert(s.player.cooldown>0);assert.equal(s.player.guard,true);assert.equal(s.player.guardAt,s.time);
 assert.equal(input.queuedAction,null);assert.equal(input.flush(s),false,'no repeating or automatic guard');
});
test('guard buffer is a held live intent, cancelled by release, interruption, and pause',()=>{
 for(const setup of [s=>s.player.dodge=.2,s=>s.stepped=true,s=>s.player.exposed=.05]){
  const s=playing(),input=createDojoInput();s.player.dodge=.08;setup(s);assert.equal(input.request(s,'guard',{},true),'ignored');assert.equal(input.queuedAction,null);
 }
 const s=playing(),input=createDojoInput();s.player.dodge=.08;s.player.cooldown=.24;
 assert.equal(input.request(s,'guard'),'ignored','accessible click remains a deliberate toggle only');
 assert.equal(input.request(s,'guard',{},true),'queued');input.cancelGuard();assert.equal(input.queuedAction,null);
 s.player.dodge=0;assert.equal(input.flush(s),false);assert.equal(s.player.guard,false);
 s.player.dodge=.08;input.request(s,'guard',{},true);pauseBout(s);assert.equal(input.flush(s),false);assert.equal(input.queuedAction,null);
});
