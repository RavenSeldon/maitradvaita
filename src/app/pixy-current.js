import {flight} from './pixy-flight.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// Look up and down the near margin before crossing the page. A clear
// perch stays put when a different gap opens farther down the page.
export function margin(width,top,bottom,x,y,clear) {
  const near=x<width/2?35:width-35;
  const start=clamp(y,top,bottom);
  for (const side of [near,width-near]) {
    if (clear([side,start])) return [side,start];
    let above=start, below=start;
    while (above>top || below<bottom) {
      if (below<bottom) {
        below=Math.min(bottom,below+24);
        if (clear([side,below])) return [side,below];
      }
      if (above>top) {
        above=Math.max(top,above-24);
        if (clear([side,above])) return [side,above];
      }
    }
  }
  return [near,start];
}

// Smooth scroll velocity before steering. A page jump or rubber-band
// bounce can only displace the firefly by a small part of the viewport.
export function current() {
  const path=flight();
  let flow=0;
  function reset(x,y) {
    flow=0;
    path.snap(x,y);
  }
  function step(u,v,side,top,bottom,delta,dt) {
    const speed=clamp(delta/Math.max(.001,dt),-2800,2800);
    flow+=(speed-flow)*(1-Math.exp(-dt*8));
    const pull=Math.tanh(flow/950);
    const reach=Math.min(82,(bottom-top)*.24);
    const aim=clamp(v-reach*pull,top,bottom);
    const p=path.step(u+side*6*Math.abs(pull),aim,dt,6.5);
    const done=Math.abs(flow)<1 && Math.hypot(p.x-u,p.y-v)<.25 && Math.hypot(p.vx,p.vy)<2;
    return {...p,pull,done};
  }
  return {reset,step};
}
