// The room supplies possible doors. Intentional actions outrank idle exploration.
export function nearestDoor(candidates,origin,seen) {
  let best, distance=Infinity;
  for (const item of candidates) {
    const d=Math.hypot(item.x-origin.x,item.y-origin.y);
    if (!best || (seen.has(best.href) && !seen.has(item.href)) ||
        (seen.has(best.href)===seen.has(item.href) && d<distance)) {
      best=item;distance=d;
    }
  }
  return best;
}

export function scout({pet,panel,mobile,still,marker,doors,land,perch,play,signal,on,react,rank,history,explicit,clearDoor,hover}) {
  const main=document.querySelector('#main');
  if (!main || document.body.matches('.dojo-active,.encounter-active,[data-screen=cosmos]')) return;
  const visited=new Set(history);
  const gallery=['realm','systems','chambers','node','chamber'].includes(document.body.dataset.screen);
  const shown=new Set();
  let offers=0;
  let destination, next, call, lastCall=-Infinity, streak=0;
  const clear=()=>{
    clearTimeout(next);
    destination?.classList.remove('pixy-scout');
    destination=null;
    delete pet.dataset.scout;
  };
  const blocked=()=>document.hidden || still() || (mobile?!mobile.playing():marker()) ||
    document.querySelector('dialog[open],.floating-panel:not([hidden])') ||
    !window.getSelection()?.isCollapsed || document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  function chase() {
    clear();
    if (!gallery || explicit() || blocked() || hover() || marker()) return;
    pet.dataset.scout='chasing';
    play();
    next=setTimeout(clear,2730);
  }
  function look(preferred,allowChase) {
    if (explicit() || blocked() || hover()) { clear();return; }
    const dock=document.querySelector('.wayfinder')?.getBoundingClientRect().top ?? innerHeight;
    const candidates=[];
    for(const a of doors()) {
      if (a.matches('.breadcrumb,[href="#/"],[aria-current],.place-actions a:not(.trace-record-link)') || a.closest('.dojo,.encounter,.council')) continue;
      const b=a.getBoundingClientRect();
      const x=b.x+b.width/2, y=b.y+b.height/2;
      if (b.width<16 || b.top<45 || b.bottom>dock-8 || x<0 || x>innerWidth ||
          !a.contains(document.elementsFromPoint(x,y).find(el=>!pet.contains(el)))) continue;
      candidates.push({a,x,y,href:a.hash || a.pathname});
    }
    // Prefer a real connection over utility navigation. New rooms outrank
    // previously seen ones. A visitor's hover always gets first refusal.
    const fresh=candidates.filter(p=>!shown.has(p.href));
    const links=fresh.filter(p=>p.a.matches('.trace-record-link,.realm-system-entry,.realm-chamber-door,.echo-door,.room-turn a'));
    const pool=links.length?links:fresh;
    const least=pool.reduce((min,p)=>Math.min(min,rank(p.href)),Infinity);
    const pick=preferred ? candidates.find(p=>p.a===preferred) :
      nearestDoor(pool.filter(p=>rank(p.href)===least),call || {x:innerWidth/2,y:innerHeight/2},visited);
    if (!pick) {
      if (preferred || !allowChase) clear();
      else chase();
      return;
    }
    destination=pick.a;
    pet.dataset.scout='seeking';
    perch(destination,true);
    next=setTimeout(()=>{
      if (!destination?.isConnected || blocked() || explicit()) {clear();return;}
      shown.add(pick.href);
      visited.add(pick.href);
      offers++;
      pet.dataset.scout='found';
      destination.classList.add('pixy-scout');
      next=setTimeout(()=>{
        clear();
        if (blocked() || hover() || explicit()) return;
        if (call) land(call.x,call.y);
        else perch();
        if (mobile) next=setTimeout(chase,1300);
        else if (!preferred && gallery && offers<2) plan(5900+Math.random()*2400);
      },mobile?2300:3200);
    },1100);
  }
  function plan(delay,preferred,allowChase=true) {
    clear();
    if(!explicit() && !blocked()) next=setTimeout(()=>look(preferred,allowChase),delay);
  }
  // On a phone the next ordinary click may be generated long after pointerup,
  // or missing altogether over plain text. Respond once, on a deliberate tap.
  let finger, tappedAt=-Infinity;
  on(main,'pointerdown',e=>{
    finger=null;
    if (e.pointerType==='touch' && e.isPrimary) finger={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp};
  });
  on(main,'pointercancel',()=>{finger=null;});
  on(main,'pointerup',e=>{
    if (e.pointerId!==finger?.id) return;
    const start=finger;
    finger=null;
    tappedAt=performance.now();
    if(e.timeStamp-start.t<420 && Math.hypot(e.clientX-start.x,e.clientY-start.y)<9) summon(e);
  });
  on(main,'click',e=>{
    if (e.detail && performance.now()-tappedAt>550) summon(e);
  });
  function summon(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey ||
        e.target.closest('a,button,label,summary,input,select,textarea,canvas,svg,video,form,[role=button],[contenteditable],nav,.dojo,.council,.encounter') ||
        blocked()) return;
    clearDoor();
    const now=performance.now();
    streak=now-lastCall<2800?streak+1:1;
    lastCall=now;
    // Leave the point of contact open for a second call.
    call={x:e.clientX+(e.clientX<innerWidth/2?44:-44),y:e.clientY};
    plan(mobile?2450:1750);
    pet.dataset.scout='called';
    land(call.x,call.y);
    react(streak);
  }
  // A sustained hover is curiosity. Don't trail every mouse movement or
  // compete with selection, keyboard focus, reading, scrolling or a live game.
  // Going back can put a new link under a motionless cursor. Wait for
  // actual movement before preferring that link over a fresh discovery.
  let pointed;
  on(main,'pointermove',e=>{
    if (mobile || e.pointerType!=='mouse' || e.buttons) return;
    const link=e.target.closest('a[href]');
    if (!link || link===pointed || link===destination) return;
    if (link.origin!==location.origin || explicit() || blocked() || pet.dataset.scout==='called') return;
    pointed=link;
    plan(620,link);
  });
  on(main,'pointerout',e=>{
    const link=e.target.closest('a[href]');
    if (!link || link!==pointed || link.contains(e.relatedTarget)) return;
    pointed=null;
    if (!destination && !pet.dataset.scout) clear();
  });
  function interrupt() {
    const visiting=destination;
    clear();
    call=null;
    if (visiting && !explicit() && !marker() && !hover()) perch();
  }
  function resume() {
    if (gallery && !mobile && offers<2 && !['node','chamber'].includes(document.body.dataset.screen)) plan(3700,null,false);
  }
  on(document,'visibilitychange',()=>{interrupt();if(!document.hidden) resume();});
  on(document,'palace-still-change',interrupt);
  on(matchMedia('(prefers-reduced-motion: reduce)'),'change',interrupt);
  on(document,'palace-firefly-mark',interrupt);
  on(document,'selectionchange',()=>{if(!window.getSelection()?.isCollapsed) interrupt();});
  on(document,'keydown',interrupt);
  on(document,'pointerdown',e=>{
    if (pet.contains(e.target)) clear();
    else interrupt();
  });
  on(pet,'pointerup',()=>{
    // Resume after a cuddle or throw. A quick tap will open the dialog,
    // whose own close event starts the next invitation.
    call=null;
    if (gallery && !marker() && offers<2) plan(2200);
  });
  on(window,'resize',interrupt);
  on(window,'scroll',()=>{interrupt();resume();},{passive:true});
  on(panel,'close',()=>{
    if (!gallery || marker() || (mobile && !mobile.playing())) return;
    if (mobile) {shown.clear();offers=0;}
    plan(mobile?1950:2350);
  });
  signal.addEventListener('abort',clear,{once:true});
  // Never start an unsolicited tour in the middle of a passage.
  if (!mobile && gallery) plan(2600);
}
