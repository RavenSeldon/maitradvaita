// Exact solution of a damped spring for a fixed target over one time step.
// Carry momentum through a change of destination instead of restarting a tween.
export function flight(x=0,y=0) {
  let vx=0,vy=0;
  function snap(u,v) {
    x=u; y=v; vx=vy=0;
    return {x,y,vx,vy};
  }
  function step(u,v,dt,rate=12) {
    const drag=.79*rate, wave=Math.sqrt(rate*rate-drag*drag);
    const decay=Math.exp(-drag*dt), s=decay*Math.sin(wave*dt)/wave;
    const k=decay*Math.cos(wave*dt);
    const a=x-u,b=y-v;
    x=u+(k+drag*s)*a+s*vx;
    y=v+(k+drag*s)*b+s*vy;
    vx=(k-drag*s)*vx-s*rate*rate*a;
    vy=(k-drag*s)*vy-s*rate*rate*b;
    return {x,y,vx,vy};
  }
  return {snap,step};
}

// A passing mote leads a single chase, then the firefly returns to her perch.
// Offset and glimmer both vanish at the endpoints. No star is collected.
export function chase(seconds,radius,direction) {
  if (seconds<=0 || seconds>=3.4) return null;
  const arc=Math.PI*seconds/3.4;
  const reach=Math.sin(arc)**2;
  return {
    x:direction*radius*Math.sin(arc*2.5)*reach,
    y:-radius*(.42+.38*Math.cos(arc*3))*reach,
    light:Math.min(1,reach*5),
  };
}

// Two slow turns and an occasional dart, with no jumps when the path repeats.
// Ease the amplitude near the edge so a wing never pushes a call out of reach.
export function drift(t,room=1) {
  const dart=Math.sin(.54*t)**6;
  return {
    x:room*(10*Math.sin(1.37*t)+6*Math.sin(.79*t)+9*dart*Math.sin(3*t)),
    y:room*(6*Math.sin(2.11*t)+4*Math.sin(.87*t)-10*dart)
  };
}

// Project a short distance from the last finger velocity. Fade out the throw
// if the visitor held still before letting go.
export function coast(vx,vy,delay) {
  const k=Math.min(.105,88/(Math.hypot(vx,vy)||1))*Math.exp(-delay/65);
  return {x:vx*k,y:vy*k};
}

// The scout looks up first, then follows a spark. Both take the same bowed
// route, a fraction of a second apart. The spark fades into the door.
export function pursuit(from,to,edge,seconds) {
  const distance=Math.hypot(to.x-from.x,to.y-from.y);
  const duration=.53+Math.min(.54,distance/940);
  const bow=Math.min(94,Math.max(22,distance*.24),Math.max(0,Math.min(from.y,to.y)-42));
  const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  const here=(p,end)=>({
    x:from.x+(end.x-from.x)*p,
    y:from.y+(end.y-from.y)*p-4*bow*p*(1-p)
  });
  const progress=ease((seconds-.21)/duration);
  const spark=ease(seconds/(duration+.08));
  return {
    body:here(progress,to),spark:here(spark,edge),
    light:ease(seconds/.16)*(1-ease((seconds-duration)/.34)),
    arrived:seconds>=duration+.34
  };
}

// A firefly trying to catch a wandering glimmer. Stay on the inside of
// the screen even if the visitor drops her right against an edge.
export function flicker(from,seconds,side,rise) {
  const phase=t=>Math.PI*Math.min(1,Math.max(0,t/2.32));
  const point=(t,radius)=>{
    const p=phase(t), reach=Math.sin(p)**2*radius;
    return {
      x:from.x+side*reach*(.7+.3*Math.sin(4*p)),
      y:from.y+rise*reach*(.32+.45*Math.cos(4*p))
    };
  };
  return {
    body:point(seconds-.24,86),spark:point(seconds,121),
    light:Math.min(1,Math.sin(phase(seconds))**2*4),arrived:seconds>=2.56
  };
}
