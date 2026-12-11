import { LOOK, drawNightSky } from '../../xi/3d/look.js';
import { attackZone } from '../core/dojo.js';
// Procedural original rooftop: no imported characters, brands, textures or media.
export function makeRoof() {
  const bg=document.createElement('canvas');bg.width=1000;bg.height=650;
  const c=bg.getContext('2d');
  const line=(x1,y1,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
  // The canvas remains transparent above the roof; the palace's black sky survives.
  const glow=c.createRadialGradient(690,170,10,690,170,410);glow.addColorStop(0,'#743b4755');glow.addColorStop(1,'#00000000');c.fillStyle=glow;c.fillRect(0,0,1000,650);
  c.fillStyle='#f2bd99';c.beginPath();c.arc(790,86,32,0,Math.PI*2);c.fill();c.fillStyle='#080f19';c.beginPath();c.arc(802,77,25,0,Math.PI*2);c.fill();
  // Distant towers use a repeatable, hand-composed rhythm, not a city photograph.
  for(let i=0;i<27;i++) {
    const x=i*40-25,h=35+((i*47)%111),y=250-h;
    c.fillStyle=i%3?'#070b12':'#10131c';c.fillRect(x,y,33,270-y);
    line(x,y,x+33,y,'#69848788');line(x+33,y,x+33,260,'#684e5966');
    if(i%4===0) {line(x+16,y-22,x+16,y,'#6c8c8b88');c.fillStyle='#f0a781';c.fillRect(x+15,y-24,2,3);}
    for(let row=0;row<8;row++) for(let col=0;col<3;col++) if((i+row*3+col)%4!==0 && y+row*14+10<253) {
      c.fillStyle=(i+row)%3?'#69a19a88':'#eda47b99';c.fillRect(x+6+col*8,y+row*14+10,2,4);
    }
    if(i===6||i===18) {c.strokeStyle='#8bc5bd66';c.beginPath();c.ellipse(x+16,y+18,27,7,0,0,Math.PI*2);c.stroke();}
  }
  // Elevated crown spires, original light wells and hanging skybridges.
  for(const [x,h,col] of [[210,155,'#b66a65'],[485,212,'#d8a77f'],[670,176,'#73b3ad']]) {
    const y=250-h;c.fillStyle='#0c111a';c.beginPath();c.moveTo(x-20,250);c.lineTo(x-15,y+25);c.lineTo(x,y);c.lineTo(x+16,y+25);c.lineTo(x+23,250);c.fill();
    line(x,y,x,245,col,1.3);line(x-15,y+25,x+16,y+25,col);
    c.strokeStyle=col+'77';c.beginPath();c.ellipse(x,y+38,29,7,0,0,Math.PI*2);c.stroke();
    for(let k=0;k<8;k++)line(x-10,y+54+k*15,x+10,y+54+k*15,col+'55');
  }
  line(215,163,483,134,'#d29a7777');line(495,150,670,185,'#85c0b277');
  c.font='bold 13px monospace';c.fillStyle='#e68c70';c.save();c.translate(85,157);c.rotate(-Math.PI/2);c.fillText('AFTER HOURS',0,0);c.restore();
  c.fillStyle='#090d12';c.beginPath();c.moveTo(95,260);c.lineTo(900,260);c.lineTo(985,620);c.lineTo(20,620);c.closePath();c.fill();
  line(95,260,900,260,'#83b9b277',2);line(20,620,985,620,'#5a797a',2);
  for(let i=0;i<11;i++)line(105+i*78,260,35+i*93,620,'#26333e66');
  for(let i=0;i<7;i++)line(95-i*11,270+i*54,900+i*12,270+i*54,'#26333e66');
  // A circular sparring floor inside an angular, adire-inspired original weave.
  c.fillStyle='#10171c';c.beginPath();c.ellipse(500,440,330,153,0,0,Math.PI*2);c.fill();
  c.strokeStyle='#78847a55';c.lineWidth=2;c.stroke();
  c.strokeStyle='#d9c5a630';c.beginPath();c.ellipse(500,440,308,139,0,0,Math.PI*2);c.stroke();
  for(let i=0;i<12;i++) {const a=i*Math.PI/6,x=500+Math.cos(a)*320,y=440+Math.sin(a)*146;line(x-5,y,x+5,y,'#a1b6a8');}
  c.save();c.translate(500,440);c.scale(1,0.5);c.strokeStyle='#7d9d9730';c.lineWidth=2;
  for(let i=0;i<4;i++){c.rotate(Math.PI/4);c.strokeRect(-57,-57,114,114);}c.restore();
  // Slender reflections: baked into the roof, never a flashing full-screen wash.
  for(let i=0;i<18;i++){const x=120+i*44,w=3+(i%3)*2;c.fillStyle=i%3?'#739e9410':'#e78d6918';c.fillRect(x,284,w,290-(i%5)*33);}
  const rim=c.createLinearGradient(170,0,830,0);rim.addColorStop(0,'#e27c59');rim.addColorStop(.45,'#e6c49b88');rim.addColorStop(1,'#6fb9af');
  c.strokeStyle=rim;c.lineWidth=2.5;c.beginPath();c.ellipse(500,440,334,156,0,0,Math.PI*2);c.stroke();
  // Quiet rails and lanterns frame the playable floor without covering hit areas.
  line(92,240,900,240,'#536f7488',2);for(let i=0;i<9;i++)line(95+i*100,235,95+i*100,260,'#536f74',2);
  for(const x of [78,928]) {line(x,395,x,555,'#556468',3);c.fillStyle='#a75136';c.fillRect(x-12,370,24,34);c.fillStyle='#ffd3a0';c.fillRect(x-8,374,16,25);}
  c.font='11px monospace';c.fillStyle='#839b9d';c.fillText('STILLPOINT / ROOFTOP 01',42,644);c.textAlign='right';c.fillText('THE CITY GOES ON.',962,644);
  return bg;
}
export function drawDojo(canvas, roof, s, quiet=false) {
  const c=canvas.getContext('2d'); c.clearRect(0,0,1000,650);drawNightSky(c,1000,270,s.time,quiet);c.drawImage(roof,0,0);
  const p=s.player,e=s.enemy;
  if(!quiet && s.phase==='playing'){
    c.strokeStyle='#df866777';c.lineWidth=1;
    for(let i=0;i<3;i++){const x=((s.time*18+i*310)%1100)-50,y=200+i*15;c.beginPath();c.moveTo(x,y);c.lineTo(x+17,y);c.stroke();}
  }
  if(e.phase==='windup' && s.phase==='playing') {
    const urgent=e.timer<=0.23;
    c.fillStyle=urgent?'#f6dfb822':'#ec795b22';c.strokeStyle=urgent?'#fff2d4':'#f39579';c.lineWidth=urgent?3:2;
    const z=attackZone(e);
    c.save();c.beginPath();
    if(z.kind==='lane'){c.translate(z.x,z.y);c.rotate(z.angle);c.rect(0,-z.width/2,z.length,z.width);}
    else c.arc(z.x,z.y,z.radius,0,Math.PI*2);
    c.fill();c.stroke();c.restore();
    c.font='bold 13px monospace';c.textAlign='center';c.fillStyle=urgent?'#fff4d3':'#f7a98e';
    c.fillText(urgent?'NOW':e.pattern==='cut'?'CUT':e.pattern==='sweep'?'SWEEP':'MARK',e.aimX,e.aimY-83);
  }
  if(p.release>0){
    const radius=quiet?180:35+(1-p.release/0.5)*145;
    c.strokeStyle='#efd0a4';c.lineWidth=quiet?2:4;c.beginPath();c.arc(p.x,p.y,radius,0,Math.PI*2);c.stroke();
    c.strokeStyle='#88c7bb88';c.lineWidth=1;c.beginPath();c.arc(p.x,p.y,Math.max(10,radius-15),0,Math.PI*2);c.stroke();
  }
  function person(x,y,player) {
    const angle=player?p.face:Math.atan2(p.y-y,p.x-x), t=player?p:e;
    c.save();c.translate(x,y);c.scale(1.12,1.12);
    c.fillStyle='#0008';c.beginPath();c.ellipse(0,16,25,10,0,0,7);c.fill();
    if(player && p.dodge>0 && !quiet){c.strokeStyle='#9eddd177';c.lineWidth=8;c.beginPath();c.moveTo(-p.dx*45,-p.dy*45);c.lineTo(0,0);c.stroke();}
    c.strokeStyle=player?'#b9d6cc':'#d0a58f';c.lineWidth=1.5;
    c.fillStyle=player?LOOK.cloth:'#232a39';
    c.beginPath();c.moveTo(-13,-15);c.lineTo(11,-17);c.lineTo(19,8);c.lineTo(5,16);c.lineTo(-6,12);c.lineTo(-19,8);c.closePath();c.fill();c.stroke();
    c.strokeStyle='#687d85';c.lineWidth=6;c.beginPath();c.moveTo(-7,10);c.lineTo(-13,24);c.moveTo(7,10);c.lineTo(12,23);c.stroke();
    c.fillStyle=player?LOOK.skin:'#927365';c.beginPath();c.arc(0,-18,8,0,7);c.fill();
    c.fillStyle=player?'#10171e':'#151820';c.beginPath();c.arc(0,-21,8,Math.PI,Math.PI*2);c.fill();
    c.strokeStyle=player?LOOK.rose:LOOK.cyan;c.lineWidth=5;c.beginPath();c.moveTo(-7,-9);c.lineTo(8,-7);c.lineTo(quiet?-22:-24-Math.sin(s.time*4)*4,-1);c.stroke();
    c.rotate(angle);
    c.strokeStyle=player?'#f0e2c2':'#9fb0c4';c.lineWidth=5;c.beginPath();c.moveTo(8,-6);c.lineTo(24,-5);c.stroke();
    if(player&&p.slash>0){c.strokeStyle='#fff1ce';c.lineWidth=3;c.beginPath();c.arc(0,0,72,-0.8,0.8);c.stroke();}
    if(player&&p.guard){c.strokeStyle=p.token?'#ffdf96':'#99dcd4';c.lineWidth=4;c.beginPath();c.arc(0,0,33,-1.2,1.2);c.stroke();}
    c.restore();
    c.textAlign='center';c.font='11px monospace';c.fillStyle=player?'#e6e0cc':'#9ab5b5';c.fillText(player?'YOU':s.round===1?'CINDER':s.round===2?'VELVET':'THE EVENING',x,y+44);
    if((player?t.hurt:t.flash)>0){if(!quiet){c.strokeStyle='#f18b61';c.lineWidth=2;for(let i=0;i<7;i++){const a=i*Math.PI*2/7;c.beginPath();c.moveTo(x+Math.cos(a)*35,y+Math.sin(a)*35);c.lineTo(x+Math.cos(a)*51,y+Math.sin(a)*51);c.stroke();}}c.strokeStyle='#ffdbb6';c.lineWidth=2;c.beginPath();c.arc(x,y,31,0,7);c.stroke();}
  }
  if(e.phase!=='down')person(e.x,e.y,false);person(p.x,p.y,true);
  if(p.token){c.fillStyle='#f8d997';c.font='12px monospace';c.textAlign='center';c.fillText('COUNTER READY',p.x,p.y-46);}
  if(p.exposed>0){c.fillStyle='#f0b398';c.font='12px monospace';c.textAlign='center';c.fillText('EXHALE',p.x+40,p.y-30);}
}
