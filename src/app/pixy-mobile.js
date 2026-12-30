// A phone uses the existing Trail and reading marker as its resting places.
// Only the explicitly invited companion owns a moving button or a frame loop.
export function mobileGuide({pet, panel, on, still, clearDoor, signal}) {
  const trail=document.getElementById('red-thread');
  let idle, folding, thread, threadX, threadY;
  function stopThread() {
    thread?.remove();
    thread=null;
  }
  function settle() {
    clearTimeout(idle);
    folding?.cancel();
    folding=null;
    stopThread();
    // The standalone playable streets have no Trail. Keep the same button
    // as a small, stationary ember there, so the guide is still reachable.
    pet.hidden=!!trail;
    pet.dataset.mobile='ember';
    delete pet.dataset.reply;
    delete pet.dataset.scout;
    if (trail) trail.dataset.pixy='ember';
  }
  function origin() {
    const b=trail?.querySelector('svg')?.getBoundingClientRect();
    if (!b?.width) return {x:innerWidth-35,y:innerHeight*.31};
    return {x:b.left+b.width*.5,y:b.top+b.height*.5};
  }
  function fold() {
    if (still() || !trail || document.hidden) return settle();
    const {x,y}=origin();
    pet.dataset.mobile='folding';
    folding=pet.animate([
      {transform:pet.style.transform,opacity:1},
      {transform:'translate3d('+(x-24)+'px,'+(y-24)+'px,0) scale(.12)',opacity:0}
    ],{duration:530,easing:'cubic-bezier(.45,0,.4,1)',fill:'forwards'});
    folding.onfinish=settle;
  }
  function playing() { return pet.dataset.mobile==='companion'; }
  function renew() {
    if (!playing()) return;
    clearTimeout(idle);
    idle=setTimeout(fold,12000);
  }
  function accompany() {
    clearDoor();
    settle();
    pet.dataset.mobile='companion';
    pet.hidden=false;
    if (trail) trail.dataset.pixy='away';
    renew();
    return origin();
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
  settle();
  on(pet,'pointerdown',()=>clearTimeout(idle));
  on(pet,'lostpointercapture',renew);
  on(pet,'pointercancel',renew);
  on(pet,'pointerup',renew);
  on(document,'visibilitychange',()=>{if(document.hidden) settle();});
  on(document,'pointerdown',e=>{
    if (panel.open || pet.contains(e.target)) return;
    clearDoor();
    stopThread();
    if (e.target.closest('a,button,input,select,textarea,summary,[contenteditable]')) settle();
  });
  on(document,'keydown',e=>{
    if (!panel.open && (e.key==='Escape' || e.key==='Tab')) {clearDoor();settle();}
  });
  on(document,'selectionchange',()=>{if (!window.getSelection()?.isCollapsed) settle();});
  on(window,'scroll',()=>{
    if (playing() || folding) settle();
    // scrollIntoView also emits scroll after the requested door is centred.
    if (thread && (window.scrollY!==threadY || window.scrollX!==threadX)) stopThread();
  },{passive:true});
  signal.addEventListener('abort',()=>{
    settle();
    if (trail) delete trail.dataset.pixy;
    delete pet.dataset.mobile;
    pet.hidden=false;
  },{once:true});
  return {playing,renew,settle,accompany,guide};
}
