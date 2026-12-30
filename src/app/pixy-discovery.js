// Only doors we offered and the visitor took count. Keep at most seven in
// this guide, newest first. Dismissal, leaving the palace or reload ends it.
export function discoveries() {
  const recent=[];
  let pending, count=0;
  function accept(href) { pending=href; }
  function enter(href) {
    const arrived=pending && href===pending;
    pending=null;
    if (!arrived) return;
    const index=recent.indexOf(href);
    if (index>=0) recent.splice(index,1);
    recent.unshift(href);
    if (recent.length>7) recent.pop();
    if (index<0) return ++count%2?'heart':'infinity';
  }
  function rank(href) {
    const i=recent.indexOf(href);
    return i<0?0:recent.length-i;
  }
  function clear() { recent.length=0;pending=null;count=0; }
  return {accept,enter,rank,clear};
}

// A press normally clears the highlight before the click is delivered.
// Capture the offered door first, then require a matching ordinary click.
export function watchDoor(on,accept) {
  let pressed;
  const offered=e=>e.target.closest?.('#main a.pixy-scout,#main a.pixy-found');
  on(document,'pointerdown',e=>{pressed=offered(e);},{capture:true});
  on(document,'pointercancel',()=>{pressed=null;},{capture:true});
  on(document,'keydown',e=>{pressed=e.key==='Enter'?offered(e):null;},{capture:true});
  on(document,'click',e=>{
    const link=offered(e) || pressed;
    pressed=null;
    if (!link || !link.contains(e.target) || e.defaultPrevented || e.button ||
        e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || link.target || link.hasAttribute('download')) return;
    if (link.origin===location.origin && link.pathname===location.pathname && link.hash.startsWith('#/')) {
      accept(link.hash);
    }
  });
}

// The spark that pointed at the door loops back to her light. It lives
// inside the existing button, so it follows her without reading layout.
export function thankYou(pet,shape,signal,x) {
  const mobile=!!pet.dataset.mobile;
  const size=mobile?.81:1;
  const side=x<innerWidth/2?1:-1;
  const curve=shape==='heart'?
    'M 0 0 Q 19 12 48 -4 C 83 -28 63 -52 48 -34 C 32 -53 15 -28 48 -4 Q 18 8 0 0':
    'M 0 0 Q 12 -4 27 -26 C 42 -48 60 -1 75 -22 C 89 -45 68 -43 52 -24 C 36 -5 17 -10 27 -26 Q 15 -5 0 0';
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('pixy-spark');
  svg.dataset.shape=shape;
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('viewBox','-18 -61 124 90');
  svg.style.transform='scale('+(side*size)+','+size+')';
  svg.innerHTML=`<path d="${curve}" stroke="#ff1640" stroke-width="4" opacity=".62"/>
    <path d="${curve}" stroke="#ffb18d" stroke-width="1.35"/>
    <path d="${curve}" stroke="#fff8cc" stroke-width="1.4"/>
    <g fill="#ffe8a9"><circle r="4" fill="#ff683a" opacity=".7"/>
    <path d="M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9" fill="#fffde6"/></g>`;
  pet.append(svg);
  const path=svg.firstChild, length=path.getTotalLength();
  const travel=1250, delay=mobile?90:340;
  const timing={duration:travel,delay,easing:'cubic-bezier(.27,.03,.62,1)',fill:'both'};
  const points=Array.from({length:81},(_,i)=>{
    const p=path.getPointAtLength(length*i/80);
    return {transform:'translate('+p.x+'px,'+p.y+'px)'};
  });
  svg.lastChild.animate(points,timing);
  for (const [i,line] of [...svg.querySelectorAll(':scope > path')].entries()) {
    const tail=length*(i===2?.13:1);
    line.style.strokeDasharray=tail+' '+(2*length);
    line.animate([{strokeDashoffset:String(tail)},{strokeDashoffset:String(tail-length)}],timing);
  }
  const fade=svg.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.73},{opacity:0}],
    {duration:travel+390,delay,fill:'both'});
  const nod=pet.firstChild.animate([{rotate:'0deg'},{rotate:(-side*13)+'deg',offset:.28},
    {rotate:(side*9)+'deg',offset:.76},{rotate:'0deg'}],{duration:travel+180,delay});
  const stop=new AbortController();
  function end() {
    if (stop.signal.aborted) return;
    stop.abort();
    nod.cancel();
    svg.remove();
  }
  fade.onfinish=end;
  // The router scrolls to the top before mounting the new guide. Its
  // deferred scroll event can arrive after the first frame in this room.
  const startX=scrollX,startY=scrollY;
  window.addEventListener('scroll',()=>{
    if (scrollX!==startX || scrollY!==startY) end();
  },{signal:stop.signal,passive:true});
  for (const [el,event] of [[signal,'abort'],[document,'visibilitychange'],[document,'keydown'],
    [document,'pointerdown'],[document,'palace-still-change'],[document,'palace-firefly-mark'],
    [window,'resize'],[matchMedia('(prefers-reduced-motion: reduce)'),'change']]) {
    el.addEventListener(event,end,{signal:stop.signal,passive:true});
  }
  return end;
}
