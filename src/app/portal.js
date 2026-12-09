// An original Einstein–Rosen-inspired stage, not a physical simulation.
// The artwork is seeded and painted once per size. Crossing is one finite CSS
// transition; the existing palace sky supplies the only ambient frame loop.
import { random } from './stellar-model.js';

export function paintPortal(canvas) {
  const size = canvas.clientWidth;
  if (!size) return;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = canvas.height = Math.round(size * dpr);
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(size * dpr / 800, size * dpr / 800);
  g.translate(400,400); g.scale(1.25,1.25); g.translate(-400,-400);
  const R = random(819), TAU = Math.PI * 2;
  const dot = (x, y, r, color) => { g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
  const halo = (x, y, radius, color) => {
    const h = g.createRadialGradient(x,y,0,x,y,radius);
    h.addColorStop(0,color); h.addColorStop(1,'transparent');
    g.fillStyle=h; g.fillRect(x-radius,y-radius,radius*2,radius*2);
  };
  // Fine stars give the bridge a field to bend, rather than a flat neon outline.
  for (let i=0;i<1000;i++) {
    const x=R()*800,y=R()*800;
    dot(x,y,.3+R()*.85,`rgba(204,219,255,${.12+R()*.5})`);
  }
  g.save(); g.translate(400,390); g.rotate(-.16);
  halo(0,0,310,'rgba(84,51,152,.18)');
  halo(-150,0,200,'rgba(87,216,246,.12)');
  halo(160,0,210,'rgba(238,87,157,.15)');
  // The back of the accretion disk, with individual streams of luminous dust.
  for (let i=0;i<22000;i++) {
    const a=R()*TAU, radius=155+Math.pow(R(),1.8)*211;
    const x=Math.cos(a)*radius, y=Math.sin(a)*radius*.25;
    const heat=1-(radius-155)/211;
    const color=x<0?`rgba(135,224,248,${.08+heat*.36})`:`rgba(255,${160+Math.round(heat*75)},${139+Math.round(heat*65)},${.08+heat*.4})`;
    dot(x,y+(R()-.5)*9,.35+R()*.8,color);
  }
  // A black throat edged by a lensed image of the far side.
  dot(0,0,156,'#010104');
  for (let i=0;i<19000;i++) {
    const a=R()*TAU, r=153+Math.pow(R(),2.6)*42;
    const col=Math.cos(a)<0?'145,220,255':'255,208,161';
    dot(Math.cos(a)*r,Math.sin(a)*r,.3+R()*.65,`rgba(${col},${.12+R()*.6})`);
  }
  for (const [r,width,color,blur] of [[155,2,'#ffdfbe',16],[158,1,'#e7fcff',5],[168,.55,'#c0adfc',0]]) {
    g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=width;g.strokeStyle=color;g.shadowColor=color;g.shadowBlur=blur;g.stroke();
  }
  g.shadowBlur=0;
  // Inside the mouth: a small spiral galaxy, not an opaque badge or a stock image.
  g.save();g.beginPath();g.arc(0,0,150,0,TAU);g.clip();
  halo(13,-6,105,'rgba(83,73,160,.22)');
  for(let i=0;i<6000;i++) {
    const r=Math.pow(R(),.65)*116, arm=i%3, a=arm*TAU/3+r*.04+(R()-.5)*.65;
    const x=13+Math.cos(a)*r, y=-6+Math.sin(a)*r*.55;
    dot(x,y,.25+R()*.65,`rgba(${i%4?'180,179,242':'255,229,192'},${.08+R()*.48})`);
  }
  halo(13,-6,22,'rgba(255,226,183,.6)');dot(13,-6,1.5,'#fff5d8');
  g.restore();
  // Foreground dust crosses the throat: the disk has depth and an asymmetrical hot edge.
  for(let i=0;i<14000;i++) {
    const x=(R()-.5)*725, spread=3+Math.abs(x)*.027;
    const y=22+Math.pow(x/360,2)*-9+(R()+R()+R()-1.5)*spread;
    const alpha=(1-Math.abs(x)/370)*(.08+R()*.48);
    dot(x,y,.3+R()*.9,`rgba(${x<0?'172,233,255':'255,217,181'},${alpha})`);
  }
  g.restore();
  // Eight interrupted bearings recall the Council's wheel; no invented semantic edges.
  g.strokeStyle='rgba(184,164,129,.36)';g.lineWidth=.8;
  for(let i=0;i<8;i++) {
    const a=i*TAU/8;
    g.beginPath();g.arc(400,390,282,a+.07,a+.18);g.stroke();
    const x=400+Math.cos(a)*282,y=390+Math.sin(a)*282;
    dot(x,y,1.8,i%2?'#c6afdd':'#e2c28c');
  }
}

export function mountPortal(canvas) {
  if (!canvas) return { destroy() {} };
  let width=0;
  const observer=new ResizeObserver(()=>{
    if (canvas.clientWidth && canvas.clientWidth !== width) { width=canvas.clientWidth; paintPortal(canvas); }
  });
  observer.observe(canvas);
  return { destroy() { observer.disconnect(); } };
}
