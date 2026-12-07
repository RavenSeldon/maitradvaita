// Finite arrivals. No timeline, timer or frame loop runs once an interaction settles.
export function mountMotion(main) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const lifetime = new AbortController(), active = new Map();
  let disposed = false;
  const allowed = () => !disposed && !document.hidden && !reduced.matches && !document.body.classList.contains('still');
  const stop = () => { for (const a of active.values()) a.cancel(); active.clear(); };
  function arrive(target, { distance = 6, duration = 480, delay = 0 } = {}) {
    active.get(target)?.cancel();
    if (!allowed() || !target?.isConnected) return;
    const animation = target.animate([
      { opacity: .65, transform: `translateY(${distance}px)` },
      { opacity: 1, transform: 'translateY(0)' },
    ], { duration, delay, easing: 'cubic-bezier(.2,.7,.25,1)' });
    animation.id = 'palace-arrival';
    active.set(target, animation);
    const release = () => { if (active.get(target) === animation) active.delete(target); };
    animation.finished.then(() => { release(); animation.cancel(); }, release);
  }
  const on = (target, type, fn, options = {}) => target.addEventListener(type, fn, { ...options, signal:lifetime.signal });
  on(document, 'palace-still-change', e => { if (e.detail) stop(); });
  on(reduced, 'change', e => { if (e.matches) stop(); });
  on(document, 'visibilitychange', () => { if (document.hidden) stop(); });
  on(document, 'toggle', e => {
    if (e.target.tagName !== 'DETAILS' || !main.contains(e.target)) return;
    if (!e.target.open) { for (const [el, a] of active) if (e.target.contains(el)) { a.cancel(); active.delete(el); } return; }
    [...e.target.children].filter(el => el.tagName !== 'SUMMARY').slice(0, 4)
      .forEach((el, i) => arrive(el, { distance:3, duration:360, delay:i * 35 }));
  }, { capture:true });
  const panels = [...document.querySelectorAll('#search-dialog, #layers-panel, #music-panel')];
  const observer = new MutationObserver(records => {
    for (const panel of new Set(records.map(r => r.target))) {
      const open = panel.tagName === 'DIALOG' ? panel.open : !panel.hidden;
      if (open) arrive(panel, { distance:8, duration:420 });
      else { active.get(panel)?.cancel(); active.delete(panel); }
    }
  });
  panels.forEach(panel => observer.observe(panel, { attributes:true, attributeFilter:['hidden', 'open'] }));
  return {
    enter({ animate = true } = {}) { stop(); if (animate) arrive(main, { distance:5, duration:560 }); },
    destroy() { disposed = true; stop(); lifetime.abort(); observer.disconnect(); },
  };
}
