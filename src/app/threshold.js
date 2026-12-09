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

// The door (Baracus, 2026-12-09 †; Galactic Einstein-ring portal & dual-sided prism layer by Gemmi, 2026-12-09 †):
// an original carved threshold whose adire-indigo leaf and eight-spoked wheel open onto a gravitationally
// lensed Einstein ring, tilted galactic accretion disk, deep starfield, and one-shot electric arcs on knock.
const DOOR_SVG = `<svg viewBox="0 0 160 210" class="threshold-door" data-knock aria-hidden="true" focusable="false"><defs><pattern id="th-adire" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#0d1330"/><circle cx="10" cy="10" r="6" fill="none" stroke="#3b4f9a" stroke-width="1"/><circle cx="10" cy="10" r="2.6" fill="none" stroke="#5d73c4" stroke-width=".8"/><circle cx="10" cy="10" r=".9" fill="#8fa2e6"/><path d="M0 0h3M17 0h3M0 20h3M17 20h3M0 0v3M20 0v3M0 17v3M20 17v3" stroke="#3b4f9a" stroke-width=".8"/></pattern><linearGradient id="er-dual" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f7e2a8"/><stop offset="38%" stop-color="#e9b9ce"/><stop offset="70%" stop-color="#6bf4ff"/><stop offset="100%" stop-color="#b892ff"/></linearGradient><linearGradient id="th-light" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8e8" stop-opacity=".68"/><stop offset=".35" stop-color="#6bf4ff" stop-opacity=".42"/><stop offset=".7" stop-color="#e9b9ce" stop-opacity=".22"/><stop offset="1" stop-color="#05060f" stop-opacity="0"/></linearGradient><radialGradient id="er-nebula" cx="50%" cy="54%" r="60%"><stop offset="0%" stop-color="#191233"/><stop offset="42%" stop-color="#0b1029"/><stop offset="76%" stop-color="#060817"/><stop offset="100%" stop-color="#020308"/></radialGradient><radialGradient id="er-lens-halo" cx="50%" cy="50%" r="50%"><stop offset="44%" stop-color="#000" stop-opacity="0"/><stop offset="60%" stop-color="#fff7e2" stop-opacity=".95"/><stop offset="72%" stop-color="#e9b9ce" stop-opacity=".65"/><stop offset="86%" stop-color="#6bf4ff" stop-opacity=".35"/><stop offset="100%" stop-color="#05060f" stop-opacity="0"/></radialGradient><linearGradient id="er-disk-grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#e9b9ce" stop-opacity=".1"/><stop offset="22%" stop-color="#ffd98a" stop-opacity=".92"/><stop offset="50%" stop-color="#fffdf5" stop-opacity="1"/><stop offset="78%" stop-color="#6bf4ff" stop-opacity=".9"/><stop offset="100%" stop-color="#b892ff" stop-opacity=".1"/></linearGradient><clipPath id="er-arch-clip"><path d="M34 206V76Q80 28 126 76v130Z"/></clipPath></defs><g class="er-halo"><ellipse cx="80" cy="122" rx="68" ry="86" class="er-outer-ring"/><path d="M80 12v7M80 199v7M7 122h7M146 122h7" class="er-reticle"/><circle cx="80" cy="22" r="1.8" class="er-node warm"/><circle cx="128" cy="48" r="1.8" class="er-node cool"/><circle cx="146" cy="106" r="1.8" class="er-node cool"/><circle cx="136" cy="168" r="1.8" class="er-node cool"/><circle cx="80" cy="196" r="1.8" class="er-node warm"/><circle cx="24" cy="168" r="1.8" class="er-node warm"/><circle cx="14" cy="106" r="1.8" class="er-node warm"/><circle cx="32" cy="48" r="1.8" class="er-node warm"/></g><g class="er-bridge" clip-path="url(#er-arch-clip)"><rect x="30" y="30" width="100" height="178" fill="url(#er-nebula)"/><g class="er-stars"><circle cx="46" cy="64" r=".9"/><circle cx="114" cy="68" r="1.1"/><circle cx="58" cy="82" r=".7"/><circle cx="102" cy="86" r=".8"/><circle cx="42" cy="108" r=".8"/><circle cx="118" cy="102" r=".7"/><circle cx="48" cy="154" r="1"/><circle cx="112" cy="158" r=".9"/><circle cx="64" cy="178" r=".8"/><circle cx="96" cy="182" r="1.1"/><circle cx="80" cy="54" r="1.2"/><circle cx="76" cy="192" r=".7"/></g><g class="er-geodesics"><path d="M34 64Q68 104 75 122Q68 140 34 184"/><path d="M126 64Q92 104 85 122Q92 140 126 184"/><path d="M54 44Q75 94 78 122Q75 150 54 202"/><path d="M106 44Q85 94 82 122Q85 150 106 202"/></g><circle cx="80" cy="122" r="34" fill="url(#er-lens-halo)" class="er-lens-glow"/><g class="er-rings"><ellipse cx="80" cy="122" rx="41" ry="54" class="er-ring r1"/><ellipse cx="80" cy="122" rx="28" ry="32" class="er-ring r2"/><path d="M56 118A24 24 0 0 1 104 118" class="er-lens-arc top"/><path d="M58 126A22 22 0 0 0 102 126" class="er-lens-arc bot"/></g><g class="er-disk" transform="rotate(-16 80 122)"><ellipse cx="80" cy="122" rx="44" ry="10.5" class="er-disk-back"/></g><circle cx="80" cy="122" r="15.5" class="er-horizon"/><circle cx="80" cy="122" r="16.5" class="er-photon-ring"/><g class="er-disk" transform="rotate(-16 80 122)"><path d="M36 122A44 10.5 0 0 0 124 122" class="er-disk-front"/><path d="M44 123A36 7.5 0 0 0 116 123" class="er-disk-core"/></g></g><g class="light"><path d="M36 206 80 70 124 206Z" fill="url(#th-light)"/></g><path d="M14 206V66Q80-6 146 66v140" class="frame"/><path d="M22 206V70Q80 6 138 70v136" class="frame inner"/><path d="M14 66l-8 4M146 66l8 4M80 6v-6" class="frame tick"/><g class="leaf"><path d="M34 206V76Q80 28 126 76v130Z" fill="url(#th-adire)" class="leaf-face"/><path d="M34 206V76Q80 28 126 76v130" class="leaf-edge"/><g class="knocker"><circle cx="80" cy="122" r="17" class="rim"/><g class="spokes"><path d="M80 122 L95.00 122.00"/><path d="M80 122 L90.61 132.61"/><path d="M80 122 L80.00 137.00"/><path d="M80 122 L69.39 132.61"/><path d="M80 122 L65.00 122.00"/><path d="M80 122 L69.39 111.39"/><path d="M80 122 L80.00 107.00"/><path d="M80 122 L90.61 111.39"/></g><circle cx="80" cy="122" r="4" class="hub"/></g></g><g class="er-volts"><path d="M26 76l15 13-7 5 18 16-8 4 15 10" class="er-bolt b1"/><path d="M134 74l-16 14 7 5-19 16 9 5-15 9" class="er-bolt b2"/><path d="M80 24l-4 15 6 4-7 16 5 4-4 16" class="er-bolt b3"/></g><circle cx="80" cy="122" r="17" class="shock"/><circle cx="80" cy="122" r="17" class="shock two"/><path d="M2 206h156" class="sill"/></svg>`;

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
