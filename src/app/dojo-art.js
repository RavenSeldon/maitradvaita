import { drawFighter } from './dojo-fighters.js';
import { drawNightSky } from '../../xi/3d/look.js';
import { NEON, makeNeonPanel } from './dojo-neon.js';
import { ACCENT_TRIANGLES, contactAccents } from './dojo-impact.js';
import { attackZone } from '../core/dojo.js';
// Procedural original rooftop: no imported characters, brands, textures or media.
export function makeRoof() {
  const bg=document.createElement('canvas');bg.width=1000;bg.height=650;
  const c=bg.getContext('2d');
  const line=(x1,y1,x2,y2,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
  // The canvas remains transparent above the roof; the palace's black sky survives.
  const glow=c.createRadialGradient(690,170,10,690,170,410);glow.addColorStop(0,'#8c2eaa66');glow.addColorStop(1,'#00000000');c.fillStyle=glow;c.fillRect(0,0,1000,650);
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
  // Light and the wheel (Baracus, Dec 11). Ben: "fix the dojo … with light and buddhism".
  // Prayer flags in the five traditional colours hang along the rail; nothing is written on them.
  const flags=['#3d6fb0','#e8e3d6','#c0473a','#3f8a5a','#e2b84a'];
  c.strokeStyle='#a8a08a66';c.lineWidth=1;c.beginPath();c.moveTo(92,232);c.quadraticCurveTo(500,262,900,232);c.stroke();
  for(let i=0;i<30;i++){const t=(i+.5)/30,x=92+t*808,y=232+Math.sin(t*Math.PI)*15;c.fillStyle=flags[i%5]+'cc';c.fillRect(x-7,y+1,14,13);}
  // A dharma wheel of eight spokes, inlaid faintly at the centre of the floor.
  c.save();c.translate(500,440);c.scale(1,.46);c.strokeStyle='#e6c49b3a';c.lineWidth=3;
  c.beginPath();c.arc(0,0,120,0,Math.PI*2);c.stroke();c.beginPath();c.arc(0,0,22,0,Math.PI*2);c.stroke();
  for(let i=0;i<8;i++){const a=i*Math.PI/4;c.beginPath();c.moveTo(Math.cos(a)*22,Math.sin(a)*22);c.lineTo(Math.cos(a)*120,Math.sin(a)*120);c.stroke();c.beginPath();c.arc(Math.cos(a)*132,Math.sin(a)*132,7,0,Math.PI*2);c.stroke();}
  c.restore();
  // Open-sided training architecture: cut steel uprights, ivory light and woven edges.
  for(const x of [24,918]) {
    c.fillStyle='#0b141e';c.beginPath();c.moveTo(x,45);c.lineTo(x+30,32);c.lineTo(x+58,620);c.lineTo(x+4,620);c.closePath();c.fill();
    line(x+13,63,x+28,584,'#84bfc0',2);line(x+24,64,x+40,584,'#e3b16b80',1);
    for(let y=95;y<560;y+=66){line(x+15,y,x+35,y+24,'#bb965a88');line(x+35,y+24,x+18,y+46,'#bb965a88');}
  }
  c.fillStyle='#0b1119';c.fillRect(0,21,1000,19);
  line(70,42,930,42,'#aac9c280',2);line(315,43,685,43,'#eaf4d4',3);
  for(const x of [105,858]){
    c.fillStyle='#06141c';c.fillRect(x,285,38,82);line(x,285,x+38,285,'#9be5da',2);
    c.save();c.translate(x+24,298);c.rotate(Math.PI/2);c.fillStyle='#abd8d3';c.font='9px monospace';c.fillText(x<500?'STILLPOINT':'NIGHT SHIFT',0,0);c.restore();
  }
  // Bake the same original light signs into the fallback environment, clear
  // of combatants and their telegraphs. No new frame-time work.
  for (const [x,accent] of [[104,NEON.magenta],[852,NEON.cyan]]) {
    const panel=makeNeonPanel(document,accent,NEON.gold);
    c.drawImage(panel,x,90,44,100);
    line(x-1,90,x-1,190,accent,2);
  }
  // Recessed, broken light strips frame the mat; the danger markings stay dominant.
  for(const y of [304,574])for(let x=260;x<760;x+=80)line(x,y,x+42,y,y<400?'#b8dfd650':'#b99ac94d',1.5);
  for(const x of [177,812]){line(x,350,x,510,'#91c4c240',1);for(let y=360;y<510;y+=28)line(x-6,y,x+6,y,'#91c4c250');}
  c.font='11px monospace';c.fillStyle='#839b9d';c.fillText('STILLPOINT / ROOFTOP 01',42,644);c.textAlign='right';c.fillText('THE CITY GOES ON.',962,644);
  return bg;
}
export function drawDojo(canvas, roof, s, quiet=false) {
  const c=canvas.getContext('2d'); c.clearRect(0,0,canvas.width,canvas.height);
  c.fillStyle='#03080e';c.fillRect(0,0,canvas.width,canvas.height);c.save();
  if(canvas.height>650) {
    // Frame both partners on a phone, with room for the widest attack cue.
    const zoom=Math.max(1,Math.min(1.65,1000/(Math.abs(s.player.x-s.enemy.x)+320),800/(Math.abs(s.player.y-s.enemy.y)+300)));
    const halfW=500/zoom,halfH=400/zoom;
    const cx=Math.max(halfW,Math.min(1000-halfW,(s.player.x+s.enemy.x)/2));
    const cy=halfH<325?Math.max(halfH,Math.min(650-halfH,(s.player.y+s.enemy.y)/2-15)):325;
    c.translate(500,400);c.scale(zoom,zoom);c.translate(-cx,-cy);
  }
  drawNightSky(c,1000,270,s.time,quiet);c.drawImage(roof,0,0);
  const p=s.player,e=s.enemy;
  // Eight butter lamps, one for each spoke of the wheel. Each perfect guard in this bout lights one; a win lights all.
  const lit=s.phase==='won'?8:Math.min(8,s.parries||0);
  for(let i=0;i<8;i++){const a=-Math.PI/2+i*Math.PI/4,x=500+Math.cos(a)*352,y=440+Math.sin(a)*168,on=i<lit;
    if(on){const f=quiet?1:1+Math.sin(s.time*9+i*1.7)*.08+Math.sin(s.time*23+i)*.04,g=c.createRadialGradient(x,y-8,1,x,y-8,46*f);g.addColorStop(0,'#ffd99acc');g.addColorStop(.35,'#f2a85a44');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(x-50,y-58,100,100);}
    c.fillStyle=on?'#c98a3c':'#3a352c';c.beginPath();c.ellipse(x,y,9,4,0,0,Math.PI*2);c.fill();c.fillRect(x-3,y,6,6);
    if(on){c.fillStyle='#fff0c8';c.beginPath();c.ellipse(x,y-7,2.6,(quiet?6:5.5+Math.sin(s.time*11+i)*1.2),0,0,Math.PI*2);c.fill();}
    else{c.fillStyle='#7a5a3a66';c.beginPath();c.arc(x,y-2,1.5,0,Math.PI*2);c.fill();}
  }
  c.font='10px monospace';c.textAlign='left';c.fillStyle=lit?'#f2d4a2':'#7f9492';c.fillText(`LAMPS ${lit} / 8`,42,624);
  if(!quiet && s.phase==='playing'){
    c.strokeStyle='#df866777';c.lineWidth=1;
    for(let i=0;i<3;i++){const x=((s.time*18+i*310)%1100)-50,y=200+i*15;c.beginPath();c.moveTo(x,y);c.lineTo(x+17,y);c.stroke();}
  }
  if(e.phase==='windup' && s.phase==='playing') {
    const urgent=s.previewGuard??(e.timer<=0.23);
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
  if(e.phase!=='down')drawFighter(c,s,false,quiet);drawFighter(c,s,true,quiet);
  for(const accent of contactAccents(s,quiet)){
    c.save();c.translate(accent.x,accent.y-48);c.scale(46*accent.scale,-46*accent.scale);
    c.globalAlpha=accent.opacity;c.fillStyle=accent.color;c.beginPath();
    for(const [a,b,d] of ACCENT_TRIANGLES){c.moveTo(...a);c.lineTo(...b);c.lineTo(...d);c.closePath();}
    c.fill();c.restore();
  }
  if(p.token){c.fillStyle='#f8d997';c.font='12px monospace';c.textAlign='center';c.fillText('COUNTER READY',p.x,p.y-94);}
  if(p.exposed>0){c.fillStyle='#f0b398';c.font='12px monospace';c.textAlign='center';c.fillText('EXHALE',p.x+50,p.y-60);}
  c.restore();
}
