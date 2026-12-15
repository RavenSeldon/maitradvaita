// Original silver-and-gold textile study from Ben's supplied visual references.
// Baked once, shared by two wall panels. No imported artwork or animation clock.
export function createConstellationWeave(){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=768;
  const c=canvas.getContext('2d');c.fillStyle='#080b12';c.fillRect(0,0,256,768);
  const line=(points,color,width=1)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();};
  // Quiet woven grain under broad, readable silver curves.
  for(let x=0;x<256;x+=4)line([[x,0],[x,768]],'#a7b4c009',1);
  for(let y=0;y<768;y+=5)line([[0,y],[256,y]],'#a7b4c006',1);
  line([[14,18],[14,750],[242,750],[242,18]],'#c8aa684a',1.5);
  for(let strand=0;strand<6;strand++){
    c.beginPath();c.moveTo(38+strand*7,714);
    c.bezierCurveTo(285-strand*10,500,-52+strand*15,360,128+strand*3,96);
    c.strokeStyle=strand%2?'#e1e9ef9c':'#71818d66';c.lineWidth=strand%2?1.7:1;c.stroke();
  }
  const nodes=[[128,110],[80,219],[173,304],[66,399],[180,486],[104,590],[143,678]];
  line(nodes,'#c4d6df88',1.2);
  for(let i=0;i<nodes.length-2;i++)line([nodes[i],nodes[i+2]],'#8d9ba83a',1);
  for(const [x,y] of nodes){
    const glow=c.createRadialGradient(x,y,0,x,y,13);glow.addColorStop(0,'#f5e6c2a0');glow.addColorStop(1,'#f5e6c200');c.fillStyle=glow;c.fillRect(x-13,y-13,26,26);
    c.fillStyle='#edf1ed';c.beginPath();c.arc(x,y,2.4,0,Math.PI*2);c.fill();
    line([[x-6,y],[x+6,y]],'#dce6e9b0');line([[x,y-8],[x,y+8]],'#dce6e9b0');
  }
  // An open fan of gold rays, not a borrowed crest or religious emblem.
  for(let i=0;i<17;i++){
    const a=Math.PI+i*Math.PI/16;
    line([[128+Math.cos(a)*32,110+Math.sin(a)*32],[128+Math.cos(a)*(i%2?66:80),110+Math.sin(a)*(i%2?66:80)]],'#d6b774a6',i%2?1:1.8);
  }
  return canvas;
}
