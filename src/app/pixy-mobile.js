// An invitation lasts for the trip. Only active play needs a frame loop.
export function mobileGuide({pet,panel,on,still,clearDoor,signal,following,follow,park}) {
  const trail=document.getElementById('red-thread');
  const label=pet.getAttribute('aria-label'), title=pet.title;
  let idle, landing, scrollEnd, launchX, launchY, thread, threadX, threadY;
  function stopThread() {
    thread?.remove();
    thread=null;
  }
  function playing() { return pet.dataset.mobile==='companion'; }
  function perched() { return pet.dataset.mobile==='perched'; }
  function mode(value) {
    pet.dataset.mobile=value;
    pet.hidden=value==='ember' && !!trail;
    if (trail) trail.dataset.pixy=value==='ember'?'ember':'away';
    pet.title=perched()?'PIXY · Tap to wake, drag to move':title;
    pet.setAttribute('aria-label',perched()?'Wake PIXY':label);
    if (perched()) pet.removeAttribute('aria-haspopup');
    else pet.setAttribute('aria-haspopup','dialog');
  }
  function settle() {
    clearTimeout(idle);
    stopThread();
    if (perched()) return;
    const glide=playing() && !still() && !document.hidden;
    const from=pet.style.transform;
    delete pet.dataset.reply;
    delete pet.dataset.scout;
    // Opening the menu for directions alone leaves the light in Trail.
    if (!following) return mode('ember');
    mode('perched');
    park(true);
    if (glide) landing=pet.animate([{transform:from},{transform:pet.style.transform}],
      {duration:330,easing:'cubic-bezier(.25,.05,.2,1)'});
  }
  function origin() {
    const b=trail?.querySelector('svg')?.getBoundingClientRect();
    if (!b?.width) return {x:innerWidth-35,y:innerHeight*.31};
    return {x:b.left+b.width*.5,y:b.top+b.height*.5};
  }
  function renew() {
    if (!playing()) return;
    clearTimeout(idle);
    idle=setTimeout(settle,12000);
  }
  function accompany() {
    const from=perched()?null:origin();
    if (!following && follow) {following=true;follow();}
    clearDoor();
    stopThread();
    landing?.cancel();
    launchX=window.scrollX;launchY=window.scrollY;
    mode('companion');
    renew();
    return from;
  }
  function guide(el) {
    settle();
    if (still() || !trail) return;
    const start=origin(), b=el.getBoundingClientRect();
    // End at the near edge. Leave the link text and hit area unobstructed.
    const endX=Math.max(10,Math.min(innerWidth-10,b.left+Math.min(22,b.width*.25)));
    const endY=b.bottom<start.y?b.bottom:b.top;
    const bend=Math.min(100,Math.abs(start.y-endY)*.38);
    const d='M'+start.x+' '+start.y+' Q'+Math.min(innerWidth-12,(start.x+endX)/2+bend)+' '+(endY*.63+start.y*.37)+' '+endX+' '+endY;
    const ns='http://www.w3.org/2000/svg';
    const arc=document.createElementNS(ns,'svg');
    arc.id='pixy-thread';
    arc.setAttribute('aria-hidden','true');
    document.body.append(arc);
    thread=arc;
    threadX=window.scrollX;threadY=window.scrollY;
    for (const [length,width,ink] of [[.34,4,'#ff1b385c'],[.3,1.4,'#ff785e'],[.018,4,'#fff3cd']]) {
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d',d);
      path.setAttribute('pathLength','1');
      path.setAttribute('stroke',ink);
      path.setAttribute('stroke-width',width);
      path.setAttribute('stroke-dasharray',length+' 2');
      arc.append(path);
      path.animate([{strokeDashoffset:String(length)},{strokeDashoffset:String(length-1)}],
        {duration:680,easing:'cubic-bezier(.25,.08,.25,1)',fill:'forwards'});
    }
    arc.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.75},{opacity:0}],
      {duration:900}).onfinish=()=>{if (thread===arc) stopThread();};
  }
  if (!following) mode('ember');
  on(pet,'pointerdown',()=>clearTimeout(idle));
  on(pet,'lostpointercapture',renew);
  on(pet,'pointercancel',renew);
  on(pet,'pointerup',renew);
  on(document,'visibilitychange',()=>{if(document.hidden) settle();});
  on(document,'pointerdown',e=>{
    if (panel.open || pet.contains(e.target)) return;
    clearDoor();
    stopThread();
    if (e.target.closest('input,select,textarea,[contenteditable]')) settle();
    else if (playing()) renew();
  });
  on(document,'keydown',e=>{
    if (!panel.open && (e.key==='Escape' || e.key==='Tab')) {clearDoor();settle();}
  });
  on(document,'selectionchange',()=>{if (window.getSelection()?.isCollapsed===false) settle();});
  on(window,'scroll',()=>{
    // Ignore small viewport adjustments. Check for newly covered controls
    // once scrolling stops, never on every frame of a swipe.
    if (playing() && Math.hypot(scrollX-launchX,scrollY-launchY)>12) settle();
    if (perched()) {
      clearTimeout(scrollEnd);
      scrollEnd=setTimeout(()=>{if (perched()) park();},160);
    }
    // scrollIntoView also emits scroll after the requested door is centred.
    if (thread && (window.scrollY!==threadY || window.scrollX!==threadX)) stopThread();
  },{passive:true});
  signal.addEventListener('abort',()=>{
    clearTimeout(idle);
    clearTimeout(scrollEnd);
    landing?.cancel();
    stopThread();
    mode('ember');
    if (trail) delete trail.dataset.pixy;
    delete pet.dataset.mobile;
    pet.hidden=false;
  },{once:true});
  return {playing,perched,renew,settle,accompany,guide};
}
