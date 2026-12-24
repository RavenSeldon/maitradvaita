import { schools } from './dojo-roster.js';
import { LOOK } from '../../xi/3d/look.js';

// Original articulated silhouettes. Poses read existing bout state; they never alter it.
export function drawFighter(c, s, player, quiet) {
  const p=s.player, e=s.enemy, t=player?p:e, x=t.x, y=t.y;
  const angle=player?p.face:Math.atan2(p.y-y,p.x-x);
  const facing=Math.cos(angle)>=0?1:-1;
  const striking=player?p.slash>0:e.phase==='recover'&&e.timer>.52&&e.flash<=0;
  const winding=!player&&e.phase==='windup';
  const guarding=player&&p.guard, duck=player&&p.dodge>0;
  const recoil=(player?p.hurt:e.flash)>0;
  const lean=(recoil?-9:striking?8:winding?-5:guarding?3:0)*facing;
  const shoulder=[lean,duck?-28:-39], head=[lean+facing*2,duck?-43:-56];
  const dyes=schools[s.round-1];
  const coat=player?'#ddd7c7':dyes.coat, trim=player?'#a9e6df':dyes.accent;
  const skin=player?LOOK.skin:dyes.skin;
  c.save(); c.translate(x,y); c.scale(1.35,1.35);
  c.fillStyle='#0009'; c.beginPath(); c.ellipse(0,19,31,10,0,0,Math.PI*2); c.fill();
  if(duck&&!quiet) {
    c.strokeStyle='#9eddd16b';c.lineWidth=3;c.beginPath();
    c.moveTo(-p.dx*42,-p.dy*30);c.lineTo(-p.dx*14,-p.dy*10);c.stroke();
  }
  function limb(points,color,width) {
    c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';
    c.beginPath();points.forEach(([a,b],i)=>i?c.lineTo(a,b):c.moveTo(a,b));c.stroke();
  }
  // A planted rear leg and bent lead knee keep the stance grounded.
  const rear=[-facing*(duck?27:22),20], front=[facing*(striking?29:22),20];
  limb([[-5,0],[-facing*14,9],rear],'#26333f',8);
  limb([[5,0],[facing*(duck?20:13),7],front],'#364755',8);
  limb([[rear[0]-4,rear[1]],[rear[0]+facing*7,rear[1]]],'#a1b2b2',4);
  limb([[front[0]-4,front[1]],[front[0]+facing*9,front[1]]],'#c2d0ca',4);
  // Fitted jacket, angled lapels and split hem; no floating cloak.
  c.fillStyle=coat;c.strokeStyle=trim;c.lineWidth=1.1;
  c.beginPath();c.moveTo(shoulder[0]-12,shoulder[1]);c.lineTo(shoulder[0]+11,shoulder[1]-1);
  c.lineTo(15,-4);c.lineTo(9,7);c.lineTo(0,2);c.lineTo(-12,6);c.lineTo(-15,-4);c.closePath();c.fill();c.stroke();
  limb([[shoulder[0]-4,shoulder[1]+2],[4,-12],[10,-4]],player?'#52666b':'#bd7789',1.4);
  limb([[-12,-5],[13,-7]],player?LOOK.rose:'#b18355',4);
  limb([[4,-6],[-facing*17,quiet?4:4+Math.sin(s.time*4)*2]],player?'#b84459':'#88704f',3);
  // The rear hand stays by the jaw while the lead hand commits, guards or coils.
  const rearHand=[shoulder[0]-facing*(winding?21:8),shoulder[1]-(guarding?10:0)];
  const leadHand=striking?[shoulder[0]+Math.cos(angle)*44,shoulder[1]+Math.sin(angle)*23]:
    guarding?[shoulder[0]+facing*15,shoulder[1]-9]:
    winding?[shoulder[0]-facing*12,shoulder[1]-10]:[shoulder[0]+facing*24,shoulder[1]+2];
  limb([[shoulder[0]-facing*9,shoulder[1]+3],[shoulder[0]-facing*18,shoulder[1]+14],rearHand],coat,7);
  limb([[shoulder[0]+facing*9,shoulder[1]+3],[shoulder[0]+facing*(striking?24:20),shoulder[1]+12],leadHand],coat,7);
  for(const hand of [rearHand,leadHand]){c.fillStyle=skin;c.beginPath();c.arc(...hand,3.8,0,Math.PI*2);c.fill();}
  limb([[head[0],head[1]+6],[shoulder[0],shoulder[1]]],skin,5);
  c.fillStyle=skin;c.beginPath();c.ellipse(head[0],head[1],7,9,0,0,Math.PI*2);c.fill();
  c.fillStyle=player?'#c8d0d5':dyes.hair;c.beginPath();c.ellipse(head[0]-facing,head[1]-4,7,5,-facing*.2,Math.PI,Math.PI*2);c.fill();
  if(!player&&s.round===2){c.beginPath();c.arc(head[0]-facing*6,head[1]-9,4,0,Math.PI*2);c.fill();}
  if(!player&&s.round===3){c.beginPath();c.ellipse(head[0]-facing,head[1]-4,10,8,0,Math.PI,Math.PI*2);c.fill();}
  limb([[head[0]+facing*3,head[1]-1],[head[0]+facing*6,head[1]-1]],'#e6d5c5',1);
  if(guarding){c.strokeStyle=p.token?'#ffe7a2':'#a8f0e6';c.lineWidth=2;c.beginPath();c.arc(0,-20,34,angle-.85,angle+.85);c.stroke();}
  // A short strike trace follows the hand; impact light appears only on an actual hit.
  if(striking&&!quiet){limb([[leadHand[0]-Math.cos(angle)*12,leadHand[1]-Math.sin(angle)*7],leadHand],'#e6f5e0b0',1.5);}
  c.restore();
  c.textAlign='center';c.font='11px monospace';c.fillStyle=player?'#e0f1e9':'#edb4b9';
  c.fillText(player?'YOU':['CINDER','VELVET','THE EVENING'][s.round-1],x,y+48);
  if((player?p.hurt:e.flash)>0){
    c.strokeStyle=player?'#f1998d':'#e7f4cb';c.lineWidth=2;
    if(!quiet)for(let i=0;i<3;i++){const a=angle+(i-1)*.8;c.beginPath();c.moveTo(x+Math.cos(a)*25,y-30+Math.sin(a)*25);c.lineTo(x+Math.cos(a)*43,y-30+Math.sin(a)*43);c.stroke();}
    c.beginPath();c.arc(x,y-25,22,0,Math.PI*2);c.stroke();
  }
}
