// Decorative timelines only. Never move text, hit targets or the source geometry.
// Browser animation timelines pause offscreen; Still cancels them immediately.
export function mountAmbient(main) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)'), lifetime = new AbortController();
  const entries = [], copies = [];
  const all = selector => main ? [...main.querySelectorAll(selector)] : [];
  const allowed = () => !document.hidden && !reduced.matches && !document.body.classList.contains('still');
  function sync(entry) {
    if (!allowed()) { entry.animation?.cancel(); entry.animation = null; return; }
    if (!entry.visible) { entry.animation?.pause(); return; }
    if (!entry.animation) {
      entry.animation = entry.el.animate(entry.frames, entry.options);
      entry.animation.id = 'palace-ambient';
    } else entry.animation.play();
  }
  const observer = new IntersectionObserver(records => {
    for (const record of records) for (const entry of entries.filter(e => e.el === record.target)) {
      entry.visible = record.isIntersecting; sync(entry);
    }
  });
  function add(el, frames, duration, delay = 0, easing = 'ease-in-out') {
    const entry = { el, frames, options:{duration,delay,iterations:Infinity,easing}, visible:false, animation:null };
    entries.push(entry); observer.observe(el);
  }
  for (const el of all('.system-galaxy, #realm-galaxy')) {
    add(el, [{transform:'rotate(-8deg) scale(1.04)'},{transform:'rotate(8deg) scale(1.1)'},{transform:'rotate(-8deg) scale(1.04)'}], 70000);
  }
  for (const el of all('.system-nebula')) {
    add(el, [{transform:'translate(-2%,1%) scale(1)',opacity:.55},{transform:'translate(3%,-2%) scale(1.15)',opacity:.95},{transform:'translate(-2%,1%) scale(1)',opacity:.55}], 18000);
  }
  for (const [i, el] of all('.system-focus-map .constellation-halo, .realm-star .star-orb').entries()) {
    add(el, [{opacity:.45},{opacity:1},{opacity:.45}], 5000 + i % 4 * 900, -i * 600);
  }
  for (const el of all('.system-focus-map .constellation-diamond')) {
    el.style.transformBox = 'fill-box'; el.style.transformOrigin = 'center';
    add(el, [{transform:'rotate(0deg)'},{transform:'rotate(180deg)'}], 30000);
  }
  // Sparse signals preserve the recorded direction and leave the rest dark.
  for (const [i, edge] of all('.system-focus-map .constellation-edge:not(.contains)').slice(0,3).entries()) {
    const path = edge.querySelector('.edge-filament').cloneNode();
    path.setAttribute('class','ambient-packet'); path.setAttribute('pathLength','100');
    path.setAttribute('aria-hidden','true'); edge.append(path); copies.push(path);
    add(path, [
      {strokeDashoffset:'12',opacity:0},
      {strokeDashoffset:'-5',opacity:.9,offset:.12},
      {strokeDashoffset:'-104',opacity:0,offset:.7},
      {strokeDashoffset:'-104',opacity:0},
    ], 6500, -i * 1900);
  }
  // Local accents are decoration, not progress indicators or learning mechanics.
  for (const [i,el] of all('.tongue-coordinate > span').entries())
    add(el,[{transform:'rotate(0deg)',opacity:.5},{transform:'rotate(180deg)',opacity:1},{transform:'rotate(360deg)',opacity:.5}],24000+i*1700,-i*2100,'linear');
  function archiveAccents() {
    for (let i=entries.length-1;i>=0;i--) if (!entries[i].el.isConnected) {
      entries[i].animation?.cancel(); observer.unobserve(entries[i].el); entries.splice(i,1);
    }
    for (const [i,el] of all('.archive-emblem').entries())
      if (!entries.some(entry=>entry.el===el)) add(el,[{opacity:.6},{opacity:1},{opacity:.6}],8000+i*700,-i*1300);
  }
  archiveAccents();
  main?.querySelector('.archive-page')?.addEventListener('palace-reading-render',archiveAccents,{signal:lifetime.signal});
  for (const host of all('.archive-page .atlas-heading, .tongues-page .page-heading, .tongue-today, .tongue-galaxy')) {
    const rail = document.createElement('span'); rail.className='ambient-meridian'; rail.setAttribute('aria-hidden','true');
    const light = document.createElement('i'); rail.append(light); host.classList.add('has-ambient-meridian'); host.append(rail); copies.push(rail);
    add(light,[{transform:'translateX(0)',opacity:0},{opacity:.85,offset:.15},{opacity:.85,offset:.85},{transform:'translateX(150px)',opacity:0}],14000,-4000,'linear');
  }
  const refresh = () => entries.forEach(sync);
  for (const [target,type] of [[document,'palace-still-change'],[document,'visibilitychange'],[reduced,'change']])
    target.addEventListener(type,refresh,{signal:lifetime.signal});
  return { destroy() { lifetime.abort(); observer.disconnect(); entries.forEach(e => e.animation?.cancel()); copies.forEach(el => el.remove()); } };
}
