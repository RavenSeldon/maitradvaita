import { drawPixy, clamp } from './pixy-form.js';
import { mountGrove } from './pixy-grove.js';

const palace = new URL('../../',import.meta.url);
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
  let life, frame, flight, pointer, target, choice, index, hover, last=0, t=0;
  let x=0, y=0, dx=0, dy=0, yaw=0, mood=0, pitch=0;
  const on=(el,event,fn,options={})=>el.addEventListener(event,fn,{...options,signal:life.signal});
  function clearDoor() {
    target?.classList.remove('pixy-found');
    target=null;
  }
  function land(u,v,reading=false) {
    pet.classList.toggle('pixy-reading',reading);
    dx=clamp(u,reading?12:30,innerWidth-(reading?12:30));
    dy=clamp(v,reading?12:40,innerHeight-44);
    if (still()) draw();
  }
  function perch(el) {
    const b=el?.getBoundingClientRect();
    if (!b || b.bottom<20 || b.top>innerHeight-20) return land(innerWidth-48,innerHeight*.31);
    // Become the margin light itself on narrow pages. Leave the text selectable.
    if (el===marker()) {
      const left=b.left>=24 || b.left>=innerWidth-b.right;
      return land(left?b.left-15:b.right+15,b.top+b.height/2,true);
    }
    if (b.left>62) land(b.left-34,b.top+b.height/2);
    else if (innerWidth-b.right>62) land(b.right+34,b.top+b.height/2);
    else land(clamp(b.right,30,innerWidth-30),b.top>85?b.top-16:b.bottom+16);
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
    const quiet=still();
    if (!quiet && now-last<1000/40) { frame=requestAnimationFrame(draw);return; }
    const dt=quiet?0:clamp((now-last)/1000,0,.05);
    last=now;
    t+=dt;
    mood=Math.max(0,mood-dt);
    const bank=clamp((dx-x)/160,-1,1);
    const ease=quiet?1:1-Math.exp(-dt*9);
    x+=(dx-x)*ease;
    y+=(dy-y)*ease;
    const tilt=quiet || pet.classList.contains('pixy-reading')?0:Math.sin(t*2.1);
    pet.style.transform='translate3d('+Math.round(x-24)+'px,'+Math.round(y-24+tilt*3)+'px,0)';
    c.clearRect(0,0,264,264);
    drawPixy(c,132,132,29,{time:quiet?0:t,yaw:quiet?0:bank*.72+yaw*.33,pitch:quiet?0:pitch*.23,
      roll:quiet?0:bank*.3+.08*tilt,joy:mood>.3?1:0});
    const portrait=panel.open && panel.querySelector('[data-portrait]');
    if (portrait) {
      const brush=portrait.getContext('2d');
      brush.clearRect(0,0,600,320);
      drawPixy(brush,300,196+tilt*6,59,{time:t,yaw:quiet?0:yaw*.42,pitch:quiet?0:pitch*.2,roll:tilt*.08,joy:mood>.3?1:0});
    }
    if (!quiet) frame=requestAnimationFrame(draw);
    else mood=0;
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
    toggle.textContent=still()?'Wake wings':'Still wings';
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
      <canvas data-portrait width="600" height="320" aria-hidden="true"></canvas>
      <h2>PIXY</h2><p>The red thread’s firefly</p>
      <div class="pixy-options">
        ${choice?'<button type="button" data-lead>Show me a door <span>↗</span></button>':''}
        ${marker()?'<button type="button" data-line>Find my line <span>↶</span></button>':''}
        <button type="button" data-play>Play in the grove <span>✦</span></button>
        <a href="${palace}#/systems">Palace map <span>◎</span></a>
      </div>
      <button type="button" data-motion></button><button type="button" data-rest>Let PIXY rest</button>`;
    panel.showModal();
    motion();
  }
  function hide() {
    clearTimeout(hover);
    life?.abort();
    clearDoor();
    closePanel();
    cancelAnimationFrame(frame);
    pet.remove();
    panel.remove();
    pointer=null;
  }
  function show(action) {
    if (!pet.isConnected) {
      life=new AbortController();
      document.body.append(pet,panel);
      index=0;
      x=innerWidth*.5;
      y=innerHeight*.5;
      perch(marker());
      on(reduced,'change',()=>{override=undefined;motion();draw();});
      on(document,'visibilitychange',()=>draw());
      // The router also broadcasts the same value when rebuilding a room.
      let previous=document.body.classList.contains('still');
      on(document,'palace-still-change',e=>{
        if (e.detail!==previous) {override=undefined;previous=e.detail;motion();draw();}
      });
      on(document,'palace-firefly-clear',()=>perch(target));
      on(document,'palace-firefly-mark',()=>{clearDoor();perch(marker());});
      on(document,'palace-firefly-align',()=>{ if (pet.classList.contains('pixy-reading')) perch(marker()); });
      on(window,'resize',()=>perch(target||marker()));
      on(window,'scroll',()=>{if (target || marker()) perch(target||marker());},{passive:true});
      on(document,'pointermove',e=>{
        yaw=clamp((e.clientX-(panel.open?innerWidth/2:x))/180,-1,1);
        pitch=clamp((e.clientY-(panel.open?innerHeight/2:y))/200,-1,1);
      },{passive:true});
      // Wait for interest before flitting to a doorway. A drag or a reading
      // mark wins over hover, so the guide never chases a passing pointer.
      on(document,'pointerover',e=>{
        clearTimeout(hover);
        if (e.pointerType!=='mouse' || pointer || panel.open || target || marker() || still()) return;
        const link=e.target.closest('#main a[href]');
        if (!link || link.origin!==location.origin) return;
        hover=setTimeout(()=>{
          if (link.isConnected && link.matches(':hover') && !still() && !marker() && !panel.open) perch(link);
        },420);
      });
      on(document,'focusin',e=>{
        if (!panel.open && e.target.matches('#main a:focus-visible')) perch(e.target);
      });
      on(pet,'pointerdown',e=>{
        if (!e.isPrimary || e.button!==0) return;
        pet.setPointerCapture(e.pointerId);
        pointer={x:e.clientX,y:e.clientY,drag:false};
      });
      on(pet,'pointermove',e=>{
        if (!pointer || !pet.hasPointerCapture(e.pointerId)) return;
        if (Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>6) pointer.drag=true;
        if (pointer.drag) { clearDoor(); land(e.clientX,e.clientY); }
      });
      on(pet,'pointercancel',()=>{pointer=null;});
      on(pet,'pointerup',()=>{if(pointer?.drag) mood=.8;});
      on(pet,'click',e=>{ if (!e.detail || !pointer?.drag) invite(); pointer=null; });
      for (const el of [pet,panel]) on(el,'keydown',e=>e.stopPropagation());
      on(panel,'cancel',e=>{e.preventDefault();closePanel();});
      on(panel,'click',e=>{
        const hit=selector=>e.target.closest(selector);
        if (hit('[data-motion]')) {override=!still();motion();return;}
        if (hit('[data-play]')) return grove();
        if (hit('[data-portrait]')) {mood=1;draw();return;}
        if (hit('[data-rest]')) { rest(); return; }
        if (hit('[data-lead]')) { index++;closePanel();guideTo(choice);return; }
        if (hit('[data-line]')) { closePanel();marker()?.scrollIntoView({block:'center',behavior:'instant'});clearDoor();perch(marker());return; }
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
