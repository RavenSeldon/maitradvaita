// Hand-driven portrait orbit with nearby artwork preloading. No autoplay or inertia timer.
export function mountConstellationWheel(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController(), options = { signal: lifetime.signal };
  const mobile = matchMedia('(max-width: 700px)');
  const track = root.querySelector('.author-constellation-cast');
  const all = [...track.querySelectorAll('.author-star')];
  const author = all.find(figure => figure.classList.contains('author-star-central'));
  const slides = [author, ...all.filter(figure => figure !== author)];
  // Request each face once as it approaches the visible arc or thumbnail strip.
  // Keep the loading cue in place until the browser can paint the decoded pixels.
  function loadPortrait(frame, priority = 'low', source) {
    const image = frame.querySelector('img');
    const src = source || image.dataset.portraitSrc || image.getAttribute('src');
    if (frame.dataset.portraitState && image.getAttribute('src') === src) return image;
    const status = frame.querySelector('.portrait-focus-state');
    function setState(state) {
      frame.dataset.portraitState = state;
      frame.setAttribute('aria-busy', String(state === 'loading'));
      if (status) status.textContent = state === 'loading' ? 'Loading portrait…' : state === 'error' ? 'Portrait unavailable. Choose another star.' : '';
    }
    setState('loading');
    image.loading = 'eager';
    image.fetchPriority = priority;
    if (image.getAttribute('src') !== src) image.src = src;
    const settle = () => {
      // The detail view reuses its image during rapid changes of selection.
      if (lifetime.signal.aborted || image.getAttribute('src') !== src || !image.complete) return;
      setState(image.naturalWidth ? 'ready' : 'error');
    };
    if (image.decode) image.decode().then(settle, settle);
    else if (image.complete) settle();
    else {
      image.addEventListener('load', settle, { ...options, once: true });
      image.addEventListener('error', settle, { ...options, once: true });
    }
    return image;
  }
  const names = slides.map(slide => slide === author ? 'Itachi · Author' : slide.querySelector('figcaption strong').textContent.trim().replace(/ · Author lore$/, ''));
  const status = root.querySelector('.author-wheel-status'), dial = root.querySelector('[data-wheel-dial]');
  const choice=root.querySelector('[data-wheel-choice]');
  choice.replaceChildren(...names.map((name,i)=>new Option(name,String(i))));
  choice.addEventListener('change',()=>turn(Number(choice.value)-index),options);
  const motionButton=root.querySelector('[data-wheel-motion]');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  root.dataset.cometMotion='true';
  function syncMotion(){
    const home=document.body.dataset.screen==='cosmos';
    const running=(home?root.dataset.cometMotion==='true':!document.body.classList.contains('still'))&&!reducedMotion.matches;
    motionButton.disabled=reducedMotion.matches;
    motionButton.setAttribute('aria-pressed',String(running));
    const label=reducedMotion.matches?'Comet and galaxy motion follows reduced-motion preference':home?(running?'Pause red comet and galaxies':'Start red comet and galaxies'):(running?'Pause sky motion':'Enable sky motion');
    motionButton.setAttribute('aria-label',label);motionButton.title=label;
  }
  motionButton.addEventListener('click',()=>{
    if(document.body.dataset.screen==='cosmos'){
      root.dataset.cometMotion=String(root.dataset.cometMotion!=='true');syncMotion();
      root.dispatchEvent(new Event('palace-orbit-change'));
    }else document.getElementById('still')?.click();
  },options);
  document.addEventListener('palace-still-change',syncMotion,options);
  reducedMotion.addEventListener('change',syncMotion,options);syncMotion();
  const dots = slides.map(() => document.createElement('i'));
  root.querySelector('.author-wheel-dots').replaceChildren(...dots);
  const focus=document.createElement('dialog');focus.className='author-portrait-focus';focus.setAttribute('aria-label','Constellation portrait detail');
  focus.innerHTML=`<div class="portrait-focus-shell"><header><span>BEN.MD · CONSTELLATION <span class="portrait-focus-count"></span></span><button type="button" data-portrait-close aria-label="Close portrait detail">×</button></header><figure><div class="portrait-focus-art"><img alt="" draggable="false"><span class="portrait-focus-state" role="status"></span></div><figcaption aria-live="polite" aria-atomic="true"></figcaption></figure><p class="portrait-focus-hint">Swipe or drag to explore <span aria-hidden="true">← →</span></p><nav aria-label="Browse full-size portraits"><button type="button" data-portrait-step="-1" aria-label="Previous full-size portrait">←</button><div class="portrait-focus-strip" role="group" aria-label="Choose a portrait"></div><button type="button" data-portrait-step="1" aria-label="Next full-size portrait">→</button></nav></div>`;
  root.append(focus);
  const art=focus.querySelector('.portrait-focus-art');
  const portraitPointers=new Set();let portraitGesture=null;
  function resetPortraitGesture(){
    const prior=portraitGesture;portraitGesture=null;
    art.classList.remove('portrait-dragging');art.style.removeProperty('--portrait-drag');
    if(prior&&art.hasPointerCapture(prior.id))art.releasePointerCapture(prior.id);
  }
  art.addEventListener('pointerdown',event=>{
    portraitPointers.add(event.pointerId);
    if(portraitPointers.size>1){resetPortraitGesture();return;}
    if(!event.isPrimary||event.button!==0||!focus.open)return;
    portraitGesture={id:event.pointerId,x:event.clientX,y:event.clientY};
    art.setPointerCapture(event.pointerId);
  },options);
  art.addEventListener('pointermove',event=>{
    const g=portraitGesture;if(!g||g.id!==event.pointerId)return;
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){resetPortraitGesture();return;}
    if(Math.abs(dx)>8&&Math.abs(dx)>Math.abs(dy)*1.4){
      art.classList.add('portrait-dragging');
      art.style.setProperty('--portrait-drag',`${Math.max(-24,Math.min(24,dx*.14))}px`);
    }
  },options);
  art.addEventListener('pointerup',event=>{
    portraitPointers.delete(event.pointerId);
    const g=portraitGesture;if(!g||g.id!==event.pointerId)return;
    const dx=event.clientX-g.x,dy=event.clientY-g.y;
    const change=art.classList.contains('portrait-dragging')&&Math.abs(dx)>=40&&Math.abs(dx)>Math.abs(dy)*1.4;
    resetPortraitGesture();if(change)turn(dx<0?1:-1);
  },options);
  for(const type of ['pointercancel','lostpointercapture'])art.addEventListener(type,event=>{
    portraitPointers.delete(event.pointerId);if(portraitGesture?.id===event.pointerId)resetPortraitGesture();
  },options);
  for(const type of ['pointerup','pointercancel'])window.addEventListener(type,event=>portraitPointers.delete(event.pointerId),options);
  function clearPortraitGesture(){resetPortraitGesture();portraitPointers.clear();}
  focus.addEventListener('close',clearPortraitGesture,options);
  window.addEventListener('blur',clearPortraitGesture,options);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clearPortraitGesture();},options);
  art.addEventListener('dragstart',event=>event.preventDefault(),options);
  const strip=focus.querySelector('.portrait-focus-strip');
  const thumbnails=slides.map((slide,i)=>{
    const button=document.createElement('button');button.type='button';button.dataset.portraitSelect=String(i);
    button.setAttribute('aria-label',`View ${names[i]} portrait`);button.setAttribute('aria-pressed','false');button.title=names[i];
    const image=slide.querySelector('img').cloneNode();image.alt='';image.draggable=false;image.width=44;image.height=44;image.loading='lazy';image.removeAttribute('fetchpriority');
    button.append(image);strip.append(button);return button;
  });
  const thumbObserver=new IntersectionObserver(entries=>{for(const entry of entries)if(entry.isIntersecting){loadPortrait(entry.target);thumbObserver.unobserve(entry.target);}}, {root:strip,rootMargin:'0px 100px'});
  thumbnails.forEach(button=>thumbObserver.observe(button));
  function refreshFocus(){
    const source=loadPortrait(slides[index],'high'),img=loadPortrait(art,'high',source.src);
    img.width=Number(source.getAttribute('width'));img.height=Number(source.getAttribute('height'));
    img.alt=source.alt;focus.dataset.cutout=String(slides[index].hasAttribute('data-portrait-cutout'));
    focus.dataset.framing=slides[index].classList.contains('author-star-beyond-netero')?'wide':slides[index].classList.contains('author-star-chrollo')?'chrollo':'portrait';
    focus.querySelector('figcaption').textContent=slides[index].querySelector('figcaption strong').textContent;
    focus.querySelector('.portrait-focus-count').textContent=`${index+1} / ${slides.length}`;
    thumbnails.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    if(focus.open){const selected=thumbnails[index];strip.scrollLeft=Math.max(0,selected.offsetLeft-(strip.clientWidth-selected.clientWidth)/2);}
  }
  const focusOpener=root.querySelector('[data-portrait-enlarge]');
  let focusReturn=focusOpener;
  function openFocus(opener){finish(true);focusReturn=opener;refreshFocus();if(!focus.open)focus.showModal();refreshFocus();focus.querySelector('[data-portrait-close]').focus({preventScroll:true});}
  focusOpener.addEventListener('click',()=>openFocus(focusOpener),options);
  for(const crown of root.closest('.author-neon').querySelectorAll('[data-crown-portrait]'))crown.addEventListener('click',()=>{
    const selected=slides.findIndex(slide=>slide.dataset.portraitId===crown.dataset.crownPortrait);
    if(selected>=0){turn(selected-index);openFocus(crown);}
  },options);
  focus.addEventListener('close',()=>{if(focusReturn.isConnected)focusReturn.focus({preventScroll:true});},options);
  focus.addEventListener('click',event=>{
    if(event.target.closest('[data-portrait-close]')||event.target===focus)focus.close();
    const step=event.target.closest('[data-portrait-step]');if(step)turn(Number(step.dataset.portraitStep));
    const selection=event.target.closest('[data-portrait-select]');if(selection)turn(Number(selection.dataset.portraitSelect)-index);
  },options);
  focus.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.stopPropagation();}
    else if(event.key==='Tab'){
      // Safari can skip buttons under its default keyboard preference; keep this
      // modal's short control cycle reachable consistently in both engines.
      const buttons=[...focus.querySelectorAll('button')],at=buttons.indexOf(document.activeElement);
      event.preventDefault();buttons[(at+(event.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
    }else if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){
      event.preventDefault();event.stopPropagation();turn(event.key==='Home'?-index:event.key==='End'?slides.length-1-index:event.key==='ArrowLeft'?-1:1);
      if(event.target.closest('[data-portrait-select]'))thumbnails[index].focus({preventScroll:true});
    }
  },options);
  const count = slides.length, degrees = 360 / count;
  const requested=new URLSearchParams(location.search).get('portrait');
  const initial=Math.max(0,slides.findIndex(slide=>slide.dataset.portraitId===requested));
  let index = initial, position = initial, gesture = null, width = track.clientWidth;
  const wrap = n => ((n % count) + count) % count;
  function render() {
    root.classList.add('wheel-ready');
    root.setAttribute('aria-roledescription', 'carousel');
    root.style.setProperty('--wheel-angle', `${-25 + position * degrees}deg`);
    root.dataset.wheelPosition = String(position);
    slides.forEach((slide, i) => {
      let offset = wrap(i - position);
      if (offset > count / 2) offset -= count;
      // Keep the visible arc spacious even as more portraits join the roster.
      const angle = offset * Math.PI * 2 / 11, distance = Math.abs(offset);
      const shown = distance < (mobile.matches ? 1.65 : 2.65);
      // Preload beyond the visible arc so dragging has the next face ready.
      if(distance<=(mobile.matches?2:3))loadPortrait(slide,distance<.5?'high':'low');
      slide.style.setProperty('--orbit-x', `${Math.sin(angle) * width * (mobile.matches ? 1.25 : .40)}px`);
      slide.style.setProperty('--orbit-y', `${(1 - Math.cos(angle)) * (mobile.matches ? 14 : -55)}px`);
      slide.style.setProperty('--orbit-scale', Math.max(.40, 1 - distance * (mobile.matches ? .30 : .19)));
      slide.style.setProperty('--orbit-tilt', `${offset * (mobile.matches ? -3 : -4)}deg`);
      slide.style.setProperty('--orbit-opacity', shown ? Math.max(.12, 1 - distance * (mobile.matches ? .68 : .25)) : 0);
      slide.style.zIndex = String(Math.round(20 - distance * 3));
      slide.dataset.wheelPosition = i === index ? 'active' : shown ? 'near' : 'far';
      slide.setAttribute('aria-hidden', String(i !== index));
      slide.setAttribute('role', 'group');
      slide.setAttribute('aria-roledescription', 'slide');
      slide.setAttribute('aria-label', `${i + 1} of ${count}: ${names[i]}`);
    });
  }
  function announce() {
    index = wrap(Math.round(position));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index));
    status.textContent = `${index + 1} / ${count} · ${names[index]}`;
    choice.value=String(index);
    root.dataset.wheelIndex = String(index);
    dial.setAttribute('aria-valuemax', String(count));
    dial.setAttribute('aria-valuenow', String(index + 1));
    dial.setAttribute('aria-valuetext', `${names[index]}, ${index + 1} of ${count}`);
    const tone={solar:'#ffda7e',enel:'#ffe7ad',giorno:'#eccc7d',katarina:'#ff9de5',kizaru:'#ffe6a4','death-kidd':'#e6f2fc',luffy:'#ffd6a0'}[slides[index].dataset.portraitId]||'#c7b5ff';
    root.style.setProperty('--portrait-tone',tone);
    render();if(focus.open)refreshFocus();
  }
  function finish(cancel = false) {
    if (!gesture) return;
    const g = gesture; gesture = null;
    root.classList.remove('wheel-dragging');
    if (cancel) position = g.start;
    else {
      const delta = position - g.start;
      position = Math.round(position);
      // A deliberate short swipe still moves one face; a long drag can cross several.
      if (g.mode === 'drag' && g.horizontal && Math.abs(g.dx) >= 36 && position === g.start) position += Math.sign(delta);
    }
    announce();
    if (g.target.hasPointerCapture(g.id)) g.target.releasePointerCapture(g.id);
  }
  function turn(delta) { finish(true); position += delta; announce(); }
  root.addEventListener('click', event => {
    const button = event.target.closest('[data-wheel-step]');
    if (button) turn(Number(button.dataset.wheelStep));
  }, options);
  root.addEventListener('keydown', event => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
    if (!event.target.closest('[data-wheel-step], [data-wheel-dial]')) return;
    event.preventDefault();
    turn(event.key === 'Home' ? -index : event.key === 'End' ? count - 1 - index : event.key === 'ArrowRight' ? 1 : -1);
  }, options);
  function start(event, mode, target) {
    if (gesture || !event.isPrimary || event.button !== 0) return;
    if (mode === 'drag' && event.target.closest('a, button, input, select, textarea, [data-wheel-dial]')) return;
    width = track.clientWidth;
    const rect = target.getBoundingClientRect(), cx = rect.x + rect.width / 2, cy = rect.y + rect.height / 2;
    gesture = { id:event.pointerId, mode, target, start:position, x:event.clientX, y:event.clientY, dx:0, horizontal:false, cx, cy, angle:Math.atan2(event.clientY-cy,event.clientX-cx) };
    target.setPointerCapture(event.pointerId);
    if (mode === 'twist') { event.preventDefault(); dial.focus({preventScroll:true}); }
  }
  track.addEventListener('pointerdown', event => start(event,'drag',track), options);
  dial.addEventListener('pointerdown', event => start(event,'twist',dial), options);
  root.addEventListener('pointermove', event => {
    const g = gesture; if (!g || g.id !== event.pointerId) return;
    if (g.mode === 'twist') {
      // Ignore the unstable centre; unwrap +/-180 so a full turn never jumps backwards.
      if (Math.hypot(event.clientX-g.cx,event.clientY-g.cy) < 5) return;
      const angle = Math.atan2(event.clientY-g.cy,event.clientX-g.cx);
      const delta = Math.atan2(Math.sin(angle-g.angle),Math.cos(angle-g.angle));
      position += delta / (Math.PI * 2 / count); g.angle = angle;
    } else {
      g.dx = event.clientX-g.x;
      const dy = event.clientY-g.y;
      if (!g.horizontal) {
        if (Math.abs(dy)>12 && Math.abs(dy)>Math.abs(g.dx)*1.3) { finish(true); return; }
        if (Math.abs(g.dx)<6 || Math.abs(g.dx)<Math.abs(dy)*1.3) return;
        g.horizontal = true;
      }
      position = g.start-g.dx/(width*(mobile.matches ? .75 : .22));
    }
    root.classList.add('wheel-dragging'); render();
  }, options);
  root.addEventListener('pointerup', event => { if (gesture?.id === event.pointerId) finish(); }, options);
  for (const type of ['pointercancel','lostpointercapture']) root.addEventListener(type,event=>{ if (gesture?.id === event.pointerId) finish(true); },options);
  track.addEventListener('dragstart', event => event.preventDefault(), options);
  let resizeFrame=0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame=requestAnimationFrame(()=>{
      const nextWidth=track.clientWidth;if(nextWidth===width)return;
      finish(true);width=nextWidth;render();
    });
  });
  observer.observe(track);
  mobile.addEventListener('change',()=>{ finish(true); width=track.clientWidth; render(); },options);
  const cometVisibility=new IntersectionObserver(entries=>{root.dataset.cometInView=String(entries.some(entry=>entry.isIntersecting));});
  cometVisibility.observe(root);root.dataset.pageVisible=String(!document.hidden);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) finish(true);root.dataset.pageVisible=String(!document.hidden); },options);
  announce();refreshFocus();
  const jump=requested&&initial>0?requestAnimationFrame(()=>root.scrollIntoView({block:'center',behavior:'instant'})):null;
  return { destroy() { cancelAnimationFrame(resizeFrame);if(jump!==null)cancelAnimationFrame(jump);finish(true); clearPortraitGesture(); lifetime.abort(); observer.disconnect(); thumbObserver.disconnect(); cometVisibility.disconnect(); if(focus.open)focus.close();focus.remove(); } };
}
