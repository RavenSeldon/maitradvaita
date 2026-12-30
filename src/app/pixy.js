import {places} from './pixy-memory.js';
import {drift, coast, flight as trajectory} from './pixy-flight.js';
import {scout} from './pixy-scout.js';
import { drawPixy, clamp } from './pixy-form.js';
import { mountGrove } from './pixy-grove.js';

const palace = new URL('../../',import.meta.url);
const touch=matchMedia('(pointer:coarse)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let override, streetStill=false;
try { streetStill=localStorage.getItem('palace-still')==='true'; } catch { /* optional */ }
function still() {
  if (override!=null && !reduced.matches) return override;
  if (reduced.matches || document.body.classList.contains('still')) return true;
  return !document.body.dataset.screen && streetStill;
}

// Use only doors offered in this rendering of the room. Never reveal a record
// hidden by the reader's filters, or pick a link from PIXY's own dialog.
function doors() {
  const room = document.querySelector('#main') || document.body;
  const seen = new Set([location.href]);
  return [...room.querySelectorAll('a[href]')].filter(a=>{
    if (a.closest('dialog,[hidden],[aria-hidden=true],[inert],.interior-guide') ||
        !a.getClientRects().length || getComputedStyle(a).visibility==='hidden' ||
        a.origin!==location.origin || seen.has(a.href) ||
        !(a.hash.startsWith('#/') || a.pathname.includes('/xi/'))) return false;
    seen.add(a.href);
    return true;
  }).sort((a,b)=>priority(a)-priority(b));
}
function priority(a) {
  if (a.matches('.breadcrumb,[href="#/"]')) return 2;
  return a.matches('.realm-system-entry,.room-turn a,.realm-chamber-door,.echo-door,.realm-star,.realm-ribbon a,.chamber-rooms-nav a') ? 0 : 1;
}

export function createGuide(rest) {
  const pet=document.createElement('button');
  pet.id='pixy';
  pet.type='button';
  pet.lang='en';
  pet.translate=false;
  pet.setAttribute('aria-label','PIXY · Firefly guide');
  pet.setAttribute('aria-haspopup','dialog');
  pet.title='PIXY · Tap for a door, drag to move';
  pet.innerHTML='<canvas width="264" height="264" aria-hidden="true"></canvas>';
  const c=pet.firstChild.getContext('2d');
  const panel=document.createElement('dialog');
  panel.id='pixy-panel';
  panel.lang='en';
  panel.translate=false;
  panel.setAttribute('aria-label','PIXY · Firefly guide');
  const marker=()=>document.getElementById('reading-firefly');
  let life, frame, flight, pointer, target, choice, index, book, last=0, t=0;
  let x=0, y=0, dx=0, dy=0, yaw=0, mood=0, pitch=0;
  const path=trajectory();
  let turn=0, circle=0, look=0, gaze=0, bank=0, reach=0, ceiling=40, floor=0;
  let blockedClick=false, hover=false, scrolling=false, settle, departing;
  function bounds() {
    const dock=document.querySelector('.wayfinder')?.getBoundingClientRect();
    floor=touch.matches && dock?.height && dock.top>132 ? dock.top-34 : innerHeight-44;
    ceiling=touch.matches ? Math.min(floor-60,innerHeight>540?110:74) : 40;
  }
  // Cache the boundaries outside the animation loop. Safari changes the
  // viewport height as its bars collapse. Keep the current perch during it.
  function resize() {
    bounds();
    if (target || marker()) perch(target || marker());
    else land(dx,dy);
  }
  function react(streak) {
    if (streak<2 || still()) return;
    pet.dataset.reply=streak===2?'loop':'tumble';
    mood=1.1;
    circle=streak===2?1:0;
    turn=streak>2?1:0;
  }
  function remember() {
    const here=book?.current();
    return here && places.remember(here.href,book.position());
  }
  function memory() {
    const toggle=panel.querySelector('[data-memory]');
    if (!toggle) return;
    const enabled=places.enabled();
    toggle.setAttribute('aria-checked',String(enabled));
    toggle.setAttribute('aria-label','Remember my places on this device. Turning off erases saved places.');
    toggle.textContent=enabled?'Forget my places':'Remember my places';
    const list=panel.querySelector('[data-recent]');
    list.replaceChildren();
    for (const stop of book.recent()) {
      if (stop.href===book.current()?.href) continue;
      const link=document.createElement('a');
      link.href=stop.href;
      link.textContent=stop.label+' ↗';
      list.append(link);
    }
    const status=panel.querySelector('[data-storage]');
    status.textContent=enabled?'On this device · up to seven rooms and marked lines. Forgetting turns this off and erases them.':
      'Save up to seven rooms and marked lines in this browser. PIXY will return when you step inside.';
  }
  const on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:life.signal});
  function clearDoor() {
    target?.classList.remove('pixy-found');
    target=null;
  }
  function land(u,v,reading=false) {
    const wasReading=pet.classList.contains('pixy-reading');
    pet.classList.toggle('pixy-reading',reading);
    if (reading) turn=circle=mood=0;
    dx=clamp(u,reading?12:30,innerWidth-(reading?12:30));
    dy=reading?clamp(v,12,innerHeight-44):clamp(v,ceiling,floor);
    if (still() || reading || wasReading) draw();
  }
  function perch(el) {
    const b=el?.getBoundingClientRect();
    if (!b || b.bottom<20 || b.top>innerHeight-20) return land(innerWidth-48, Math.max(ceiling+34, innerHeight*.31));
    // Become the margin light itself on narrow pages. Leave the text selectable.
    if (el===marker()) {
      const left=b.left>=24 || b.left>=innerWidth-b.right;
      return land(left?b.left-15:b.right+15,b.top+b.height/2,true);
    }
    if (b.left>62) land(b.left-34,b.top+b.height/2);
    else if (innerWidth-b.right>62) land(b.right+34,b.top+b.height/2);
    else land(clamp(b.right-12,40,innerWidth-40),b.top>85?b.top:b.bottom);
  }
  function guideTo(el) {
    clearDoor();
    if (!el?.isConnected) return;
    target=el;
    el.classList.add('pixy-found');
    el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    el.focus({preventScroll:true});
    perch(el);
    mood=.65;
  }
  function draw(now=performance.now()) {
    cancelAnimationFrame(frame);
    if (document.hidden || !pet.isConnected || flight) return;
    const reading=pet.classList.contains('pixy-reading') && !panel.open;
    const quiet=still() || reading;
    const portrait=panel.open && panel.querySelector('[data-portrait]');
    const dt=quiet?0:clamp((now-last)/1000,0,.05);
    last=now;
    t+=dt;
    mood=Math.max(0,mood-dt);
    if (!mood) delete pet.dataset.reply;
    circle=Math.max(0,circle-dt);
    turn=Math.max(0,turn-1.22*dt);
    const called=pet.dataset.scout==='called';
    const waiting=pet.dataset.scout==='found';
    const held=pointer?.drag;
    const active=!quiet && !portrait && !held && !pointer && !hover && !scrolling && !turn && !circle;
    const free=active && !waiting && !called && !target && !marker() &&
      ['realm','systems','chambers'].includes(document.body.dataset.screen);
    const room=Math.max(0,Math.min(1,(dx-24)/25,(innerWidth-dx-24)/25,(dy-ceiling+4)/20,(floor-dy+4)/20));
    const amplitude=active?room*(free?1:.24):0;
    reach=quiet?0:reach+(amplitude-reach)*(1-Math.exp(-dt*5));
    const wander=drift(t,reach);
    const phase=circle*Math.PI*2;
    const loop=Math.sin(phase/2)*Math.max(0,Math.min(36,dx-16,innerWidth-dx-16,dy-12,innerHeight-dy-12));
    const {x:u,y:v,vx,vy}=quiet?path.snap(dx,dy):path.step(
      dx+wander.x+loop*Math.cos(phase),dy+wander.y+loop*Math.sin(phase),dt,
      held?33:called?15:10);
    x=u;y=v;
    bank=quiet?0:bank+(Math.tanh(vx/730)-bank)*(1-Math.exp(-dt*16));
    const tilt=quiet?0:Math.sin(t*2.1+.33*Math.sin(t*3.4));
    const arc=Math.min(30,bank*bank*35,Math.max(0,y-ceiling));
    look+=(yaw-look)*(1-Math.exp(-dt*9));
    gaze+=(pitch-gaze)*(1-Math.exp(-dt*9));
    if (!portrait) {
      pet.style.transform='translate3d('+(x-24)+'px,'+(y-24+tilt*2-arc)+'px,0)';
      c.clearRect(0,0,264,264);
      drawPixy(c,132,132,29,{time:quiet?0:t,yaw:quiet?0:bank*.55+look*(waiting?.62:.29),
        pitch:quiet?0:gaze*.21+Math.tanh(vy/700)*.15,
        roll:quiet?0:bank*.28+(waiting?.2:.08)*tilt+Math.PI*2*turn*turn*(3-2*turn),
        speed:Math.abs(bank),joy:mood>.3?1:0,small:true});
    } else {
      const brush=portrait.getContext('2d');
      brush.clearRect(0,0,600,320);
      drawPixy(brush,300,196+tilt*6,59,{time:t,yaw:quiet?0:look*.42,pitch:quiet?0:gaze*.2,roll:tilt*.08,joy:mood>.3?1:0});
    }
    if (!quiet) frame=requestAnimationFrame(draw);
    else mood=circle=turn=0;
  }
  function closePanel() {
    const reading=panel.open && pet.classList.contains('pixy-reading');
    panel.close();
    if (reading) document.getElementById('main')?.focus({preventScroll:true});
    flight?.();
    flight=null;
    panel.replaceChildren();
    panel.className='';
    draw();
  }
  function motion() {
    const toggle=panel.querySelector('[data-motion]');
    if (!toggle) return;
    toggle.hidden=reduced.matches;
    toggle.dataset.asleep=String(still());
    toggle.textContent=still()?'Wake wings':'Still wings';
    const hint=panel.querySelector('.pixy-tip');
    if (hint) {
      hint.hidden=reduced.matches;
      hint.textContent=touch.matches ? (still()?'Wake my wings to fly with me.':'Drag me to fly. Tap open space twice for a loop.') : still()?'Wake my wings to explore together.':'Tap open space to call me. Tap twice for a little mischief.';
    }
    document.dispatchEvent(new Event('pixy-motion'));
    draw();
  }
  function grove() {
    panel.className='pixy-grove';
    if (!panel.open) panel.showModal();
    flight=mountGrove(panel,still,palace);
    motion();
    panel.focus({preventScroll:true});
  }
  function invite() {
    if (panel.open) return;
    const options=doors();
    choice=options.length ? options[index%options.length] : null;
    panel.innerHTML=`<button type="button" data-close aria-label="Close" autofocus>×</button>
      <div class="pixy-cover"><button type="button" class="pixy-portrait" aria-label="Pet PIXY"><canvas data-portrait width="600" height="320" aria-hidden="true"></canvas></button>
      <h2>PIXY</h2><p>The red thread’s firefly</p></div>
      <div class="pixy-menu">
      ${document.getElementById('main') && !document.body.matches('.dojo-active,.encounter-active') && !marker() ? '<div class="pixy-tip"></div>' : ''}
      <div class="pixy-options">
        ${choice?'<button type="button" data-lead>Show me a door <span>↗</span></button>':''}
        ${marker()?'<button type="button" data-line>Find my line <span>↶</span></button>':''}
        <button type="button" data-play>Play in the grove <span>✦</span></button>
        <a href="${palace}#/systems">Palace map <span>◎</span></a>
      </div>
      ${book?'<details data-places><summary>My places</summary><div data-recent></div><div data-storage role="status"></div><button type="button" role="switch" data-memory></button></details>':''}
      </div>
      <div class="pixy-switches"><button type="button" data-motion></button><button type="button" data-rest>Let PIXY rest</button></div>`;
    memory();
    panel.showModal();
    panel.scrollTop=0;
    panel.querySelector('.pixy-menu').scrollTop=0;
    motion();
  }
  function greet() {
    const b=marker().getBoundingClientRect();
    if (b.top<30 || b.bottom>innerHeight-60) return;
    pet.firstChild.getAnimations().forEach(a=>a.cancel());
    const ring=pet.firstChild.animate([
      {transform:'translate(-50%,-50%)'},
      {transform:'translate(-50%,-50%) rotate(180deg) translateY(-7px) rotate(-180deg)',offset:.5},
      {transform:'translate(-50%,-50%) rotate(360deg) translateY(0) rotate(-360deg)'}
    ],{duration:980,easing:'ease-in-out'});
    const cancel=()=>ring.cancel();
    const until=new AbortController();
    for (const [el,name] of [[life.signal,'abort'],[document,'palace-still-change'],[reduced,'change'],[document,'palace-firefly-mark']])
      el.addEventListener(name,cancel,{once:true,signal:until.signal});
    ring.finished.then(()=>until.abort(),()=>until.abort());
  }
  function hide() {
    departing=touch.matches && pet.isConnected && !pet.classList.contains('pixy-reading') &&
      document.body.dataset.screen!=='cosmos' ? {x,y} : null;
    life?.abort();
    clearDoor();
    closePanel();
    cancelAnimationFrame(frame);
    pet.remove();
    panel.remove();
    clearTimeout(settle);
    pointer=null;
    scrolling=hover=blockedClick=false;
    bank=reach=0;
    mood=turn=circle=look=gaze=yaw=pitch=0;
  }
  function show(action,reading) {
    book=reading;
    if (!pet.isConnected) {
      life=new AbortController();
      document.body.append(pet,panel);
      index=0;
      bounds();
      // A route change is one flight. Don't teleport back to the centre
      // of the next page when the palace rebuilds its contents.
      const from=action==='visit' && departing;
      x=from?clamp(from.x,30,innerWidth-30):innerWidth*.5;
      y=from?clamp(from.y,ceiling,floor):innerHeight*.5;
      departing=null;
      path.snap(x,y);
      const restored=book?.restore();
      if (book) remember();
      perch(marker());
      if(restored && !still() && marker() && action==='visit') greet();
      scout({pet,panel,still,marker,doors,land,perch,signal:life.signal,on,react,clearDoor,hover:()=>hover,
        history:book?.recent().map(stop=>stop.href) || [],explicit:()=>!!target});
      on(reduced,'change',()=>{override=undefined;motion();draw();});
      on(document,'visibilitychange',()=>draw());
      // The router also broadcasts the same value when rebuilding a room.
      let previous=document.body.classList.contains('still');
      on(document,'palace-still-change',e=>{
        if (e.detail!==previous) {override=undefined;previous=e.detail;motion();draw();}
      });
      on(document,'palace-firefly-clear',()=>perch(target));
      on(document,'palace-firefly-mark',()=>{clearDoor();perch(marker());remember();});
      on(document,'palace-firefly-align',()=>{ if (pet.classList.contains('pixy-reading')) perch(marker()); });
      on(window,'resize',resize);
      on(window,'scroll',()=>{
        if (target || marker()) return perch(target||marker());
        if (!touch.matches || panel.open || pointer || still()) return;
        if (!scrolling) {
          scrolling=true;
          land(dx<innerWidth/2?32:innerWidth-32,dy);
        }
        clearTimeout(settle);
        settle=setTimeout(()=>{scrolling=false;resize();},380);
      },{passive:true});
      on(document,'pointermove',e=>{
        if (e.pointerType==='touch' && !panel.open) return;
        yaw=clamp((e.clientX-(panel.open?innerWidth/2:x))/180,-1,1);
        pitch=clamp((e.clientY-(panel.open?innerHeight/2:y))/200,-1,1);
      },{passive:true});
      on(document,'focusin',e=>{
        if (!panel.open && e.target.matches('#main a:focus-visible')) perch(e.target);
      });
      on(pet,'pointerenter',e=>{hover=e.pointerType==='mouse';});
      on(pet,'pointerleave',()=>{hover=false;});
      on(pet,'pointerdown',e=>{
        if (!e.isPrimary || e.button!==0) return;
        pet.setPointerCapture(e.pointerId);
        blockedClick=false;
        pointer={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,vx:0,vy:0,drag:false};
      });
      on(pet,'pointermove',e=>{
        if (pointer?.id!==e.pointerId) return;
        const u=e.clientX,v=e.clientY;
        const du=u-pointer.x,dv=v-pointer.y;
        if (!pointer.drag && Math.hypot(du,dv)<7) return;
        if (!pointer.drag) {
          pointer.drag=blockedClick=true;
          turn=circle=0;
          clearDoor();
        }
        const ms=Math.max(4,e.timeStamp-pointer.time);
        const blend=1-Math.exp(-ms/42);
        pointer.vx+=(du*1000/ms-pointer.vx)*blend;
        pointer.vy+=(dv*1000/ms-pointer.vy)*blend;
        pointer.x=u;pointer.y=v;pointer.time=e.timeStamp;
        const lift=e.pointerType==='touch'?Math.min(56,Math.max(0,v-ceiling)):0;
        land(u,v-lift);
      });
      function release(e) {
        if (pointer?.id!==e.pointerId) return;
        if (pointer.drag && e.type==='pointerup') {
          const kick=coast(pointer.vx,pointer.vy,e.timeStamp-pointer.time);
          mood=.7;
          if (!still()) land(dx+kick.x,dy+kick.y);
        }
        pointer=null;
      }
      for (const type of ['pointerup','pointercancel','lostpointercapture']) on(pet,type,release);
      on(pet,'click',e=>{
        if (!e.detail || !blockedClick) invite();
        blockedClick=false;
      });
      for (const el of [pet,panel]) on(el,'keydown',e=>e.stopPropagation());
      on(panel,'cancel',e=>{e.preventDefault();closePanel();});
      on(panel,'click',e=>{
        const hit=selector=>e.target.closest(selector);
        if (hit('[data-places] summary')) {
          requestAnimationFrame(()=>panel.querySelector('[data-places][open]')?.scrollIntoView({block:'nearest',behavior:'instant'}));
          return;
        }
        if (hit('[data-motion]')) {override=!still();motion();return;}
        if (hit('[data-play]')) return grove();
        if (hit('.pixy-portrait')) {mood=1;draw();return;}
        if (hit('[data-memory]')) {
          const ok=places.enabled()?places.forget():places.enable();
          const saved=ok && (!places.enabled() || !book.current() || remember());
          memory();
          if(!saved) panel.querySelector('[data-storage]').textContent='Browser storage is unavailable. The change could not be saved.';
          return;
        }
        if (hit('[data-rest]')) { rest(); return; }
        if (hit('[data-lead]')) { index++;closePanel();guideTo(choice);return; }
        if (hit('[data-line]')) {
          closePanel();marker()?.scrollIntoView({block:'center',behavior:'instant'});
          clearDoor();perch(marker());if (marker() && !still()) greet();return;
        }
        if (hit('[data-close],a')) return closePanel();
        if (e.target===panel) {
          const b=panel.getBoundingClientRect();
          if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) closePanel();
        }
      });
      draw();
    }
    if (action==='guide') invite();
    if (action==='grove' && !flight) grove();
  }
  return {show,hide};
}
