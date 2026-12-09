import { mountSkyline } from './skyline.js';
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

// The door (Baracus, 2026-12-09 †; Galactic Portal Einstein Edition — Cyberwakanda hyper-neon inside the arch by Gemmi, 2026-12-09 †):
// an original carved threshold whose adire-indigo leaf and eight-spoked wheel open onto a midnight-black
// starry galactic portal with a hyper-fluorescent Einstein ring, tilted accretion disk, and subtle Wakandan
// geometric harmonics clipped strictly inside the doorway arch (zero clutter outside the frame).
const DOOR_SVG = `<svg viewBox="0 0 160 210" class="threshold-door" data-knock aria-hidden="true" focusable="false"><defs><pattern id="th-adire" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#0d1330"/><circle cx="10" cy="10" r="6" fill="none" stroke="#3b4f9a" stroke-width="1"/><circle cx="10" cy="10" r="2.6" fill="none" stroke="#5d73c4" stroke-width=".8"/><circle cx="10" cy="10" r=".9" fill="#8fa2e6"/><path d="M0 0h3M17 0h3M0 20h3M17 20h3M0 0v3M20 0v3M0 17v3M20 17v3" stroke="#3b4f9a" stroke-width=".8"/></pattern><linearGradient id="th-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#00f5ff" stop-opacity=".68"/><stop offset=".42" stop-color="#b84dff" stop-opacity=".38"/><stop offset=".78" stop-color="#ffe14d" stop-opacity=".2"/><stop offset="1" stop-color="#010206" stop-opacity="0"/></linearGradient><radialGradient id="er-void" cx="50%" cy="54%" r="64%"><stop offset="0%" stop-color="#0b0520"/><stop offset="42%" stop-color="#040410"/><stop offset="100%" stop-color="#010206"/></radialGradient><radialGradient id="er-corona" cx="50%" cy="50%" r="50%"><stop offset="34%" stop-color="#000" stop-opacity="0"/><stop offset="48%" stop-color="#ffffff" stop-opacity="1"/><stop offset="58%" stop-color="#00f5ff" stop-opacity=".95"/><stop offset="72%" stop-color="#b84dff" stop-opacity=".78"/><stop offset="86%" stop-color="#ff2df0" stop-opacity=".42"/><stop offset="100%" stop-color="#010206" stop-opacity="0"/></radialGradient><linearGradient id="er-disk-beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#b84dff" stop-opacity=".1"/><stop offset="18%" stop-color="#00f5ff" stop-opacity="1"/><stop offset="42%" stop-color="#ffffff" stop-opacity="1"/><stop offset="60%" stop-color="#ffe14d" stop-opacity="1"/><stop offset="82%" stop-color="#ff2df0" stop-opacity=".92"/><stop offset="100%" stop-color="#b84dff" stop-opacity="0"/></linearGradient><filter id="er-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><clipPath id="er-arch-clip"><path d="M34 206V76Q80 28 126 76v130Z"/></clipPath><mask id="leaf-oculus"><rect width="160" height="210" fill="#fff"/><circle cx="80" cy="122" r="16.5" fill="#000"/></mask></defs><g class="er-bridge" clip-path="url(#er-arch-clip)"><rect x="30" y="30" width="100" height="178" fill="url(#er-void)"/><g class="er-stars"><circle cx="44" cy="60" r=".9"/><circle cx="116" cy="64" r="1.1"/><circle cx="60" cy="70" r=".7"/><circle cx="98" cy="74" r=".9"/><circle cx="80" cy="48" r="1.2"/><circle cx="40" cy="92" r=".8"/><circle cx="120" cy="88" r=".8"/><circle cx="52" cy="96" r=".6"/><circle cx="108" cy="100" r=".7"/><circle cx="42" cy="144" r=".9"/><circle cx="118" cy="140" r=".8"/><circle cx="50" cy="166" r="1.1"/><circle cx="110" cy="168" r="1"/><circle cx="64" cy="184" r=".8"/><circle cx="96" cy="188" r="1.1"/><circle cx="80" cy="196" r=".8"/><circle cx="70" cy="58" r=".6"/><circle cx="90" cy="60" r=".7"/><circle cx="46" cy="188" r=".7"/><circle cx="114" cy="190" r=".8"/></g><g class="er-portal-core"><polygon points="80,82 118,122 80,162 42,122" class="er-wakanda-diamond"/><circle cx="80" cy="122" r="38" fill="url(#er-corona)" class="er-corona"/><g transform="rotate(-15 80 122)" filter="url(#er-glow)"><ellipse cx="80" cy="122" rx="46" ry="10.5" class="er-disk-halo"/><ellipse cx="80" cy="122" rx="43" ry="8.4" class="er-disk-back"/></g><path d="M54 121A26 26 0 0 1 106 121" class="er-lens-arc top" filter="url(#er-glow)"/><path d="M58 124A22 22 0 0 0 102 124" class="er-lens-arc bot" filter="url(#er-glow)"/><circle cx="80" cy="122" r="15.2" class="er-horizon"/><circle cx="80" cy="122" r="16.2" class="er-photon-ring" filter="url(#er-glow)"/><g transform="rotate(-15 80 122)"><path d="M37 122A43 8.4 0 0 0 123 122" class="er-disk-front" filter="url(#er-glow)"/><path d="M44 122.6A36 5.6 0 0 0 112 122.6" class="er-disk-core"/></g></g></g><g class="light"><path d="M36 206 80 70 124 206Z" fill="url(#th-light)"/></g><path d="M14 206V66Q80-6 146 66v140" class="frame"/><path d="M22 206V70Q80 6 138 70v136" class="frame inner"/><path d="M14 66l-8 4M146 66l8 4M80 6v-6" class="frame tick"/><g class="leaf"><path d="M34 206V76Q80 28 126 76v130Z" fill="url(#th-adire)" mask="url(#leaf-oculus)" class="leaf-face"/><path d="M34 206V76Q80 28 126 76v130" class="leaf-edge"/><g class="knocker"><circle cx="80" cy="122" r="17" class="rim"/><g class="spokes"><path d="M80 122 L95.00 122.00"/><path d="M80 122 L90.61 132.61"/><path d="M80 122 L80.00 137.00"/><path d="M80 122 L69.39 132.61"/><path d="M80 122 L65.00 122.00"/><path d="M80 122 L69.39 111.39"/><path d="M80 122 L80.00 107.00"/><path d="M80 122 L90.61 111.39"/></g><circle cx="80" cy="122" r="4" class="hub"/></g></g><circle cx="80" cy="122" r="17" class="shock"/><circle cx="80" cy="122" r="17" class="shock two"/><path d="M2 206h156" class="sill"/></svg>`;

function html() {
  return `<div class="threshold" role="dialog" aria-modal="true" aria-labelledby="threshold-title" lang="en" translate="no"><div class="threshold-card" data-step="knock"><span class="threshold-bloom" aria-hidden="true"></span>
  <span class="threshold-hud tl" aria-hidden="true"></span><span class="threshold-hud tr" aria-hidden="true"></span><span class="threshold-hud bl" aria-hidden="true"></span><span class="threshold-hud br" aria-hidden="true"></span>
  <p class="threshold-kicker"><span lang="yo">Ẹ káàbọ̀</span><span class="threshold-kicker-rest"><i aria-hidden="true">· </i>a first visit · from the Author †</span></p>
  <div class="threshold-knock">
    ${DOOR_SVG}
    <h2 id="threshold-title">A door. <em>Closed.</em></h2>
    <p class="threshold-lede" aria-live="polite">Someone is home. Nobody comes to the door for free.</p>
    <p class="threshold-stance" aria-hidden="true"><span>Stance · open palm</span><span>Age · young</span><span>Falls · none yet</span></p>
    <button type="button" class="threshold-primary" data-knock><span class="threshold-wheel" aria-hidden="true">☸</span> Knock</button>
    <button type="button" class="threshold-quiet" data-threshold-wander>Walk past it</button>
  </div>
  <div class="threshold-answer" hidden>
    <h2 id="threshold-answer-title">Why should you enter? <em>Because you knocked.</em></h2>
    <p class="threshold-lede">I’m Ben Amuwo: researcher, writer, solo developer, and this is my mind palace, that is to say my research, my care work, my play and the myths that hold them together, laid out as a cosmos you can walk through.</p>
    <p class="threshold-lede">Enter because nothing in here is finished: a question nobody has answered yet, a story that grew its own language, a wheel you only learn by falling off it. Nothing here will flatter you. Every claim carries its source; every myth is marked as one. And the palace will remember what you came for.</p>
    <p class="threshold-ask">So: what did you come for?</p>
    <div class="threshold-doors">${DOORS.map((d, i) => d.hidden ? '' : `<button type="button" data-threshold="${i}"><span class="threshold-mark" aria-hidden="true">${d.mark}</span><span><strong>${d.title}</strong><small>${d.line}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div>
    <p class="threshold-foot"><button type="button" class="threshold-astra" data-astra title="Make a wish">Per Aspera, Ad Astra.</button><span class="threshold-star" aria-hidden="true"></span> <span>You can knock again under “How to enter”.</span></p>
  </div>
  <div class="threshold-street" hidden>
    <p class="threshold-kicker">No knock · the long way †</p>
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
  intro.insertAdjacentHTML('beforeend', `<p class="threshold-return" lang="en" translate="no"><span>Welcome back †</span> ${d.back}${auraLit() ? ' <em class="threshold-aura">Ariela is lit now; the light reached this far. †</em>' : ''}${d.backHref ? ` <a href="${d.backHref}">${d.backLabel}</a>` : ''}</p>`);
}

// The night watch (Baracus, 2026-12-09 †): between eleven at night and five in the morning, by the visitor's own
// clock, the cosmos adds one quiet line under its title. Nothing is stored and nothing moves.
function nightWatch() {
  const h = new Date().getHours(), intro = document.querySelector('.cosmos-intro');
  if (!(h >= 23 || h < 5) || !intro || intro.querySelector('.threshold-night')) return;
  intro.insertAdjacentHTML('beforeend', '<p class="threshold-night" lang="en" translate="no"><span aria-hidden="true">☾</span> It is late where you are. The palace keeps its own lights; you may rest. It will remember what you came for. †</p>');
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
  const city = mountSkyline(root, { seed: 7, horizon: .74, className: 'skyline-knock', frame: true, wake: true, spire: W => W < 560 ? .8 : (3 + Math.min(720, W - 48) / W) / 4 });
  const close = (door = null) => {
    set(KEY, 'yes'); if (door) set(FOR, door.id);
    root.remove(); document.body.classList.remove('threshold-open');
    document.removeEventListener('keydown', keys, true);
    if (door?.href) location.hash = door.href;
    else { greetReturn(); (before?.focus ? before : document.querySelector('.sanctum'))?.focus?.({ preventScroll: true }); }
  };
  const buttons = () => [...root.querySelectorAll('button')].filter(b => !b.closest('[hidden]'));
  function keys(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(DOORS[3]); }
    if (e.key === 'Tab') { const b = buttons(), i = b.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); b.at(-1).focus(); } else if (!e.shiftKey && i === b.length - 1) { e.preventDefault(); b[0].focus(); } }
  }
  document.addEventListener('keydown', keys, true);
  root.addEventListener('click', e => {
    if (e.target.closest('[data-astra]')) { shootingStar(root); return; }
    if (e.target.closest('[data-knock]')) {
      if (card.dataset.step === 'knocked') return;
      card.dataset.step = 'knocked';
      // The knock wakes the city (Baracus †): one wave of rose and gold, out from the knocker, once.
      const door = root.querySelector('svg.threshold-door')?.getBoundingClientRect();
      city?.wake(door?.width ? door.left + door.width / 2 : '50%', door?.width ? door.top + door.height * 122 / 210 : '40%');
      // Three raps you can feel, on phones that allow it (Baracus †). Once, never with reduced motion or Still.
      if (!document.body.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { navigator.vibrate?.([14, 70, 14, 70, 36]); } catch { /* optional */ } }
      const answer = () => { root.querySelector('.threshold-knock').hidden = true; root.querySelector('.threshold-answer').hidden = false; root.setAttribute('aria-labelledby', 'threshold-answer-title'); buttons()[0].focus({ preventScroll: true }); };
      const quick = document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      // The joke tells itself while the door opens (Baracus †): knock, knock; who's there; you are.
      const lede = root.querySelector('.threshold-knock .threshold-lede');
      if (quick) answer(); else { lede.textContent = 'Knock, knock.'; setTimeout(() => { lede.textContent = 'Knock, knock. Who’s there?'; }, 700); setTimeout(answer, 1900); }
      return;
    }
    // Walking past is not leaving: the street opens, tempered by the same light (Baracus †).
    if (e.target.closest('[data-threshold-wander]')) {
      card.dataset.step = 'street'; root.classList.add('on-street');
      city?.wake('50%', '100%'); // walking past, the city wakes from the street up (†)
      root.querySelector('.threshold-knock').hidden = true; root.querySelector('.threshold-street').hidden = false;
      root.setAttribute('aria-labelledby', 'threshold-street-title'); buttons()[0].focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-threshold-turn]')) {
      card.dataset.step = 'knock'; root.classList.remove('on-street');
      root.querySelector('.threshold-street').hidden = true; root.querySelector('.threshold-knock').hidden = false;
      root.setAttribute('aria-labelledby', 'threshold-title'); root.querySelector('.threshold-primary[data-knock]')?.focus({ preventScroll: true });
      return;
    }
    if (e.target.closest('[data-threshold-strive]')) return close(DOORS.find(d => d.id === 'strive'));
    if (e.target.closest('[data-threshold-drift]')) return close(DOORS[3]);
    if (e.target.closest('a[href^="#/"]')) { set(KEY, 'yes'); root.remove(); document.body.classList.remove('threshold-open'); document.removeEventListener('keydown', keys, true); return; }
    const b = e.target.closest('[data-threshold]');
    if (b) return close(DOORS[+b.dataset.threshold]);
    if (e.target === root) close(DOORS[3]);
  });
  buttons()[0].focus({ preventScroll: true });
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
