import test from 'node:test';
import assert from 'node:assert/strict';
import {VOWS,DOJO_ID,attackZone,attackHits,dojoFor,createBout,beginBout,pauseBout,setBoutPace,act,stepBout} from '../src/core/dojo.js';
import {dojoPage} from '../src/app/dojo.js';
import {expansionsPage} from '../src/app/expansions.js';
import {loadData} from '../src/core/load.js';
import {buildGraph,view} from '../src/core/graph.js';
const tick=(s,t,input={})=>{for(let i=0;i<Math.round(t*60);i++)stepBout(s,1/60,input);};
const playing=(v='feather')=>{const s=createBout(v);beginBout(s);return s;};
function windup(s,seconds=0.1){s.enemy.x=s.player.x+65;s.enemy.y=s.player.y;s.enemy.phase='windup';s.enemy.timer=seconds;s.enemy.aimX=s.player.x;s.enemy.aimY=s.player.y;}

test('Dojo is wholly Myth and follows all 16 filtered layer combinations',()=>{
 const graph=buildGraph(loadData()),layers=['record','relation','interpretation','myth'];
 for(let mask=0;mask<16;mask++){
  const v=view(graph,{layers:new Set(layers.filter((_,i)=>mask&(1<<i)))});
  assert.equal(!!dojoFor(v,DOJO_ID),v.layers.has('myth'));
  assert.equal(!!dojoPage(v,DOJO_ID),v.layers.has('myth'));
 }
 assert.equal(dojoPage({layers:new Set(['myth']),nodes:[]},DOJO_ID),'');
 assert.equal(dojoPage({layers:new Set(['myth']),nodes:[{id:DOJO_ID,kind:'work'}]},DOJO_ID),'');
 const n=graph.byId.get(DOJO_ID);assert.equal(n.verification,'unchecked');assert.equal(n.acceptedBy.who,'ben-amuwo');
});
test('ready, paused, and finished bouts never advance; large deltas are bounded',()=>{
 const s=createBout();const before=structuredClone(s);tick(s,2);assert.deepEqual(s,before);
 beginBout(s);stepBout(s,1000);assert.equal(s.time,0.05);pauseBout(s);const frozen=structuredClone(s);tick(s,2);assert.deepEqual(s,frozen);
 pauseBout(s);assert.equal(s.phase,'playing');stepBout(s,NaN);assert.equal(s.time,.05);
 s.phase='won';assert.equal(act(s,'strike'),false);tick(s,1);assert.equal(s.time,.05);
});
test('each vow enforces its advertised health, damage, and dodge cost',()=>{
 for(const v of VOWS){const s=playing(v.id);assert.equal(s.player.hp,v.hp);const breath=s.player.breath;
  assert.equal(act(s,'dodge'),v.dodge!==null);assert.equal(s.player.breath,v.dodge===null?breath:breath-v.dodge);
  s.player.dodge=0;s.player.cooldown=0;s.enemy.x=s.player.x+60;s.enemy.y=s.player.y;s.enemy.hp=10;
  s.player.token=v.id==='echo';act(s,'strike');assert.equal(s.enemy.hp,10-v.damage);
 }
});
test('echo cannot attack before earning a counter, and consumes its earned counter',()=>{
 const s=playing('echo');assert.equal(act(s,'strike'),false);assert.equal(s.player.breath,100);
 windup(s);act(s,'guard');tick(s,.12);assert.equal(s.parries,1);assert.equal(s.player.token,true);assert.equal(s.player.hp,5);
 act(s,'strike');assert.equal(s.player.token,false);assert.equal(s.hits,1);tick(s,.5);assert.equal(act(s,'strike'),false);
});
test('early guard pays breath, late guard counters, and guard spam cannot refresh the window',()=>{
 const s=playing();windup(s,.5);act(s,'guard');tick(s,.3);act(s,'guard-off');act(s,'guard');assert.equal(s.player.guardAt,0);
 tick(s,.22);assert.equal(s.parries,0);assert.equal(s.player.hp,3);assert.ok(s.player.breath<83);
 s.player.guard=false;s.player.guardCooldown=0;windup(s,.1);act(s,'guard');tick(s,.12);assert.equal(s.parries,1);
});
test('walking out and invulnerable dodging avoid a locked telegraph; an unguarded hit costs resolve',()=>{
 let s=playing();windup(s);tick(s,.12);assert.equal(s.player.hp,2);
 s=playing();windup(s,.5);tick(s,.51,{x:-1});assert.equal(s.player.hp,3);
 s=playing();windup(s,.1);act(s,'dodge',{x:-1});tick(s,.12);assert.equal(s.player.hp,3);
});
test('laughing restores breath but exposes the player and has a six-second cooldown',()=>{
 const s=playing();s.player.breath=20;windup(s,.3);act(s,'laugh');assert.equal(s.player.breath,55);assert.equal(s.laughs,1);
 assert.equal(act(s,'laugh'),false);assert.equal(act(s,'guard'),false);assert.equal(act(s,'dodge'),false);assert.equal(act(s,'strike'),false);
 const x=s.player.x;tick(s,.35,{x:1});assert.equal(s.player.x,x);assert.equal(s.player.hp,2);assert.ok(s.player.laughCooldown>5);
});
test('three rounds resolve to a win; exhausted resolve loses without persistence',()=>{
 const s=playing('anchor');
 for(let round=1;round<=3;round++){
  assert.equal(s.round,round);
  s.enemy.x=s.player.x+60;s.enemy.y=s.player.y;s.enemy.hp=1;
  s.player.cooldown=0;act(s,'strike');assert.equal(s.enemy.hp,0);
  if(round<3){tick(s,1.2);assert.equal(s.round,round+1);assert.equal(s.player.token,false);}
 }
 assert.equal(s.phase,'won');const frozen=structuredClone(s);tick(s,2);assert.deepEqual(s,frozen);
 const lost=playing();lost.player.hp=1;windup(lost);tick(lost,.12);assert.equal(lost.phase,'lost');
 const fresh=createBout('echo');assert.equal(fresh.round,1);assert.equal(fresh.hits,0);assert.equal(fresh.phase,'ready');
});
test('misses cost breath; ordinary strikes cannot cancel a committed enemy attack',()=>{
 const s=playing();act(s,'strike');assert.equal(s.hits,0);assert.equal(s.player.breath,85);
 s.player.cooldown=0;windup(s,.1);act(s,'strike');assert.equal(s.enemy.phase,'windup');tick(s,.12);assert.equal(s.player.hp,2);
});
test('movement remains on the rooftop and diagonal speed is normalized',()=>{
 const a=playing(),b=playing();tick(a,.1,{x:1});tick(b,.1,{x:1,y:1});
 assert.ok(Math.abs(Math.hypot(b.player.x-330,b.player.y-430)-(a.player.x-330))<.001);
 tick(a,20,{x:-1,y:1});assert.ok(a.player.x>=125&&a.player.y<=585);
});

test('the reciprocal city door respects Myth visibility in the palace',()=>{
 const graph=buildGraph(loadData()), options={href:id=>`#/node/${id}`,title:n=>n.title};
 assert.match(expansionsPage(view(graph),options),/href=".\/xi\/"/);
 assert.doesNotMatch(expansionsPage(view(graph,{layers:new Set(['record','relation','interpretation'])}),options),/href=".\/xi\/"/);
 assert.match(dojoPage(view(graph),DOJO_ID),/href=".\/xi\/"/);
});

test('each rival telegraphs the exact geometry used to resolve its strike',()=>{
 const e={x:500,y:400,aimX:600,aimY:400};
 assert.deepEqual(attackZone({...e,pattern:'mark'}),{kind:'circle',x:600,y:400,radius:70});
 assert.equal(attackHits({...e,pattern:'mark'},{x:600,y:400}),true);
 assert.equal(attackHits({...e,pattern:'mark'},{x:500,y:400}),false);
 assert.equal(attackHits({...e,pattern:'cut'},{x:650,y:400}),true);
 assert.equal(attackHits({...e,pattern:'cut'},{x:600,y:434}),false);
 assert.equal(attackHits({...e,pattern:'cut'},{x:490,y:400}),false);
 assert.equal(attackHits({...e,pattern:'cut'},{x:680,y:400}),false);
 assert.equal(attackHits({...e,pattern:'sweep'},{x:400,y:400}),true);
 assert.equal(attackHits({...e,pattern:'sweep'},{x:630,y:400}),false);
 const rotated={...e,pattern:'cut',aimX:500,aimY:500};
 assert.equal(attackHits(rotated,{x:500,y:550}),true);
 assert.equal(attackHits(rotated,{x:540,y:500}),false);
});
test('every attack pattern can be perfectly guarded; stepping out avoids damage',()=>{
 for(const pattern of ['mark','cut','sweep']){
  const s=playing();windup(s,.1);s.enemy.pattern=pattern;act(s,'guard');tick(s,.12);assert.equal(s.parries,1,pattern);assert.equal(s.player.hp,3);
  const avoid=playing();windup(avoid,.1);avoid.enemy.pattern=pattern;avoid.player.y+=140;tick(avoid,.12);assert.equal(avoid.player.hp,3,pattern);
 }
});

test('Release earns capped charge only through perfect guards and resets with the bout',()=>{
 const s=playing();assert.equal(s.player.charge,0);assert.equal(act(s,'release'),false);
 for(let i=0;i<4;i++){s.player.guard=false;s.player.guardCooldown=0;windup(s,.1);act(s,'guard');tick(s,.12);}
 assert.equal(s.player.charge,3);assert.equal(createBout().player.charge,0);
});
test('Release spends charge and breath, breaks a nearby wind-up and exposes the player',()=>{
 const s=playing();s.player.charge=3;windup(s,.4);s.enemy.hp=5;
 assert.equal(act(s,'release'),true);assert.equal(s.player.charge,0);assert.equal(s.player.breath,70);assert.equal(s.enemy.hp,2);assert.equal(s.enemy.phase,'recover');assert.equal(s.releases,1);assert.equal(s.player.exposed,.65);assert.equal(act(s,'guard'),false);assert.equal(act(s,'release'),false);
 const x=s.player.x;tick(s,.3,{x:1});assert.equal(s.player.x,x);
});
test('a missed Release still costs; insufficient breath never spends charge',()=>{
 const s=playing();s.player.charge=3;s.player.breath=29;assert.equal(act(s,'release'),false);assert.equal(s.player.charge,3);assert.equal(s.player.breath,29);
 s.player.breath=50;assert.equal(act(s,'release'),true);assert.equal(s.enemy.hp,3);assert.equal(s.player.breath,20);assert.equal(s.player.charge,0);assert.match(s.message,/open air/);
});
test('Release can close a round or the bout without carrying state into a replay',()=>{
 for(const round of [1,3]){const s=playing();s.round=round;s.player.charge=3;windup(s);assert.equal(act(s,'release'),true);assert.equal(s.enemy.hp,0);assert.equal(s.phase,round===3?'won':'playing');if(round===1){tick(s,1.2);assert.equal(s.round,2);assert.equal(s.player.charge,0);}}
});


test('paused pace changes preserve a committed attack, earned resources and round progress',()=>{
 const s=playing('echo');s.round=2;s.parries=2;s.hits=1;s.player.breath=43;s.player.hp=3;
 s.player.charge=2;s.player.token=true;s.player.cooldown=.18;s.transition=.2;
 windup(s,.17);pauseBout(s);
 const before=structuredClone(s);
 assert.equal(setBoutPace(s,'step'),true);
 assert.deepEqual(s,{...before,stepped:true});
 tick(s,1);assert.deepEqual(s,{...before,stepped:true});
 assert.equal(setBoutPace(s,'live'),true);assert.deepEqual(s,before);
});
test('pace cannot be changed mid-action, after a result or with an unknown mode',()=>{
 for(const phase of ['ready','playing','won','lost']){
  const s=createBout();s.phase=phase;const before=structuredClone(s);
  assert.equal(setBoutPace(s,'step'),false);assert.deepEqual(s,before);
 }
 const s=playing();pauseBout(s);const before=structuredClone(s);
 for(const pace of ['slow','',null,true]){assert.equal(setBoutPace(s,pace),false);assert.deepEqual(s,before);}
});
