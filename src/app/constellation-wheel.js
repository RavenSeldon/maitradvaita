// Hand-driven portrait orbit. No autoplay, inertia timer or network work.
export function mountConstellationWheel(root) {
  if (!root) return { destroy() {} };
  const lifetime = new AbortController(), options = { signal: lifetime.signal };
  const mobile = matchMedia('(max-width: 700px)');
  const track = root.querySelector('.author-constellation-cast');
  const all = [...track.querySelectorAll('.author-star')];
  const author = all.find(figure => figure.classList.contains('author-star-central'));
  const slides = [author, ...all.filter(figure => figure !== author)];
  const names = slides.map(slide => slide === author ? 'Itachi · Author' : slide.querySelector('figcaption strong').textContent.trim());
  const status = root.querySelector('.author-wheel-status'), dial = root.querySelector('[data-wheel-dial]');
  const dots = slides.map(() => document.createElement('i'));
  root.querySelector('.author-wheel-dots').replaceChildren(...dots);
  const count = slides.length, degrees = 360 / count;
  let index = 0, position = 0, gesture = null, width = track.clientWidth;
  const wrap = n => ((n % count) + count) % count;
  function render() {
    root.classList.add('wheel-ready');
    root.setAttribute('aria-roledescription', 'carousel');
    root.style.setProperty('--wheel-angle', `${-25 + position * degrees}deg`);
    root.dataset.wheelPosition = String(position);
    slides.forEach((slide, i) => {
      let offset = wrap(i - position);
      if (offset > count / 2) offset -= count;
      const angle = offset * Math.PI * 2 / count, distance = Math.abs(offset);
      const shown = distance < (mobile.matches ? 1.65 : 2.65);
      slide.style.setProperty('--orbit-x', `${Math.sin(angle) * width * (mobile.matches ? 1.25 : .40)}px`);
      slide.style.setProperty('--orbit-y', `${(1 - Math.cos(angle)) * (mobile.matches ? 14 : -55)}px`);
      slide.style.setProperty('--orbit-scale', Math.max(.40, 1 - distance * (mobile.matches ? .30 : .19)));
      slide.style.setProperty('--orbit-tilt', `${offset * (mobile.matches ? -3 : -4)}deg`);
      slide.style.setProperty('--orbit-opacity', shown ? Math.max(.2, 1 - distance * .25) : 0);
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
    root.dataset.wheelIndex = String(index);
    dial.setAttribute('aria-valuemax', String(count));
    dial.setAttribute('aria-valuenow', String(index + 1));
    dial.setAttribute('aria-valuetext', `${names[index]}, ${index + 1} of ${count}`);
    render();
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
  const observer = new ResizeObserver(() => { finish(true); width=track.clientWidth; render(); });
  observer.observe(track);
  mobile.addEventListener('change',()=>{ finish(true); width=track.clientWidth; render(); },options);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) finish(true); },options);
  announce();
  return { destroy() { finish(true); lifetime.abort(); observer.disconnect(); } };
}
