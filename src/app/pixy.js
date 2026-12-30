import {mobileGuide} from './pixy-mobile.js?v=drift';
import {current,margin} from './pixy-current.js';
import {places} from './pixy-memory.js';
import {drift, coast, pursuit, flicker, flight as trajectory} from './pixy-flight.js';
import {scout} from './pixy-scout.js?v=kindred';
import {discoveries,watchDoor,thankYou} from './pixy-discovery.js';
import { drawPixy, clamp } from './pixy-form.js';
import { mountGrove } from './pixy-grove.js';

const palace = new URL('../../',import.meta.url);
const touch=matchMedia('(pointer:coarse)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let override, streetStill=false;
try { streetStill=localStorage.getItem('palace-still')==='true'; } catch { /* optional */ }
function palaceStill() {
  if (override!=null && !reduced.matches) return override;
  if (reduced.matches || document.body.classList.contains('still')) return true;
  return !document.body.dataset.screen && streetStill;
}

// Use only doors offered in this rendering of the room. Never reveal a record
// hidden by the reader's filters, or pick a link from PIXY's own dialog.
function doors(rank) {
  const room = document.querySelector('#main') || document.body;
  const seen = new Set([location.href]);
  return [...room.querySelectorAll('a[href]')].filter(a=>{
    if (a.closest('dialog,[hidden],[aria-hidden=true],[inert],.interior-guide') ||
        !a.getClientRects().length || getComputedStyle(a).visibility==='hidden' ||
        a.origin!==location.origin || seen.has(a.href) ||
        !(a.hash.startsWith('#/') || a.pathname.includes('/xi/'))) return false;
    seen.add(a.href);
    return true;
  }).sort((a,b)=>priority(a)-priority(b) || (rank?rank(a.hash)-rank(b.hash):0));
}
function priority(a) {
  if (a.matches('.breadcrumb,[href="#/"]')) return 2;
  return a.matches('.trace-record-link,.realm-system-entry,.room-turn a,.realm-chamber-door,.echo-door,.realm-star,.realm-ribbon a,.chamber-rooms-nav a') ? 0 : 1;
}

export function createGuide(rest,follow=()=>{}) {
  const pet=document.createElement('button');
  pet.id='pixy';
  pet.type='button';
  pet.lang='en';
  pet.translate=false;
  pet.setAttribute('aria-label','PIXY · Firefly guide');
  pet.setAttribute('aria-haspopup','dialog');
  pet.title='PIXY · Tap for a door, hold to pet, drag to move';
  pet.innerHTML='<canvas width="264" height="264" aria-hidden="true"></canvas>';
  const mote=document.createElement('i');
  mote.className='pixy-mote';
  mote.setAttribute('aria-hidden','true');
  pet.append(mote);
  const c=pet.firstChild.getContext('2d');
  const panel=document.createElement('dialog');
  panel.id='pixy-panel';
  panel.lang='en';
  panel.translate=false;
  panel.setAttribute('aria-label','PIXY · Firefly guide');
  const marker=()=>document.getElementById('reading-firefly');
  let life, frame, flight, pointer, target, choice, index, book, last=0, t=0;
  let x=0, y=0, dx=0, dy=0, yaw=0, mood=0, pitch=0;
  const path=trajectory(), stream=current(), shared=discoveries();
  let swaying=true, afloat=false, scrollAt=0, paintedAt=0;
  let turn=0, circle=0, look=0, gaze=0, bank=0, reach=0, ceiling=40, floor=0;
  let blockedClick=false, hover=false, mobile, trip, hold;
  let affection=0, attention=0, watchX=0, watchY=0;
  let lastCuddle=-Infinity, lean=0, stopNuzzle;
  function cuddle() {
    const now=performance.now();
    const again=now-lastCuddle<7000 && y>70 && !marker();
    lastCuddle=again?-Infinity:now;
    lean=clamp((pointer.x-x)/17,-1,1);
    mood=1.3;
    affection=1.05;
    pet.dataset.reply=again?'nuzzle':'cuddle';
    if (again) stopNuzzle=thankYou(pet,'heart',life.signal,x);
    draw();
  }
  // "Fly with me" grants movement only for this play session. Keep the
  // visitor's palace / wing setting intact when she perches.
  const still=()=>mobile?.playing() ? reduced.matches : palaceStill();
  function bounds() {
    const dock=document.querySelector('.wayfinder')?.getBoundingClientRect();
    floor=touch.matches && dock?.height && dock.top>132 ? dock.top-34 : innerHeight-44;
    ceiling=touch.matches ? Math.min(floor-60,innerHeight>540?110:74) : 40;
  }
  // Cache the boundaries outside the animation loop. Safari changes the
  // viewport height as its bars collapse. Keep the current perch during it.
  function resize() {
    if (mobile?.perched()) return park('resize');
    bounds();
    if (mobile) {
      if (!mobile.playing()) return;
      land(dx,dy);
      if (x>innerWidth-24 || y>floor) path.snap(dx,dy);
    } else if (target || marker()) perch(target || marker());
    else land(dx,dy);
  }
  function react(streak) {
    mobile?.renew();
    if (still()) return;
    if (streak===1) {mood=.54;return;}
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
    trip=null;
    const wasReading=pet.classList.contains('pixy-reading');
    pet.classList.toggle('pixy-reading',reading);
    if (reading) turn=circle=mood=0;
    dx=clamp(u,reading?12:30,innerWidth-(reading?12:30));
    dy=reading?clamp(v,12,innerHeight-44):clamp(v,ceiling,floor);
    if (still() || reading || wasReading) draw();
  }
  function safe([u,v]) {
    if (u<32 || u>innerWidth-32 || v<ceiling || v>floor) return false;
    for (const x of [u-23,u,u+23]) for (const y of [v-23,v,v+23]) {
      const here=document.elementsFromPoint(x,y).find(node=>!pet.contains(node));
      if (here?.closest('a,button,summary,input,textarea,select,[role=button],[contenteditable]')) return false;
    }
    return true;
  }
  // Carry the last flight position into a slow approach. Only inspect the
  // page when choosing a perch, never for every frame of a moving document.
  function park(reason,launchY) {
    const place=reason==='place';
    const glide=reason==='glide' || reason==='swipe';
    const moving=swaying && !reduced.matches && !document.hidden && !panel.open;
    if (reason==='scroll' && (afloat || !moving)) return;
    if (reason!=='scroll') {
      bounds();
      const right=innerWidth-35;
      const anchor=glide?x:(!place && dx===35?35:right);
      const height=place?ceiling+(floor-ceiling)*.55:glide?y:dy;
      const sameSide=anchor<innerWidth/2?35:right;
      // Gaps seen halfway through a swipe will be gone by the time she arrives.
      [dx,dy]=reason==='swipe'?[sameSide,clamp(height,ceiling,floor)]:
        margin(innerWidth,ceiling,floor,anchor,height,safe);
    }
    if (place || glide) {
      trip=null;
      turn=circle=mood=affection=bank=reach=0;
      mote.style.opacity=0;
      afloat=false;
    }
    if (moving) pet.dataset.sway='on';
    else delete pet.dataset.sway;
    const outside=x>innerWidth-24 || y>innerHeight-24;
    if (place || reason==='restore' || !moving || outside) {
      afloat=false;
      x=dx;y=dy;
      scrollAt=scrollY;
      paintPerch(0,0,0);
      return;
    }
    if (afloat || (reason!=='scroll' && !glide && x===dx && y===dy)) return;
    stream.reset(x,y);
    if (reason==='swipe') scrollAt=launchY;
    else if (reason!=='scroll') scrollAt=scrollY;
    paintedAt=0;
    last=performance.now();
    afloat=true;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(draw);
  }
  function paintPerch(pull,vx,vy) {
    pet.style.transform='translate3d('+(x-24)+'px,'+(y-24)+'px,0)';
    const side=dx<innerWidth/2?-1:1;
    const lean=Math.tanh(vx/420);
    const speed=Math.min(1,Math.hypot(vx,vy)/320);
    pet.style.setProperty('--wake-x',-12*lean+'px');
    pet.style.setProperty('--wake-y',-14*Math.tanh(vy/270)+'px');
    c.clearRect(0,0,264,264);
    drawPixy(c,132,132,29,{time:t*.52,small:true,speed,
      yaw:lean*.5-side*.22,pitch:-pull*.23,roll:lean*.32-side*(.08+.24*pull)});
  }
  function float(now) {
    if (!afloat) return;
    const dt=clamp((now-last)/1000,.001,.05);
    last=now;t+=dt;
    const pos=stream.step(dx,dy,dx<innerWidth/2?-1:1,ceiling,floor,scrollY-scrollAt,dt);
    scrollAt=scrollY;
    x=pos.done?dx:clamp(pos.x,26,innerWidth-26);
    y=pos.done?dy:clamp(pos.y,ceiling,floor);
    afloat=!pos.done;
    // Subpixel translation at display rate, wings at most 30 fps. Once
    // she settles only the compositor animates the light and idle hover.
    if (!afloat || now-paintedAt>=32) {
      paintPerch(pos.pull,pos.vx,pos.vy);
      paintedAt=now;
    } else pet.style.transform='translate3d('+(x-24)+'px,'+(y-24)+'px,0)';
    if (afloat) frame=requestAnimationFrame(draw);
  }
  function perch(el,curious=false) {
    if (mobile && !mobile.playing()) return;
    const b=el?.getBoundingClientRect();
    if (!b || b.bottom<20 || b.top>innerHeight-20) return land(innerWidth-48, Math.max(ceiling+34, innerHeight*.31));
    // Become the margin light itself on narrow pages. Leave the text selectable.
    if (el===marker()) {
      const left=b.left>=24 || b.left>=innerWidth-b.right;
      return land(left?b.left-15:b.right+15,b.top+b.height/2,true);
    }
    // Leave the whole door and its neighbours available, even in a row of
    // closely packed links. The spark can reach where her wings cannot fit.
    const mx=b.left+b.width/2,my=b.top+b.height/2;
    const near=clamp(b.right-24,38,innerWidth-38);
    const spots=[[b.left-38,my],[b.right+38,my],[near,b.top-36],[mx,b.top-36],
      [near,b.bottom+36],[mx,b.bottom+36],[b.left+27,b.top-36]];
    const [u,v]=spots.find(safe)||[innerWidth-42,innerHeight*.31];
    land(u,v);
    if (curious && !still()) {
      const edge={x:clamp(u,b.left,b.right),y:clamp(v,b.top,b.bottom)};
      trip={from:{x,y},to:{x:dx,y:dy},edge,start:t};
      watchX=clamp((edge.x-x)/90,-1,1);
      watchY=clamp((edge.y-y)/90,-1,1);
    }
  }
  function play() {
    trip={from:{x:dx,y:dy},start:t,side:dx>innerWidth/2?-1:1,rise:dy>(floor+ceiling)/2?-1:1};
  }
  function guideTo(el) {
    clearDoor();
    if (!el?.isConnected) return;
    target=el;
    el.classList.add('pixy-found');
    el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
    el.focus({preventScroll:true});
    if (mobile) return mobile.guide(el);
    perch(el);
    mood=.65;
  }
  function draw(now=performance.now()) {
    cancelAnimationFrame(frame);
    if (document.hidden || !pet.isConnected || flight) return;
    if (mobile && !mobile.playing() && !panel.open) {
      if (mobile.perched()) float(now);
      return;
    }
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
    const chasing=pet.dataset.scout==='chasing';
    const seeking=chasing || pet.dataset.scout==='seeking';
    if ((!seeking && !waiting) || quiet || held) trip=null;
    const age=trip?t-trip.start:0;
    const approach=trip && (chasing?flicker(trip.from,age,trip.side,trip.rise):pursuit(trip.from,trip.to,trip.edge,age));
    const inquisitive=!!approach && !approach.arrived;
    const arrived=waiting && !!trip && !inquisitive;
    affection=quiet?0:Math.max(0,affection-dt);
    const snuggle=Math.sin(Math.PI*affection/1.05);
    const free=!quiet && !portrait && !pointer && !hover && !target && !marker() &&
      !turn && !circle && !called && !seeking && !waiting;
    const roaming=mobile || ['realm','node','systems','chamber','chambers'].includes(document.body.dataset.screen);
    const room=free?Math.max(0,Math.min(1,(dx-24)/25,(innerWidth-dx-24)/25,(dy-ceiling+4)/20,(floor-dy+4)/20)):0;
    reach=quiet?0:reach+(room*(roaming?1:.18)-reach)*(1-Math.exp(-dt*5));
    const wander=reach?drift(t,reach):{x:0,y:0};
    const phase=circle*Math.PI*2;
    const loop=Math.sin(phase/2)*Math.max(0,Math.min(36,dx-16,innerWidth-dx-16,dy-12,innerHeight-dy-12));
    const aim=inquisitive?approach.body:{x:dx,y:dy};
    const {x:u,y:v,vx,vy}=quiet?path.snap(dx,dy):path.step(
      aim.x+wander.x+loop*Math.cos(phase)+lean*snuggle*6,clamp(aim.y,ceiling,floor)+wander.y+loop*Math.sin(phase)-7*snuggle,dt,
      held?33:inquisitive?22:called?15:10);
    x=u;y=v;
    bank=quiet?0:bank+(Math.tanh(vx/730)-bank)*(1-Math.exp(-dt*16));
    const tilt=quiet?0:Math.sin(t*2.1+.33*Math.sin(t*3.4));
    const arc=inquisitive?0:Math.min(30,bank*bank*35,Math.max(0,y-ceiling));
    // Her eyes find the spark before she moves. At the door she dips,
    // looks into the opening, then turns back to the visitor.
    if (chasing && approach) {
      watchX=clamp((approach.spark.x-x)/45,-1,1);
      watchY=clamp((approach.spark.y-y)/45,-1,1);
      if (age>1.95 && age<2.3) mood=.52;
    }
    const dip=arrived && age<2.2 ? Math.sin(Math.PI*clamp((age-1.22)/.9,0,1))**2 : 0;
    if (arrived) {
      watchX=clamp((trip.edge.x-x)/32,-1,1);
      watchY=clamp((trip.edge.y-y)/32,-1,1);
    }
    attention=quiet?0:attention+((trip && age<2.12?1:0)-attention)*(1-Math.exp(-dt*8));
    look+=(yaw*(1-attention)+watchX*attention-look)*(1-Math.exp(-dt*10));
    gaze+=(pitch*(1-attention)+watchY*attention-gaze)*(1-Math.exp(-dt*10));
    if (!portrait) {
      const top=y+tilt*2-arc+dip*watchY*6;
      const left=x+dip*watchX*6;
      pet.style.transform='translate3d('+(left-24)+'px,'+(top-24)+'px,0)';
      if (inquisitive) {
        mote.style.transform='translate3d('+(approach.spark.x-left)+'px,'+(approach.spark.y-top)+'px,0)';
        mote.style.opacity=approach.light;
      } else if (mote.style.opacity!=='0') mote.style.opacity=0;
      c.clearRect(0,0,264,264);
      drawPixy(c,132,132,29,{time:quiet?0:t,yaw:quiet?0:bank*.51+look*(.36+attention*.31),
        pitch:quiet?0:gaze*.25+Math.tanh(vy/700)*.14,
        roll:quiet?0:bank*.3+(waiting?.2:.08)*tilt+(.18+.22*lean)*snuggle+Math.PI*2*turn*turn*(3-2*turn),
        speed:Math.abs(bank),joy:mood>.3||dip>.73?1:0,small:true});
    }
    if (portrait) {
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
    if (mobile?.perched()) park('check');
    draw();
  }
  function motion() {
    const toggle=panel.querySelector('[data-motion]');
    if (!toggle) return;
    toggle.hidden=reduced.matches;
    toggle.dataset.asleep=String(still());
    toggle.textContent=still()?'Wake wings':'Still wings';
    const fly=panel.querySelector('[data-accompany]');
    if (fly) {
      fly.hidden=!mobile && reduced.matches;
      fly.firstChild.textContent=reduced.matches?'Bring PIXY out ':'Fly with me ';
      fly.setAttribute('aria-label',reduced.matches?'Bring PIXY out':mobile?'Fly with me. Tap me at the edge to wake me again.':'Fly with me. Wake wings and explore together.');
    }
    const hint=panel.querySelector('.pixy-tip');
    if (hint) {
      hint.hidden=!mobile && reduced.matches;
      hint.textContent=mobile?'I’ll perch while you read. Tap me to wake or drag me to move.':
        'Hold me for a cuddle. Tap open space twice for a loop.';
    }
    document.dispatchEvent(new Event('pixy-motion'));
    draw();
  }
  function grove() {
    mobile?.settle();
    panel.className='pixy-grove';
    if (!panel.open) panel.showModal();
    flight=mountGrove(panel,still,palace);
    motion();
    panel.focus({preventScroll:true});
  }
  function invite() {
    if (panel.open) return;
    mobile?.settle();
    const options=doors(shared.rank);
    choice=options.length ? options[index%options.length] : null;
    panel.innerHTML=`<button type="button" data-close aria-label="Close" autofocus>×</button>
      <div class="pixy-cover"><button type="button" class="pixy-portrait" aria-label="Pet PIXY"><canvas data-portrait width="600" height="320" aria-hidden="true"></canvas></button>
      <h2>PIXY</h2><p>The red thread’s firefly</p></div>
      <div class="pixy-menu">
      ${document.getElementById('main') && !document.body.matches('.dojo-active,.encounter-active') && !marker() ? '<div class="pixy-tip"></div>' : ''}
      <div class="pixy-options">
        ${(mobile || !marker()) && !document.body.matches('.dojo-active,.encounter-active')?'<button type="button" data-accompany>Fly with me <span aria-hidden="true">∞</span></button>':''}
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
  function fly() {
    clearDoor();
    if (!mobile) override=false;
    else swaying=true;
    if (panel.open) closePanel();
    const from=mobile?.accompany();
    if (from) path.snap(from.x,from.y);
    else if (mobile) path.snap(x,y);
    launch();
  }
  function launch() {
    mood=.9;
    turn=circle=bank=reach=0;
    land(innerWidth-52,Math.min(innerHeight*.42,floor-32));
    draw();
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
  function welcome(gift) {
    if (marker() || document.hidden || reduced.matches ||
        (mobile?!mobile.perched() || !swaying:still()) ||
        !['realm','node','chamber','systems'].includes(document.body.dataset.screen) ||
        document.body.matches('.dojo-active,.encounter-active')) return;
    if (!mobile) {
      // Use the empty space beside a short title, away from the sidebar.
      const title=document.querySelector('#main h1');
      if (!title) return;
      const r=title.getBoundingClientRect();
      const range=document.createRange();
      range.selectNodeContents(title);
      const right=document.getElementById('main').getBoundingClientRect().right;
      const u=Math.min(innerWidth,right)-86, v=r.top+r.height/2;
      if (u-range.getBoundingClientRect().right>135 && safe([u,v])) land(u,v);
      else if (!safe([dx,dy])) return;
    }
    thankYou(pet,gift,life.signal,dx);
  }
  function hide(leaving=false) {
    if (leaving) shared.clear();
    life?.abort();
    clearDoor();
    closePanel();
    cancelAnimationFrame(frame);
    pet.remove();
    panel.remove();
    mobile=null;
    afloat=false;
    pointer=null;
    clearTimeout(hold);
    trip=null;
    attention=affection=watchX=watchY=lean=0;
    lastCuddle=-Infinity;stopNuzzle=null;
    hover=blockedClick=false;
    bank=reach=0;
    mood=turn=circle=look=gaze=yaw=pitch=0;
  }
  function show(action,reading,following) {
    book=reading;
    if (!pet.isConnected) {
      life=new AbortController();
      document.body.append(pet,panel);
      index=0;
      bounds();
      x=innerWidth*.5;y=innerHeight*.5;
      path.snap(x,y);
      mobile=touch.matches ? mobileGuide({pet,panel,on,still,clearDoor,signal:life.signal,following,follow,park}) : null;
      if (following) mobile?.settle();
      const gift=shared.enter(location.hash);
      watchDoor(on,shared.accept);
      const restored=book?.restore();
      if (book) remember();
      perch(marker());
      if(!mobile && restored && !still() && marker() && action==='visit') greet();
      scout({pet,panel,mobile,still,marker,doors,land,perch,play,signal:life.signal,on,react,clearDoor,hover:()=>hover,
        rank:shared.rank,history:book?.recent().map(stop=>stop.href) || [],explicit:()=>!!target});
      function syncMotion() {
        mobile?.settle();
        if (mobile?.perched()) park('restore');
        motion();
      }
      on(reduced,'change',()=>{override=undefined;syncMotion();});
      on(document,'visibilitychange',()=>{
        if (!document.hidden && mobile?.perched() && !panel.open) park('restore');
        else draw();
      });
      // The router also broadcasts the same value when rebuilding a room.
      let previous=document.body.classList.contains('still');
      on(document,'palace-still-change',e=>{
        if (e.detail!==previous) {
          swaying=!e.detail;
          override=undefined;previous=e.detail;syncMotion();
        }
      });
      on(document,'palace-firefly-clear',()=>perch(target));
      on(document,'palace-firefly-mark',()=>{mobile?.settle();clearDoor();perch(marker());remember();});
      on(document,'palace-firefly-align',()=>{ if (pet.classList.contains('pixy-reading')) perch(marker()); });
      on(window,'resize',resize);
      if (!mobile) on(window,'scroll',()=>{
        if (target || marker()) perch(target||marker());
      },{passive:true});
      on(document,'pointermove',e=>{
        if (mobile && !panel.open) return;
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
        const waking=!!mobile?.perched();
        blockedClick=waking;
        if (waking) {swaying=true;mobile.accompany();path.snap(x,y);draw();}
        if (!target && !marker() && !still()) {
          turn=circle=reach=0;
          path.snap(x,y);
          land(x,y);
        }
        if (!still() && (mobile || !marker())) hold=setTimeout(()=>{
          if (!pointer || pointer.drag || still() || document.hidden) return;
          blockedClick=true;
          cuddle();
        },420);
        pointer={waking,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,vx:0,vy:0,drag:false};
      });
      on(pet,'pointermove',e=>{
        if (pointer?.id!==e.pointerId) return;
        const u=e.clientX,v=e.clientY;
        const du=u-pointer.x,dv=v-pointer.y;
        if (!pointer.drag && Math.hypot(du,dv)<7) return;
        if (!pointer.drag) {
          clearTimeout(hold);
          stopNuzzle?.();
          stopNuzzle=null;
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
        clearTimeout(hold);
        if (pointer.waking && !pointer.drag && e.type==='pointerup' && !pet.dataset.reply) launch();
        if (pointer.drag && e.type==='pointerup') {
          const kick=coast(pointer.vx,pointer.vy,e.timeStamp-pointer.time);
          mood=.7;
          if (!still()) land(dx+kick.x,dy+kick.y);
        }
        pointer=null;
      }
      for (const type of ['pointerup','pointercancel','lostpointercapture']) on(pet,type,release);
      on(pet,'contextmenu',e=>e.preventDefault());
      on(pet,'click',e=>{
        if (!e.detail || !blockedClick) {
          if (mobile?.perched()) fly();
          else invite();
        }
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
        if (hit('[data-motion]')) {
          override=!still();swaying=!override;motion();return;
        }
        if (hit('[data-accompany]')) return fly();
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
          clearDoor();perch(marker());if (!mobile && marker() && !still()) greet();return;
        }
        if (hit('[data-close],a')) return closePanel();
        if (e.target===panel) {
          const b=panel.getBoundingClientRect();
          if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) closePanel();
        }
      });
      draw();
      if (gift && action==='visit') welcome(gift);
    }
    if (action==='guide') invite();
    if (action==='grove' && !flight) grove();
  }
  return {show,hide};
}
