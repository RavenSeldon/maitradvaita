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
