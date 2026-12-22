import { random } from './stellar-model.js';
import { projectStar } from './depth-model.js';
import { createPalaceScene, orbitSeconds } from './sky.js';

// One bounded frame loop per visible canvas; frozen poses survive Stillness.
function spatialLoop(canvas, draw, resize, {inspect=null, wheel=null}={}) {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'), lifetime=new AbortController();
  let frame=0,last=0,time=0,visible=false,pointing=false,focused=false,disposed=false;
  const on=(target,type,fn)=>target.addEventListener(type,fn,{signal:lifetime.signal});
  const allowed=()=>!disposed&&visible&&!document.hidden&&!reduced.matches&&(wheel ? wheel.dataset.cometMotion==='true' : !document.body.classList.contains('still'))&&!pointing&&!focused;
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
  function sync(){
    stop(); if(!allowed())return;
    const step=now=>{
      if(!last)last=now;
      const dt=now-last;
      if(dt>=1000/24){time+=Math.min(dt,100)/1000;draw(time);last=now;}
      frame=requestAnimationFrame(step);
    };
    frame=requestAnimationFrame(step);
  }
  const viewport=new IntersectionObserver(([entry])=>{if(disposed)return;visible=entry.isIntersecting;sync();});viewport.observe(canvas);
  const dimensions=new ResizeObserver(()=>{if(disposed)return;resize();draw(time);});dimensions.observe(canvas);
  for(const [target,type] of [[document,'palace-still-change'],[document,'visibilitychange'],[reduced,'change']])on(target,type,sync);
  // Only the map shares the entrance's comet switch. The surrounding sky stays frozen.
  if(wheel) on(wheel,'palace-orbit-change',sync);
  if(inspect){
    on(inspect,'pointerover',e=>{const next=!!e.target.closest('a');if(next!==pointing){pointing=next;sync();}});
    on(inspect,'pointerout',e=>{const next=!!e.relatedTarget?.closest?.('a')&&inspect.contains(e.relatedTarget);if(next!==pointing){pointing=next;sync();}});
    on(inspect,'pointerleave',()=>{pointing=false;sync();});
    on(inspect,'focusin',()=>{focused=true;sync();});
    on(inspect,'focusout',e=>{focused=inspect.contains(e.relatedTarget);sync();});
  }
  resize();draw(time);
  return {destroy(){disposed=true;stop();lifetime.abort();viewport.disconnect();dimensions.disconnect();}};
}

export function mountDepthSky(canvas) {
  let width=0,height=0,ctx,points=[];
  const tint=['177,201,239','235,225,201','229,188,145'];
  function resize(){
    width=innerWidth;height=innerHeight;const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    const rand=random(108);points=[];
    for(let i=0;i<(width<650?2400:4200);i++){
      const az=rand()*Math.PI*2, y=rand()*2-1, radius=1.4+rand()*6, r=Math.sqrt(1-y*y);
      points.push({x:Math.cos(az)*r*radius,y:y*radius,z:Math.sin(az)*r*radius,
        size:.35+rand()*.75,phase:rand()*Math.PI*2,color:tint[i%3],flare:i%29===0});
    }
  }
  function draw(time){
    ctx.clearRect(0,0,width,height);
    const focal=Math.max(width,height)*.7;
    for(const p of points){
      const q=projectStar(p,time*.009,time);if(!q)continue;
      const x=width/2+q.x*focal,y=height/2+q.y*focal;
      if(x< -16||x>width+16||y< -16||y>height+16)continue;
      const size=Math.min(2,p.size*(.6+q.scale*1.8));
      const alpha=Math.min(.95,(.35+q.scale*1.1)*(.88+.12*Math.sin(time*.6+p.phase)));
      ctx.fillStyle=`rgba(${p.color},${alpha})`;ctx.fillRect(x,y,size,size);
      if(p.flare){
        const length=8+size*10;
        const gradient=ctx.createRadialGradient(x,y,0,x,y,length);
        gradient.addColorStop(0,`rgba(${p.color},${alpha*.9})`);gradient.addColorStop(1,`rgba(${p.color},0)`);
        ctx.fillStyle=gradient;ctx.fillRect(x-length,y-.4,length*2,.8);ctx.fillRect(x-.4,y-length,.8,length*2);
      }
    }
  }
  return spatialLoop(canvas,draw,resize);
}

export function mountCosmosOrbit(main) {
  const canvas=main.querySelector('#palace-canvas');if(!canvas)return;
  const scene=createPalaceScene(canvas);
  const loop=spatialLoop(canvas,time=>scene.draw(time*2*Math.PI/orbitSeconds),()=>scene.resize(),{
    inspect:canvas.closest('.cosmos-field'), wheel:main.querySelector('.author-wheel')
  });
  return {destroy(){loop.destroy();scene.destroy();}};
}
