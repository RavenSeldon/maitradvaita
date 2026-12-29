import { mountConstellationWheel } from './constellation-wheel.js?v=midnight-20261221';
import { mountNenoclock } from './nenoclock.js';
import { authorNeon } from './author-neon.js?v=midnight-20261221';
import { mountSkyline } from './skyline.js';
import { mountPortal } from './portal.js';
// The Threshold (Baracus, 2026-12-09 †). A first visit knocks; the door answers why to enter,
// asks one question, and places you where the answer lives. The palace remembers the answer:
// the cosmos greets you by it next time, and the Council's first words change. No loop, no tracking:
// this browser keeps only that it was welcomed and what it came for.
const KEY = 'palace-welcomed-v1', FOR = 'palace-came-for-v1';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch { /* optional */ } };
const welcomed = () => get(KEY) === 'yes' || get(KEY) === null && !storageWorks();
function storageWorks() { try { localStorage.setItem('palace-probe', '1'); localStorage.removeItem('palace-probe'); return true; } catch { return false; } }

export const DOORS = [
  { id: 'work', href: '#/node/seventh-seat', mark: 'VII', title: 'The work', line: 'Six districts, one river, and a seventh community downstream with no seat at the table. Start with the question I keep asking.',
    back: 'You came for the work. The seventh chair is still empty; the river has not stopped.', backHref: '#/node/seventh-seat', backLabel: 'Back to the Seventh Seat ↗' },
  { id: 'story', href: '#/chamber/schrodingers-civilization/tale', mark: '◇', title: 'A story', line: 'How an incident became a record, the record became a story, and a research project grew a language of its own.',
    back: 'You came for a story. The tale kept your place; the cat is still both.', backHref: '#/chamber/schrodingers-civilization/tale', backLabel: 'Back to the tale ↗' },
  { id: 'play', href: '#/node/motif-council-threshold', mark: '☸', title: 'To play', line: 'Your inner council argues at a door. Fail, learn, grow older, go round the wheel. No scores; only what you carry.',
    back: 'You came to play. The council has been arguing about you since you left.', backHref: '#/node/motif-council-threshold', backLabel: 'Back to the wheel ↗' },
  { id: 'wander', href: null, mark: '✧', title: 'Just to wander', line: 'Stay in the cosmos. Every galaxy is a door, and the centre, 不二, opens all of them.',
    back: 'You came to wander. Good. The cosmos turned a little while you were away; nothing else moved.', backHref: null, backLabel: '' },
  // The long way (Baracus, 2026-12-09 †): not offered as a door; it is where walking past the knock leads.
  { id: 'strive', hidden: true, href: '#/node/motif-council-threshold', mark: '☸', title: 'The long way', line: 'Walked past the door; took the street and the climb instead.',
    back: 'You came the long way. The wheel kept your place, and the road is still uphill.', backHref: '#/node/motif-council-threshold', backLabel: 'Back to the climb ↗' },
];
export const cameFor = () => { const v = get(FOR); return DOORS.some(d => d.id === v) ? v : null; };

// Ariela's aura (Baracus, 2026-12-09 †): once Lucifer has carried a light into Ariela (the Lightbringer
// level-up), a rose-gold glow spreads through the knock, the Threshold, the cosmos greeting and the Council.
// Ariela still holds no works; the aura is only light, kept in this browser, and it never loops.
export const auraLit = () => { try { const l = JSON.parse(localStorage.getItem('palace-council-levels-v1') || '[]'); return Array.isArray(l) && l.includes('lightbringer'); } catch { return false; } };
export function markAura() { const lit = auraLit(); document.body.classList.toggle('ariela-aura', lit); return lit; }

// The original knock and choices remain; the doorway is now an inhabitable visual stage.
const PORTAL = `<button type="button" class="portal-mouth" data-knock aria-label="Choose a path through the galactic portal"><canvas class="portal-art" aria-hidden="true"></canvas><span class="portal-centre" aria-hidden="true">不二<span>NOT TWO</span></span></button>`;

function html() {
  return `<div class="threshold threshold-portal" role="dialog" aria-modal="true" aria-labelledby="threshold-title" lang="en" translate="no"><div class="threshold-card" data-step="knock"><div class="threshold-mobile-entry">
    <span class="portal-brand"><span aria-hidden="true">✧</span> Maitrādvaita</span>
    <button type="button" data-enter-map>Enter the palace <span aria-hidden="true">↗</span></button>
    <a href="#/" data-knock role="button">Choose a path</a>
  </div><span class="threshold-bloom" aria-hidden="true"></span>
  <span class="threshold-hud tl" aria-hidden="true"></span><span class="threshold-hud tr" aria-hidden="true"></span><span class="threshold-hud bl" aria-hidden="true"></span><span class="threshold-hud br" aria-hidden="true"></span>
  ${authorNeon()}
  <p class="threshold-kicker"><span lang="yo">Ẹ káàbọ̀</span><span class="threshold-kicker-rest"><i aria-hidden="true">· </i>a first visit · from the Author</span></p>
  <div class="threshold-knock">
    <div class="portal-copy">
      <p class="portal-eyebrow">THE MIND PALACE / BEN AMUWO</p>
      <h2 id="threshold-title">The night<br>is <em>yours.</em></h2>
      <p class="threshold-lede" aria-live="polite">Research, care and a little play. Come through. Take your time.</p>
      <div class="portal-actions"><button type="button" class="threshold-primary" data-threshold-enter>Enter the palace <span aria-hidden="true">↗</span></button><button type="button" class="threshold-quiet" data-threshold-wander>Take the long way</button></div>
      <p class="portal-signature"><span lang="zh-Hant">如實 · 道 · 愛 · 不二</span><span>TRUTH. THE WAY. LOVE. NOT TWO.</span></p>
    </div>
    <div class="portal-stage">${PORTAL}<div class="portal-coordinate" aria-hidden="true"><span>01 / EINSTEIN–ROSEN</span><span>∞ / THE OTHER SIDE</span></div><p class="portal-caption">TOUCH THE PORTAL <span>·</span> CHOOSE A PATH</p></div>
  </div>
  <div class="threshold-answer" hidden>
    <h2 id="threshold-answer-title">You’re through. <em>Choose your orbit.</em></h2>
    <p class="threshold-lede">I’m Ben Amuwo. This is my mind palace: research, writing, care and play, connected as a cosmos you can explore.</p>
    <p class="portal-answer-note">Follow a source. Enter a story. Argue with the Council. Your place is kept in this browser.</p>
    <p class="threshold-ask">So: what did you come for?</p>
    <div class="threshold-doors">${DOORS.map((d, i) => d.hidden ? '' : `<button type="button" data-threshold="${i}"><span class="threshold-mark" aria-hidden="true">${d.mark}</span><span><strong>${d.title}</strong><small>${d.line}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div>
    <p class="threshold-foot"><button type="button" class="threshold-astra" data-astra title="Make a wish">Per Aspera, Ad Astra.</button><span class="threshold-star" aria-hidden="true"></span> <span>You can knock again under “How to enter”.</span></p>
  </div>
  <div class="threshold-street" hidden>
    <p class="threshold-kicker">No knock · the long way</p>
    <h2 id="threshold-street-title">You walked past. <em>The city didn’t.</em></h2>
    <p class="threshold-lede">Nobody is owed a door, so here is the street instead. The whole palace is still open to you; it is only uphill, and the climb is the point.</p>
    <p class="threshold-lede threshold-gloss">This palace keeps an old word for that climb: <i>jihād</i>, which means striving. It reads it as the striving a person does on themself first. That reading leans on a hadith scholars grade weak, and the palace says so in <a href="#/node/motif-water-owed">The water owed</a>.</p>
    <p class="threshold-stance" aria-hidden="true"><span>Stance · walking</span><span>Age · young</span><span>Road · uphill</span></p>
    <button type="button" class="threshold-primary" data-threshold-strive><span class="threshold-wheel" aria-hidden="true">☸</span> Strive</button>
    <button type="button" class="threshold-quiet" data-threshold-turn>Turn back and knock</button>
    <button type="button" class="threshold-quiet" data-threshold-drift>Just let me wander</button>
  </div>
</div></div>`;
}

// The return greeting: one line under the cosmos title, by what you came for.
function greetReturn() {
  const d = DOORS.find(x => x.id === cameFor()), intro = document.querySelector('.cosmos-intro');
  if (!d || !intro || intro.querySelector('.threshold-return')) return;
  intro.insertAdjacentHTML('beforeend', `<p class="threshold-return" lang="en" translate="no"><span>Welcome back</span> ${d.back}${auraLit() ? ' <em class="threshold-aura">Ariela is lit now; the light reached this far.</em>' : ''}${d.backHref ? ` <a href="${d.backHref}">${d.backLabel}</a>` : ''}</p>`);
}

// The night watch (Baracus, 2026-12-09 †): between eleven at night and five in the morning, by the visitor's own
// clock, the cosmos adds one quiet line under its title. Nothing is stored and nothing moves.
function nightWatch() {
  const h = new Date().getHours(), intro = document.querySelector('.cosmos-intro');
  if (!(h >= 23 || h < 5) || !intro || intro.querySelector('.threshold-night')) return;
  intro.insertAdjacentHTML('beforeend', '<p class="threshold-night" lang="en" translate="no"><span aria-hidden="true">☾</span> It is late where you are. The palace keeps its own lights; you may rest. It will remember what you came for.</p>');
}

export function enterCosmos() {
  const heading = document.getElementById('cosmos-title');
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView({ block: 'start', behavior: 'instant' });
}

export function openThreshold({ force = false } = {}) {
  markAura();
  nightWatch();
  mountSkyline(document.querySelector('.cosmos-page'), { seed: 17, horizon: .7, className: 'skyline-horizon', weather: false, awake: true });
  if (!force && welcomed()) { greetReturn(); return; }
  if (document.querySelector('.threshold')) return;
  const before = document.activeElement;
  document.body.insertAdjacentHTML('beforeend', html());
  document.body.classList.add('threshold-open');
  const root = document.querySelector('.threshold'), card = root.querySelector('.threshold-card');
  const portal = mountPortal(root.querySelector('.portal-art'));
  const clock = mountNenoclock(root.querySelector('[data-nenoclock]'));
  const wheel = mountConstellationWheel(root.querySelector('.author-wheel'));
  const lifetime = new AbortController(), timers = new Set();
  const later = (fn, ms) => { const id = setTimeout(() => { timers.delete(id); if (root.isConnected) fn(); }, ms); timers.add(id); };
  const background = [...document.body.children].filter(el => el !== root && !['SCRIPT', 'STYLE'].includes(el.tagName));
  const inertBefore = background.map(el => el.inert);
  background.forEach(el => { el.inert = true; });
  const cleanup = () => { wheel.destroy(); clock.destroy(); timers.forEach(clearTimeout); timers.clear(); portal.destroy(); lifetime.abort(); background.forEach((el, i) => { el.inert = inertBefore[i]; }); };
  let city;
  const streetCity = () => city ||= mountSkyline(root, { seed: 7, horizon: .74, className: 'skyline-knock', frame: true, wake: true, spire: W => W < 560 ? .8 : (3 + Math.min(720, W - 48) / W) / 4 });
  const close = (door = null) => {
    set(KEY, 'yes'); if (door) set(FOR, door.id);
    cleanup(); root.remove(); document.body.classList.remove('threshold-open');
    document.removeEventListener('keydown', keys, true);
    if (door?.href) location.hash = door.href;
    else if (door?.id === 'wander') { greetReturn(); enterCosmos(); }
    else { greetReturn(); (before?.isConnected && before !== document.body ? before : document.querySelector('.sanctum'))?.focus?.({ preventScroll: true }); }
  };
  const buttons = () => [...root.querySelectorAll('button, a[href], summary, select')].filter(b => !b.closest('[hidden]') && !b.disabled && b.getClientRects().length);
  function keys(e) {
    // The nested portrait dialog owns Escape and Tab while it is open.
    if (root.querySelector('.author-portrait-focus[open]')) return;
    if (e.key === ' ' && e.target.matches('a[data-knock]')) { e.preventDefault(); e.target.click(); return; }
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'Tab') { const b = buttons(), i = b.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); b.at(-1).focus(); } else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); } }
  }
  document.addEventListener('keydown', keys, true);
  root.addEventListener('click', e => {
    if (e.target.closest('[data-astra]')) { shootingStar(root); return; }
    if (e.target.closest('[data-threshold-enter], [data-enter-map]')) {
      // The same Midnight artwork tops both views. Land beyond it, at the palace doors.
      const enter = () => {
        if (!root.isConnected) return;
        close();
        enterCosmos();
      };
      if (!root.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return enter();
      root.inert = true;
      const fade = root.animate({ opacity: [1, 0] }, { duration: 180, easing: 'ease-out', fill: 'forwards' });
      fade.onfinish = fade.oncancel = enter;
      return;
    }
    if (e.target.closest('[data-knock]')) {
      e.preventDefault();
      if (card.dataset.step !== 'knock') return;
      card.dataset.step = 'knocked';
      // The knock wakes the city (Baracus †): one wave of rose and gold, out from the knocker, once.
      const door = root.querySelector('.portal-mouth')?.getBoundingClientRect();
      city?.wake(door?.width ? door.left + door.width / 2 : '50%', door?.width ? door.top + door.height / 2 : '40%');
      // Three raps you can feel, on phones that allow it (Baracus †). Once, never with reduced motion or Still.
      if (!document.body.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { navigator.vibrate?.([14, 70, 14, 70, 36]); } catch { /* optional */ } }
      const answer = () => { if (card.dataset.step !== 'knocked') return; timers.forEach(clearTimeout); timers.clear(); card.dataset.step = 'answer'; portal.destroy(); root.querySelector('.threshold-knock').hidden = true; root.querySelector('.threshold-answer').hidden = false; root.scrollTop = 0; root.setAttribute('aria-labelledby', 'threshold-answer-title'); root.querySelector('[data-threshold]')?.focus({ preventScroll: true }); };
      const quick = document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      const lede = root.querySelector('.threshold-knock .threshold-lede');
      const settle = () => { if (document.hidden || document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches) answer(); };
      document.addEventListener('visibilitychange', settle, { signal: lifetime.signal });
      document.addEventListener('palace-still-change', settle, { signal: lifetime.signal });
      matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', settle, { signal: lifetime.signal });
      if (quick) answer(); else { lede.textContent = 'The distance folds. The way opens.'; later(answer, 1500); }

      return;
    }
    // Walking past is not leaving: the street opens, tempered by the same light (Baracus †).
    if (e.target.closest('[data-threshold-wander]')) {
      timers.forEach(clearTimeout); timers.clear();
      card.dataset.step = 'street'; root.classList.add('on-street');
      streetCity()?.wake('50%', '100%'); // walking past, the city wakes from the street up (†)
      root.querySelector('.threshold-knock').hidden = true; root.querySelector('.threshold-street').hidden = false;
      root.scrollTop = 0; root.setAttribute('aria-labelledby', 'threshold-street-title'); root.querySelector('.threshold-street a')?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-threshold-turn]')) {
      card.dataset.step = 'knock'; root.classList.remove('on-street');
      root.querySelector('.threshold-street').hidden = true; root.querySelector('.threshold-knock').hidden = false;
      root.querySelector('.threshold-knock .threshold-lede').textContent = 'Research, care and a little play. Come through. Take your time.';
      root.setAttribute('aria-labelledby', 'threshold-title');
      const gate = root.querySelector('[data-threshold-enter]');
      gate.focus({ preventScroll: true });
      gate.scrollIntoView({ block: 'center', behavior: 'instant' });
      return;
    }
    if (e.target.closest('[data-threshold-strive]')) return close(DOORS.find(d => d.id === 'strive'));
    if (e.target.closest('[data-threshold-drift]')) return close(DOORS[3]);
    if (e.target.closest('a[href^="#/"]')) { set(KEY, 'yes'); cleanup(); root.remove(); document.body.classList.remove('threshold-open'); document.removeEventListener('keydown', keys, true); return; }
    const b = e.target.closest('[data-threshold]');
    if (b) return close(DOORS[+b.dataset.threshold]);
    if (e.target === root) close();
  });
  window.addEventListener('hashchange', () => { if (root.isConnected) close(); }, { signal: lifetime.signal });
  root.tabIndex = -1;
  root.focus({ preventScroll: true });
}

// Whimsy, ad astra (Baracus, 2026-12-09 †). Each plays once per touch and then is gone: no loop, nothing when
// motion is reduced or the palace is Still.
const calm = () => document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
function shootingStar(root) {
  const star = root.querySelector('.threshold-star'); if (!star || calm()) return;
  star.classList.remove('flying'); void star.offsetWidth; star.classList.add('flying');
  try { navigator.vibrate?.(10); } catch { /* optional */ }
}
// Stardust where a finger lands on the cosmos or the door: seven motes, gone in under a second.
function stardust(e) {
  if (e.pointerType === 'mouse' || calm() || !e.target.closest?.('.cosmos-page, .threshold, .realm-page')) return;
  const burst = document.createElement('span'); burst.className = 'stardust'; burst.setAttribute('aria-hidden', 'true');
  burst.style.left = `${e.clientX}px`; burst.style.top = `${e.clientY}px`;
  burst.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--a:${i * 51 + Math.round(Math.random() * 20)}deg;--d:${22 + Math.round(Math.random() * 18)}px"></i>`).join('');
  document.body.append(burst); setTimeout(() => burst.remove(), 900);
}
if (typeof document !== 'undefined' && !globalThis.__palaceStardust) { globalThis.__palaceStardust = true; document.addEventListener('pointerdown', stardust, { passive: true }); }
