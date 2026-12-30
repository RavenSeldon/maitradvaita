import {flight, chase, drift} from './pixy-flight.js';
import { realms } from './realms.js';
import { clamp, drawPixy, glow, star } from './pixy-form.js';

const { PI, sin, cos, hypot } = Math;
const turn=2*PI;
const angle=i=>turn*i/7-PI/2;
const sequence=[6,1,3,5,4,2,0];

// A miniature of the Palace. The path belongs to this visit alone.
// The seventh light closes whichever constellation the visitor drew.
export function mountGrove(panel,still,palace) {
  panel.innerHTML=`<canvas aria-hidden="true" data-pool></canvas>
    <div class="pixy-brand">PIXY<small>Firefly of the palace</small></div>
    <div class="pixy-actions">
      <button type="button" data-motion></button>
      <button type="button" data-reset aria-label="Reset the stars" title="Reset the stars">↻</button>
      <button type="button" data-close aria-label="Leave the grove" title="Leave the grove">×</button>
    </div>
    <div class="pixy-sky">
      ${sequence.map(i=>`<button type="button" data-star="${i}" aria-pressed="false" aria-label="Light ${realms[i].title}"></button>`).join('')}
      <button type="button" data-pet aria-label="Pet PIXY"></button>
    </div>
    <div class="pixy-verse" aria-live="polite">
      <div data-tally></div>
      <div data-wish>Wake the seven stars.</div>
      <a data-door hidden></a>
      <small data-hint>Tap a star or draw through them. Try petting PIXY.</small>
    </div>`;
  const get=s=>panel.querySelector(s);
  const canvas=get('[data-pool]'), c=canvas.getContext('2d');
  const path=flight();
  const touch=matchMedia('(pointer:coarse)').matches;
  let hover=false, float=0;
  // Draw the puppet once, then sample the same pose in the rippling water.
  const sprite=document.createElement('canvas');
  const brush=sprite.getContext('2d');
  const pet=get('[data-pet]'), buttons=[...panel.querySelectorAll('[data-star]')];
  const life=new AbortController();
  const on=(el,name,fn)=>el.addEventListener(name,fn,{signal:life.signal});
  const trail=[], sparks=[], lit=[];
  let w,h,r,points,x,y,tx,ty,frame,last=0,time=0,drag,joy=0,finish=0,lap=0,rest=0;
  let look=0,nod=0,spin=0,bank=0,tilt=0,affection=0,lastPet=-10;
  let chaseAt=4,side=1,ripple=null;
  function water(u,v,scale) {
    const surface=h*.683;
    const gap=clamp((surface-v)/h,0,.68);
    const line=surface+gap*h*.26;
    const span=scale*10;
    c.save();
    c.beginPath();c.rect(0,surface,w,h-surface);c.clip();
    c.translate(u,line);c.scale(1,.48);
    glow(c,0,0,scale*4.8,'#ff1a39',.38);
    c.globalCompositeOperation='screen';
    const rows=touch?42:88;
    for(let i=0;i<rows;i++) {
      const wave=sin(i*4.71+time*2.4)+.43*cos(i*1.2-time*2);
      const alpha=clamp(.4-gap*.47,.1,.4)*(.68+.31*wave)*Math.sin(PI*i/rows)**2;
      c.globalAlpha=alpha;
      c.drawImage(sprite,0,i*sprite.height/rows,sprite.width,sprite.height/rows,
        -span*.5+wave*scale*.23,span*(.5-(i+1)/rows),span,span/rows+.6);
    }
    c.globalCompositeOperation='lighter';
    for(let i=0;i<32;i++) {
      c.globalAlpha=.12+.17*sin(i*53+time)**2;
      c.fillStyle=i%5?'#ff183b':'#ffac7d';
      c.fillRect(scale*(sin(i*87+time)*.8-.55),i*scale*.14,scale*(.86+.82*cos(i*21+time*2)),1.6+sin(i));
    }
    c.restore();
    if (!ripple || still()) return;
    const age=time-ripple.time;
    if (age>1.6) return;
    c.save();c.translate(ripple.x,ripple.y);c.scale(1,.21);
    for(let i=0;i<3;i++){
      const t=age-.16*i;
      if(t<=0) continue;
      c.strokeStyle='rgba(255,160,154,'+(.72*(1-t/1.6)**2)+')';
      c.lineWidth=2.5;
      c.beginPath();c.arc(0,0,12+t*scale*2.3,0,turn);c.stroke();
    }
    c.restore();
  }
  const wish=get('[data-wish]'), door=get('[data-door]'), hint=get('[data-hint]');
  function tally() {
    get('[data-tally]').innerHTML=sequence.map((_,i)=>`<i class="${i<lit.length?'on':''}"></i>`).join('');
    get('[data-tally]').setAttribute('aria-label',lit.length+' of 7 stars lit');
  }
  const place=(button,u,v)=>{
    button.style.left=u+'px';
    button.style.top=v+'px';
  };
  function resize(reset=false) {
    const oldW=w,oldH=h;
    w=panel.clientWidth; h=panel.clientHeight;
    if (!w || !h || (!reset && w===oldW && h===oldH)) return;
    const dpr=Math.min(2,devicePixelRatio,Math.sqrt(3200000/(w*h)));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);
    r=Math.min(w*(touch?.061:.068),h*(touch?.054:.062),56);
    sprite.width=sprite.height=Math.ceil(10*r*Math.max(1.75,dpr));
    c.imageSmoothingQuality=touch?'medium':'high';
    const rx=Math.min(w*.365,h*.51), ry=Math.min(h*.257,(h-175)*.44);
    points=buttons.map((b,i)=>{
      const a=angle(i);
      const stretch=lap?1-.2*(.5+.5*sin(3*a+lap*2.1)):1;
      const u=w*.5+cos(a)*rx*stretch, v=h*.46+sin(a)*ry*stretch;
      place(b,u,v);
      return {x:u,y:v};
    });
    trail.length=sparks.length=0;
    drag=null;
    if (touch && !reset && oldW && oldH) {
      x*=w/oldW;y*=h/oldH;
      aim(tx*w/oldW,ty*h/oldH);
    } else { x=tx=w*.5;y=ty=h*.46; }
    path.snap(x,y);rest=0;ripple=null;
    draw();
  }
  function burst(u,v,ink,n) {
    if (still()) return;
    for(let i=0;i<n;i++) {
      const a=Math.random()*turn,s=25+Math.random()*140;
      sparks.push({x:u,y:v,vx:cos(a)*s,vy:sin(a)*s-40,life:.45+Math.random()*.6,ink});
    }
    if(sparks.length>140) sparks.splice(0,sparks.length-140);
  }
  function aim(u,v) {
    const edge=r*(touch?1.9:1.15);
    tx=clamp(u,edge,w-edge);
    ty=clamp(v,touch?Math.max(78,r*3.4):r*1.6+15,h-r*1.2-(touch?86:40));
    rest=0;chaseAt=4+1.3*sin(time*2);side=tx>w*.5?-1:1;
    if (v>h*.68 && !still()) ripple={x:u,y:v,time};
  }
  function light(i) {
    const {x:u,y:v}=points[i], realm=realms[sequence[i]];
    const fresh=!lit.includes(i);
    if (fresh) {
      lit.push(i);tally();
      buttons[i].setAttribute('aria-pressed','true');
      burst(u,v,'#ffcf94',23);
    }
    // Land just inside the constellation. A selected star stays visible
    // and can be tapped again without hitting her body instead.
    const inset=touch ? Math.min(.42,(r+24)/Math.hypot(w*.5-u,h*.46-v)) : 0;
    aim(u+(w*.5-u)*inset,v+(h*.46-v)*inset);
    if (fresh && lit.length===7) {
      finish=time;
      aim(w/2,h*.46);
      joy=1.3;spin=1;
      burst(w/2,h*.46,'#ff7b98',70);
    }
    wish.hidden=true;
    door.hidden=false;
    door.href=palace+'#/realm/'+realm.id;
    door.textContent='Enter '+realm.title+' ↗';
    hint.textContent=lit.length===7?'Seven lights, one sky. Touch any star to choose a door.':realm.subtitle;
    draw();
  }
  function cuddle() {
    affection=time-lastPet<3.8?affection+1:1;
    lastPet=time;
    joy=1.25;spin=affection%2===0?1:0;rest=0;
    burst(x,y,'#ff89ab',18+Math.min(affection,3)*8);
    hint.textContent=affection===1?'♥  Again?':affection===2?'♥  ♥':'♥  ♥  ♥';
    draw();
  }
  function reset() {
    lap++;joy=spin=affection=0;
    lit.length=0;
    buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
    wish.hidden=false;door.hidden=true;
    hint.textContent='Tap a star or draw through them. Try petting PIXY.';
    tally();resize(true);
  }
  function seal() {
    c.save();
    c.translate(w*.5,h*.46);
    const radius=Math.min(w*.28,h*.25);
    c.scale(radius,radius);
    c.globalAlpha=still()?1:clamp((time-finish)*2,0,1);
    c.rotate(time*.075);
    c.strokeStyle='#ffcd99c0';c.lineWidth=1/radius;
    for(const a of [.79,.825,1,1.018]) {
      c.beginPath();c.arc(0,0,a,0,turn);c.stroke();
    }
    for(let i=0;i<7;i++) {
      c.rotate(turn/7);
      c.beginPath();c.moveTo(0,-1);
      c.bezierCurveTo(-.48,-.45,-.17,.13,0,.27);
      c.bezierCurveTo(.17,.13,.48,-.45,0,-1);
      c.stroke();
      star(c,0,-.91,.052,'#fff2c0');
      for(let j=1;j<=8;j++) {
        const a=j*turn/63;
        star(c,.91*sin(a),-.91*cos(a),.009,'#fff2c0');
      }
    }
    c.restore();
  }
  function draw(now=performance.now()) {
    cancelAnimationFrame(frame);
    if (document.hidden || life.signal.aborted) return;
    const calm=still(), dt=calm?0:clamp((now-last)/1000,0,.04);
    last=now;time+=dt;joy=Math.max(0,joy-dt);spin=Math.max(0,spin-dt*1.35);
    rest+=dt;
    const curious=!calm && !drag && !joy && lit.length<7 && !hover && !pet.matches(':focus-visible');
    const range=Math.min(w*.22,h*.245,tx-22,w-tx-22,ty-22);
    const mote=curious && range>35?chase(rest-chaseAt,range,side):null;
    const pursuit=mote?chase(rest-chaseAt-.32,range*.73,side):null;
    const space=clamp((range-12)/45,0,1);
    const freedom=touch && curious && !mote && rest<9 ? space*(lit.length?.33:1) : 0;
    float=calm?0:float+(freedom-float)*(1-Math.exp(-dt*4));
    const sway=drift(time,float*Math.min(1,r/22));
    const aimX=tx+(pursuit?.x||0)+sway.x,aimY=ty+(pursuit?.y||0)+sway.y;
    const pose=calm?path.snap(tx,ty):path.step(aimX,aimY,dt,drag?(touch?30:23):12);
    x=pose.x;y=pose.y;
    const speed=clamp(hypot(pose.vx,pose.vy)/1150,0,1);
    const ease=calm?1:1-Math.exp(-dt*11);
    bank+=(clamp(pose.vx/900,-1,1)-bank)*ease;
    tilt+=(clamp(pose.vy/1100,-1,1)-tilt)*ease;
    const sleepy=rest>10 && !drag && !calm;
    const beat=calm?0:sin(time*2.65+.37*sin(time*2.3));
    const hop=calm?0:joy>0?Math.sin(Math.PI*joy/1.3)*r*.53:0;
    const u=x+(calm?0:sin(time*1.6)*r*.13);
    const v=y+beat*r*(sleepy?.05:.14)-hop-speed*Math.min(r,y*.19);
    pet.style.transform='translate3d('+u+'px,'+v+'px,0) translate(-50%,-50%)';
    const size=r*(1-speed*.23+.12*joy);
    const px=sprite.width/2;
    brush.clearRect(0,0,sprite.width,sprite.height);
    drawPixy(brush,px,px,px/5,{
      time:calm?0:time,yaw:calm?0:bank*.68+(mote?clamp((tx+mote.x-x)/100,-.4,.4):look*.33),
      pitch:calm?0:nod*.21+tilt*.18,roll:calm?0:bank*.4+.085*beat+turn*spin*spin*(3-2*spin),
      joy:joy>.33?1:0,speed,asleep:sleepy
    });
    c.clearRect(0,0,w,h);
    c.globalCompositeOperation='lighter';
    water(u,v,size);
    if (mote) {
      glow(c,tx+mote.x,ty+mote.y,r*1.02,'#ffbe67',mote.light);
      star(c,tx+mote.x,ty+mote.y,r*.21*mote.light,'#fffac9');
    }
    for(let i=0;i<(touch?54:86);i++) {
      const a=time*.54+i*17;
      const px=w*(.5+.48*sin(i*782))+12*sin(a), py=h*(.5+.35*cos(i*79))+20*cos(a*.63);
      c.globalAlpha=.38+.35*sin(i+time*1.4);
      const color=i%3?'#ffb966':'#ff647b';
      if (!(i%3)) glow(c,px,py,11,color,.7);
      star(c,px,py,1.15+i%3*.51,color);
    }
    c.globalAlpha=1;
    if (lit.length===7) seal();
    if (lit.length>1) {
      c.beginPath();
      for(const i of lit) c.lineTo(points[i].x,points[i].y);
      if (lit.length===7) c.closePath();
      c.strokeStyle='#ff153749';c.lineWidth=4;c.stroke();
      c.strokeStyle='#ffba98ac';c.lineWidth=1;c.stroke();
    }
    points.forEach(({x,y},i)=>{
      const awake=lit.includes(i), p=1+.09*sin(i*3+time*2);
      const scale=clamp(r*.39,9,17)*p;
      glow(c,x,y,scale*3.6,awake?'#ff2644':'#ffae57',awake?.95:.54);
      c.save();c.translate(x,y);c.rotate(PI/4);
      c.strokeStyle=awake?'#ffabc6':'#ffe3a5a6';c.lineWidth=1;
      const q=scale*.91;
      c.strokeRect(-q,-q,q*2,q*2);
      c.restore();
      star(c,x,y,scale,awake?'#ffd5de':'#fff2bc');
      star(c,x,y,scale*.52,'white');
    });
    // A fine thread keeps the contact point visible even when PIXY banks
    // above the finger. The exact finger path still lights the stars.
    if (drag?.lift && drag.moved && lit.length<7) {
      const {x:fx,y:fy}=drag;
      c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(fx,v,fx,fy);
      c.lineWidth=1.6;c.strokeStyle='#ff9277b0';c.stroke();
      glow(c,fx,fy,24,'#ff2530',.82);
      star(c,fx,fy,6,'#fff0ac');
    }
    if (!calm && speed>.08) trail.push({x:u,y:v,t:time});
    while (trail.length && (calm || time-trail[0].t>.48 || trail.length>54)) trail.shift();
    for(let i=1;i<trail.length;i++){
      const a=trail[i-1],b=trail[i],life=1-(time-a.t)/.48;
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
      c.lineWidth=1+life*5;c.lineCap='round';c.strokeStyle='rgba(255,30,55,'+life*.66+')';c.stroke();
      star(c,a.x+sin(a.t*42)*13,a.y+cos(a.t*63)*14,life*3,'#ff8096');
    }
    if (calm) sparks.length=0;
    for(let i=sparks.length-1;i>=0;i--) {
      const s=sparks[i];s.life-=dt;
      if (s.life<=0) { sparks.splice(i,1);continue; }
      s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=112*dt;
      star(c,s.x,s.y,s.life*4,s.ink);
    }
    c.globalCompositeOperation='source-over';
    c.drawImage(sprite,u-size*5,v-size*5,size*10,size*10);
    if (joy>.3) {
      c.fillStyle='#ffe0e0';c.font=r*.68+'px Georgia';c.textAlign='center';
      c.fillText('♥',u,v-r*(2.7-joy*.6));
    }
    if (!calm) frame=requestAnimationFrame(draw);
    else joy=spin=0;
  }

  const sky=get('.pixy-sky');
  // Pointer capture keeps a continuous stroke across the separate keyboard buttons.
  on(sky,'pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    sky.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,pet:e.target===pet,moved:false,
      id:e.pointerId,lift:e.pointerType==='touch'?Math.max(52,r*2.45):0};
  });
  on(sky,'pointermove',e=>{
    const u=e.clientX,v=e.clientY;
    if (hypot(u-x,v-y)<r*2.4) rest=0;
    look=clamp((u-x)/160,-1,1);nod=clamp((v-y)/145,-1,1);
    if (drag?.id!==e.pointerId || !sky.hasPointerCapture(e.pointerId)) return;
    if (!drag.moved && hypot(u-drag.x,v-drag.y)<5) return;
    drag.moved=true;
    // Test the swept segment too, so a fast stroke cannot skip a star.
    const du=u-drag.x,dv=v-drag.y;
    const hits=[];
    points.forEach((p,i)=>{
      if (lit.includes(i)) return;
      const t=clamp(((p.x-drag.x)*du+(p.y-drag.y)*dv)/(du*du+dv*dv||1),0,1);
      if(hypot(p.x-drag.x-du*t,p.y-drag.y-dv*t)<28) hits.push({i,t});
    });
    drag.x=u;drag.y=v;
    for (const hit of hits.sort((a,b)=>a.t-b.t)) light(hit.i);
    if (hits.length && lit.length===7) drag.sealed=true;
    if (!drag.sealed) aim(u,v-drag.lift);
    if(still()) draw();
  });
  on(sky,'pointerup',e=>{
    if (drag?.id!==e.pointerId) return;
    const u=e.clientX,v=e.clientY;
    const i=points.findIndex(p=>hypot(p.x-u,p.y-v)<30);
    if (!drag.moved) {
      if (i>=0 && (!drag.pet || !lit.includes(i))) light(i);
      else if(drag.pet) cuddle();
      else {aim(u,v);burst(u,v,'#ff6979',12);draw();}
    }
    drag=null;
    if (still()) draw();
  });
  function cancel(e) {
    if (drag?.id!==e.pointerId) return;
    drag=null;
    if (still()) draw();
  }
  on(sky,'lostpointercapture',cancel);
  on(sky,'pointercancel',cancel);
  on(pet,'pointerenter',e=>{hover=e.pointerType==='mouse';});
  on(pet,'pointerleave',()=>{hover=false;});
  buttons.forEach((b,i)=>on(b,'click',e=>{if (!e.detail) light(i);}));
  on(pet,'click',e=>{if (!e.detail) cuddle();});
  on(get('[data-reset]'),'click',reset);
  on(window,'resize',()=>resize());
  on(document,'visibilitychange',()=>draw());
  on(document,'pixy-motion',()=>draw());
  tally();resize();
  return ()=>{life.abort();cancelAnimationFrame(frame);};
}
