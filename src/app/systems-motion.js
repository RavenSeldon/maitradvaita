import { STAGE } from './constellation.js';
// Keep the same constellation spatially continuous across a Systems selection.
// Measurements are taken once per navigation; WAAPI does the finite interpolation.
const maps = host => [...host.querySelectorAll('[data-system-map]')];
const fitted = rect => {
  const width = Math.min(rect.width, rect.height * STAGE.width / STAGE.height);
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2, width };
};
export function captureSystems(host) {
  const items = new Map();
  for (const holder of maps(host)) {
    const svg = holder.querySelector('svg'), r = svg.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    items.set(holder.dataset.systemMap, { rect:r.toJSON(), fit:fitted(r), svg:svg.cloneNode(true) });
  }
  return { id:host.dataset.system, realm:host.dataset.realm, items,
    order:[...host.querySelectorAll('.system-selector a')].map(a => a.getAttribute('href')),
    focus:document.activeElement?.closest('.system-selector a, .system-neighbor, .realm-ribbon a')?.getAttribute('href') };
}

export function glideSystems(host, previous) {
  const lifetime = new AbortController(), reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const animations = new Set(); let ghost = null;
  const stop = () => { for (const a of animations) a.cancel(); animations.clear(); ghost?.remove(); ghost = null; };
  const on = (target, type, fn) => target.addEventListener(type, fn, { signal:lifetime.signal });
  on(document, 'palace-still-change', e => { if (e.detail) stop(); });
  on(reduced, 'change', e => { if (e.matches) stop(); });
  on(window, 'resize', stop);
  on(document, 'visibilitychange', () => { if (document.hidden) stop(); });
  const play = (el, frames, duration = 1250) => {
    const a = el.animate(frames, { duration, easing:'cubic-bezier(.22,.7,.18,1)' });
    a.id = 'system-glide'; animations.add(a);
    a.finished.then(() => { animations.delete(a); a.cancel(); if (el === ghost) { ghost.remove(); ghost = null; } }, () => animations.delete(a));
  };
  const selected = host.dataset.system;
  if (previous?.id && selected && previous.id !== selected && previous.realm === host.dataset.realm &&
      !reduced.matches && !document.body.classList.contains('still') && !document.hidden) {
    const focus = host.querySelector('.system-focus-map svg');
    const target = fitted(focus.getBoundingClientRect());
    const from = previous.items.get(selected)?.fit;
    const old = previous.items.get(previous.id);
    const order = previous.order;
    const direction = from ? Math.sign(from.x - target.x) || 1 :
      Math.sign(order.indexOf(`#/systems/${selected}`) - order.indexOf(`#/systems/${previous.id}`)) || 1;
    const offset = from ? from.x - target.x : direction * Math.min(target.width * .65, 320);
    const rise = from ? from.y - target.y : -12;
    const scale = from ? from.width / target.width : .78;
    // A side preview grows along its actual path into the centre. The previous
    // full constellation recedes into its new preview (or beyond the viewport).
    play(focus, [
      { transform:`perspective(1100px) translate3d(${offset}px,${rise}px,-240px) scale(${scale}) rotateY(${-direction * 58}deg) rotate(${direction * 9}deg)`, opacity:from ? .5 : 0 },
      { transform:`perspective(1100px) translate3d(${offset * .38}px,-28px,-90px) scale(.84) rotateY(${-direction * 24}deg) rotate(${direction * 3}deg)`, opacity:.95, offset:.52 },
      { transform:'perspective(1100px) translate3d(0,0,0) scale(1) rotateY(0deg) rotate(0deg)', opacity:1 },
    ]);
    const title = host.querySelector('.system-description');
    play(title, [{opacity:.25,transform:`translateX(${direction * 22}px)`},{opacity:1,transform:'translateX(0)'}], 650);
    const candidate = maps(host).find(el => el.dataset.systemMap === previous.id)?.querySelector('svg');
    const outgoing = candidate?.getBoundingClientRect().width ? candidate : null;
    if (old) {
      const theater = host.querySelector('.system-theater'), bounds = theater.getBoundingClientRect();
      ghost = old.svg;
      ghost.classList.add('system-departing');
      ghost.setAttribute('aria-hidden','true'); ghost.setAttribute('inert',''); ghost.setAttribute('data-i18n-off','');
      ghost.querySelectorAll('a').forEach(a => { a.removeAttribute('href'); a.setAttribute('tabindex','-1'); });
      ghost.querySelectorAll('.edge-head,.edge-signal,.ambient-packet').forEach(p => p.remove());
      Object.assign(ghost.style, { left:`${old.rect.x - bounds.x}px`, top:`${old.rect.y - bounds.y}px`, width:`${old.rect.width}px`, height:`${old.rect.height}px` });
      theater.appendChild(ghost);
      const end = outgoing ? fitted(outgoing.getBoundingClientRect()) : { x:target.x - direction * target.width, y:target.y, width:target.width * .3 };
      play(ghost, [
        {transform:'perspective(1100px) translate3d(0,0,0) scale(1) rotateY(0deg) rotate(0deg)',opacity:.85},
        {transform:`perspective(1100px) translate3d(${(end.x - old.fit.x) * .58}px,35px,-180px) scale(.7) rotateY(${direction * 42}deg) rotate(${-direction * 6}deg)`,opacity:.45,offset:.55},
        {transform:`perspective(1100px) translate3d(${end.x - old.fit.x}px,${end.y - old.fit.y}px,-280px) scale(${end.width / old.fit.width}) rotateY(${direction * 65}deg) rotate(${-direction * 9}deg)`,opacity:0},
      ]);
    }
    for (const holder of maps(host).filter(el => !el.classList.contains('system-focus-map'))) {
      const svg = holder.querySelector('svg');
      if (!svg.getBoundingClientRect().width) continue;
      if (holder.dataset.systemMap === previous.id) {
        play(svg, [{opacity:0},{opacity:0,offset:.45},{opacity:1}]);
      } else {
        const end = fitted(svg.getBoundingClientRect()), start = previous.items.get(holder.dataset.systemMap)?.fit;
        play(svg, [{transform:`translate(${start ? start.x - end.x : direction * 80}px,${start ? start.y - end.y : 0}px) scale(${start ? start.width / end.width : .8})`,opacity:.2},{transform:'translate(0,0) scale(1)',opacity:1}]);
      }
    }
  }
  return { destroy() { stop(); lifetime.abort(); } };
}
