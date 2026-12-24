// Original, local-only sparring fiction. No game result alters the CANON.
import { createBoutReview, recordExchange } from './dojo-review.js';

export const DOJO_ID = 'motif-stillpoint-dojo';
export const VOWS = Object.freeze([
  { id: 'feather', name: 'Travel light', line: 'Leave the armour downstairs.', gain: 'Fast feet. Dodge costs 10 breath.', cost: 'Only 3 resolve. Strikes deal 1.', hp: 3, damage: 1, dodge: 10, speed: 230 },
  { id: 'anchor', name: 'Stand your ground', line: 'Let the city move around you.', gain: '5 resolve. Strikes deal 2.', cost: 'No dodge. Walk, guard and counter.', hp: 5, damage: 2, dodge: null, speed: 190 },
  { id: 'echo', name: 'Answer, don’t chase', line: 'The second word can be enough.', gain: '5 resolve. Counters deal 3.', cost: 'Strike only after a perfect guard.', hp: 5, damage: 3, dodge: 22, speed: 205 },
]);
export const RIVALS = ['Cinder', 'Velvet', 'The Evening'];
export const STYLES = ['MARK', 'CUT', 'SWEEP'];
export function attackZone(e) {
  if(e.pattern==='cut') { const a=Math.atan2(e.aimY-e.y,e.aimX-e.x);return {kind:'lane',x:e.x,y:e.y,angle:a,length:170,width:64}; }
  return {kind:'circle',x:e.pattern==='sweep'?e.x:e.aimX,y:e.pattern==='sweep'?e.y:e.aimY,radius:e.pattern==='sweep'?125:70};
}
export function attackHits(e,p) {
  const z=attackZone(e);if(z.kind==='circle')return Math.hypot(p.x-z.x,p.y-z.y)<z.radius;
  const dx=p.x-z.x,dy=p.y-z.y,along=dx*Math.cos(z.angle)+dy*Math.sin(z.angle),across=-dx*Math.sin(z.angle)+dy*Math.cos(z.angle);
  return along>=0&&along<z.length&&Math.abs(across)<z.width/2;
}
export const vowFor = id => VOWS.find(v => v.id === id) || VOWS[0];
export const dojoFor = (visible, id) => id === DOJO_ID && visible.layers.has('myth') && visible.nodes.some(n => n.id === id && n.kind === 'motif');
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
export const rival = round => ({ pattern:['mark','cut','sweep'][round-1], x: 715, y: 415, hp: round+2, maxHp: round+2, phase: 'approach', timer: 0.8, aimX: 0, aimY: 0, flash: 0 });
export function createBout(vow = 'feather', stepped = false) {
  const v = vowFor(vow);
  return { vow: v.id, stepped: !!stepped, phase: 'ready', round: 1, time: 0, player: { x: 330, y: 430, hp: v.hp, breath: 100, face: 0, guard: false, guardAt: -99, guardCooldown: 0, dodge: 0, dx: 1, dy: 0, cooldown: 0, hurt: 0, slash: 0, exposed: 0, laughCooldown: 0, token: false, charge: 0, release: 0 }, enemy: rival(1), parries: 0, hits: 0, laughs: 0, releases: 0, message: 'Three rounds. Read the wind-up. There is no hurry.', event: 0, transition: 0, review: createBoutReview() };
}
function say(s, message) { s.message=message; s.event++; }
export function beginBout(s) {
  if(s.phase!=='ready') return false;
  s.phase='playing'; say(s, 'Cinder steps in. Get close; watch for the red wind-up.'); return true;
}
export function pauseBout(s) {
  if(s.phase==='playing') { s.phase='paused'; s.player.guard=false; return true; }
  if(s.phase==='paused') { s.phase='playing'; return true; }
  return false;
}
// Changing pace is a paused-session choice. Keep the current wind-up, resources,
// positions and earned counters; the new pace applies as play resumes.
export function setBoutPace(s, pace) {
  if(s.phase!=='paused' || !['live','step'].includes(pace)) return false;
  s.stepped=pace==='step';
  return true;
}
export function act(s, action, direction = {}) {
  if(s.phase!=='playing' || s.transition>0) return false;
  const p=s.player, e=s.enemy, v=vowFor(s.vow);
  if(action==='guard-off') { p.guard=false; return true; }
  if(p.exposed>0) return false;
  if(action==='guard') {
    if(p.dodge>0) return false;
    if(!p.guard && p.guardCooldown<=0) { p.guardAt=s.time; p.guardCooldown=0.45; }
    p.guard=true; return true;
  }
  if(action==='dodge') {
    if(v.dodge===null) { say(s,'Your vow keeps your feet on the roof. Guard or walk out.'); return false; }
    if(p.cooldown>0 || p.dodge>0 || p.breath<v.dodge) return false;
    const x=direction.x || 0, y=direction.y || 0, length=Math.hypot(x,y);
    p.dx=length?x/length:Math.cos(p.face+Math.PI); p.dy=length?y/length:Math.sin(p.face+Math.PI);
    p.dodge=0.24; p.cooldown=0.4; p.breath-=v.dodge; p.guard=false; return true;
  }
  if(action==='laugh') {
    if(p.laughCooldown>0 || p.dodge>0) return false;
    p.breath=Math.min(100,p.breath+35); p.exposed=0.8; p.laughCooldown=6; p.guard=false; s.laughs++;
    say(s,['“Still here.” +35 breath; exposed for 0.8 seconds.','A small laugh. Shoulders down. +35 breath; exposed for 0.8 seconds.','A breath. A laugh. Begin again. +35 breath; exposed for 0.8 seconds.'][(s.laughs-1)%3]); return true;
  }
  if(action==='release') {
    if(p.charge<3||p.breath<30||p.cooldown>0||p.dodge>0)return false;
    p.charge=0;p.breath-=30;p.token=false;p.guard=false;p.release=0.5;p.exposed=0.65;p.cooldown=0.8;s.releases++;
    if(distance(p,e)>180){recordExchange(s,'release-miss');say(s,'Release spent into open air. −30 breath, all charge spent; exposed for 0.65 seconds.');return true;}
    recordExchange(s,'release-hit');e.hp=Math.max(0,e.hp-3);e.flash=0.2;e.phase='recover';e.timer=1.05;s.hits++;
    if(e.hp===0){
      s.transition=1.15;e.phase='down';
      if(s.round===3){s.phase='won';say(s,'Three rounds complete. Set the weight down. The city carries on.');}
      else say(s,`${RIVALS[s.round-1]} bows out. +25 breath; next round in a moment.`);
    }else say(s,'Stillpoint Release. 3 damage; their wind-up breaks. All charge and 30 breath spent.');
    return true;
  }
  if(action!=='strike' || p.cooldown>0 || p.dodge>0 || p.breath<15) return false;
  if(s.vow==='echo' && !p.token) { say(s,'Answer, don’t chase: perfect-guard a strike to earn your counter.'); return false; }
  p.breath-=15; p.cooldown=0.42; p.slash=0.18; p.guard=false;
  p.face=Math.atan2(e.y-p.y,e.x-p.x);
  const counter=p.token; p.token=false;
  if(distance(p,e)>108) { recordExchange(s,'strike-miss');say(s,'A clean cut through empty air. Step closer.'); return true; }
  recordExchange(s,counter?'counter-hit':'strike-hit');
  e.hp=Math.max(0,e.hp-v.damage-(counter && s.vow!=='echo'?1:0)); e.flash=0.18; s.hits++;
  // A committed red wind-up cannot be stun-locked by repeated strikes.
  if(counter && e.phase!=='windup') { e.phase='recover'; e.timer=0.6; }
  if(e.hp===0) {
    s.transition=1.15; e.phase='down'; p.guard=false;
    if(s.round===3) { s.phase='won'; say(s,'Three rounds complete. Set the weight down. The city carries on.'); }
    else say(s,`${RIVALS[s.round-1]} bows out. +25 breath; next round in a moment.`);
  } else say(s,counter?'Counter landed. A little room opens.':'Landed. Watch the reply.');
  return true;
}
export function stepBout(s, delta, input = {}) {
  if(s.phase!=='playing' || !Number.isFinite(delta) || delta<=0) return;
  const dt=Math.min(delta,0.05); // Never jump through an attack after a suspended tab.
  s.time+=dt;
  const p=s.player,e=s.enemy,v=vowFor(s.vow);
  for(const key of ['guardCooldown','dodge','cooldown','hurt','slash','exposed','laughCooldown','release']) p[key]=Math.max(0,p[key]-dt);
  e.flash=Math.max(0,e.flash-dt);
  p.breath=clamp(p.breath+dt*(p.guard?-5:17),0,100);
  if(p.breath===0) p.guard=false;
  if(s.transition>0) {
    s.transition-=dt;
    if(s.transition<=0) { s.round++; s.enemy=rival(s.round); p.x=330;p.y=430;p.breath=Math.min(100,p.breath+25); p.token=false; say(s,`${RIVALS[s.round-1]} steps in. ${s.round===2?'A narrow cut: step sideways.':'A wide sweep: make space, or guard late.'}`); }
    return;
  }
  let dx=Number(input.x)||0,dy=Number(input.y)||0;
  const length=Math.hypot(dx,dy); if(length>1) {dx/=length;dy/=length;}
  const speed=p.exposed>0?0:p.dodge>0?560:v.speed*(p.guard?0.45:1);
  if(p.dodge>0) { dx=p.dx; dy=p.dy; }
  p.x=clamp(p.x+dx*speed*dt,125,875);p.y=clamp(p.y+dy*speed*dt,285,585);
  p.face=Math.atan2(e.y-p.y,e.x-p.x);
  e.timer-=dt;
  if(e.phase==='approach') {
    const d=distance(p,e);
    if(d>105) { const speed=75+s.round*15; e.x+=(p.x-e.x)/d*speed*dt; e.y+=(p.y-e.y)/d*speed*dt; }
    else if(e.timer<=0) { e.phase='windup';e.timer=(s.stepped?1.1:0.9)-s.round*0.08;e.aimX=p.x;e.aimY=p.y; say(s,`${RIVALS[s.round-1]} winds up. ${e.pattern==='cut'?'Leave the red lane.':e.pattern==='sweep'?'Leave the wide circle.':'Leave the marked circle.'} Red → white: guard late.`); }
  } else if(e.phase==='windup' && e.timer<=0) {
    e.phase='recover';e.timer=0.85-s.round*0.07;
    const inZone=attackHits(e,p);
    if(inZone && p.dodge<=0 && p.hurt<=0) {
      if(p.guard && s.time-p.guardAt<=0.23) { recordExchange(s,'perfect',s.time-p.guardAt);s.parries++;p.token=true;p.charge=Math.min(3,p.charge+1);p.breath=Math.min(100,p.breath+20);e.timer=1.15;say(s,'Perfect guard. Counter ready. +20 breath.'); }
      else if(p.guard && p.breath>=18) { recordExchange(s,'early',s.time-p.guardAt);p.breath-=18;say(s,'Guard held. −18 breath. A later guard earns a counter.'); }
      else { recordExchange(s,p.guard?'low-breath':p.exposed>0?'exposed':'caught');p.hp--;p.hurt=0.55;say(s,p.hp>0?'Caught the reply. One resolve spent. Breathe; find your feet.':'The roof wins this one. No debt follows you out.'); if(p.hp<=0) s.phase='lost'; }
    } else { recordExchange(s,!inZone?'clear':p.dodge>0?'dodged':'protected');say(s,'Clean miss. Your turn.'); }
  } else if(e.phase==='recover' && e.timer<=0) {e.phase='approach';e.timer=0.2;}
}
