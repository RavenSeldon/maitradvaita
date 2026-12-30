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

export function scout({pet,panel,still,marker,doors,land,perch,signal,on,react,history,explicit,clearDoor,hover}) {
  const main=document.querySelector('#main');
  if (!main || document.body.matches('.dojo-active,.encounter-active,[data-screen=cosmos]')) return;
  const visited=new Set(history);
  const gallery=['realm','systems','chambers'].includes(document.body.dataset.screen);
  let destination, next, call, lastCall=-Infinity, streak=0;
  const clear=()=>{
    clearTimeout(next);
    destination?.classList.remove('pixy-scout');
    destination=null;
    delete pet.dataset.scout;
  };
  const blocked=()=>document.hidden || still() || marker() ||
    document.querySelector('dialog[open],.floating-panel:not([hidden])') ||
    !window.getSelection()?.isCollapsed || document.activeElement?.matches('input,textarea,select,[contenteditable=true]');
  function look(preferred) {
    if (explicit() || blocked() || (!call && hover())) { clear();return; }
    const dock=document.querySelector('.wayfinder')?.getBoundingClientRect().top ?? innerHeight;
    const candidates=[];
    for(const a of doors()) {
      if (a.matches('.breadcrumb,[href="#/"],[aria-current]') || a.closest('.dojo,.encounter,.council')) continue;
      const b=a.getBoundingClientRect();
      const x=b.x+b.width/2, y=b.y+b.height/2;
      if (b.width<16 || b.top<45 || b.bottom>dock-8 || x<0 || x>innerWidth ||
          !a.contains(document.elementFromPoint(x,y))) continue;
      candidates.push({a,x,y,href:a.hash || a.pathname});
    }
    const pick=preferred ? candidates.find(p=>p.a===preferred) :
      nearestDoor(candidates,call || {x:innerWidth/2,y:innerHeight/2},visited);
    if (!pick) { clear();return; }
    destination=pick.a;
    visited.add(pick.href);
    pet.dataset.scout='found';
    destination.classList.add('pixy-scout');
    perch(destination);
    next=setTimeout(()=>{
      clear();
      if (blocked() || hover()) return;
      if (call) land(call.x,call.y);
      else perch();
    },4200);
  }
  function plan(delay,preferred) {
    clear();
    if(!explicit() && !blocked()) next=setTimeout(()=>look(preferred),delay);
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
    plan(1900);
    pet.dataset.scout='called';
    land(call.x,call.y);
    react(streak);
  }
  // A sustained hover is curiosity. Don't trail every mouse movement or
  // compete with selection, keyboard focus, reading, scrolling or a live game.
  on(main,'pointerover',e=>{
    if (explicit() || e.pointerType!=='mouse' || e.buttons || blocked() || pet.dataset.scout==='called') return;
    const link=e.target.closest('a[href]');
    if (link && !link.contains(e.relatedTarget) && link.origin===location.origin) plan(620,link);
  });
  on(main,'pointerout',e=>{
    const link=e.target.closest('a[href]');
    if (link && !destination && !link.contains(e.relatedTarget) && !pet.dataset.scout) clear();
  });
  on(document,'visibilitychange',clear);
  on(document,'palace-still-change',clear);
  on(document,'palace-firefly-mark',clear);
  on(document,'selectionchange',()=>{if(!window.getSelection()?.isCollapsed) clear();});
  on(document,'keydown',clear);
  on(document,'pointerdown',clear);
  function afterScroll() {
    clear();
    call=null;
    if (gallery && matchMedia('(pointer:coarse)').matches && !explicit()) {
      next=setTimeout(()=>look(),1800);
    }
  }
  on(window,'resize',afterScroll);
  on(window,'scroll',afterScroll,{passive:true});
  on(panel,'close',()=>plan(3000));
  signal.addEventListener('abort',clear,{once:true});
  // Never start an unsolicited tour in the middle of a passage.
  if (gallery) plan(3200);
}
