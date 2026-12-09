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
];
export const cameFor = () => { const v = get(FOR); return DOORS.some(d => d.id === v) ? v : null; };

// Ariela's aura (Baracus, 2026-12-09 †): once Lucifer has carried a light into Ariela (the Lightbringer
// level-up), a rose-gold glow spreads through the knock, the Threshold, the cosmos greeting and the Council.
// Ariela still holds no works; the aura is only light, kept in this browser, and it never loops.
export const auraLit = () => { try { const l = JSON.parse(localStorage.getItem('palace-council-levels-v1') || '[]'); return Array.isArray(l) && l.includes('lightbringer'); } catch { return false; } };
export function markAura() { const lit = auraLit(); document.body.classList.toggle('ariela-aura', lit); return lit; }

const DOOR_SVG = `<svg viewBox="0 0 120 160" class="threshold-door" aria-hidden="true" focusable="false"><path d="M18 156V38Q60 2 102 38v118" class="frame"/><path d="M28 156V44Q60 16 92 44v112" class="leaf"/><circle cx="82" cy="96" r="3.2" class="knob"/><path d="M8 156h104" class="sill"/><g class="light"><path d="M28 156 60 60 92 156Z"/></g></svg>`;

function html() {
  return `<div class="threshold" role="dialog" aria-modal="true" aria-labelledby="threshold-title" lang="en" translate="no"><div class="threshold-card" data-step="knock"><span class="threshold-bloom" aria-hidden="true"></span>
  <p class="threshold-kicker">A first visit · from the Author †</p>
  <div class="threshold-knock">
    ${DOOR_SVG}
    <h2 id="threshold-title">A door, <em>closed.</em></h2>
    <p class="threshold-lede">Someone is home. Nobody comes to the door for free.</p>
    <button type="button" class="threshold-primary" data-knock>Knock</button>
    <button type="button" class="threshold-quiet" data-threshold-wander>Walk past it</button>
  </div>
  <div class="threshold-answer" hidden>
    <h2 id="threshold-answer-title">Why should you enter? <em>Because you knocked.</em></h2>
    <p class="threshold-lede">I’m Ben Amuwo: researcher, writer, solo developer, and this is my mind palace, that is to say my research, my care work, my play and the myths that hold them together, laid out as a cosmos you can walk through.</p>
    <p class="threshold-lede">Enter because nothing in here is finished: a question nobody has answered yet, a story that grew its own language, a wheel you only learn by falling off it. Nothing here will flatter you. Every claim carries its source; every myth is marked as one. And the palace will remember what you came for.</p>
    <p class="threshold-ask">So: what did you come for?</p>
    <div class="threshold-doors">${DOORS.map((d, i) => `<button type="button" data-threshold="${i}"><span class="threshold-mark" aria-hidden="true">${d.mark}</span><span><strong>${d.title}</strong><small>${d.line}</small></span><span aria-hidden="true">↗</span></button>`).join('')}</div>
    <p class="threshold-foot">Per Aspera, Ad Astra. <span>You can knock again under “How to enter”.</span></p>
  </div>
</div></div>`;
}

// The return greeting: one line under the cosmos title, by what you came for.
function greetReturn() {
  const d = DOORS.find(x => x.id === cameFor()), intro = document.querySelector('.cosmos-intro');
  if (!d || !intro || intro.querySelector('.threshold-return')) return;
  intro.insertAdjacentHTML('beforeend', `<p class="threshold-return" lang="en" translate="no"><span>Welcome back †</span> ${d.back}${auraLit() ? ' <em class="threshold-aura">Ariela is lit now; the light reached this far. †</em>' : ''}${d.backHref ? ` <a href="${d.backHref}">${d.backLabel}</a>` : ''}</p>`);
}

export function openThreshold({ force = false } = {}) {
  markAura();
  if (!force && welcomed()) { greetReturn(); return; }
  if (document.querySelector('.threshold')) return;
  const before = document.activeElement;
  document.body.insertAdjacentHTML('beforeend', html());
  document.body.classList.add('threshold-open');
  const root = document.querySelector('.threshold'), card = root.querySelector('.threshold-card');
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
    if (e.target.closest('[data-knock]')) {
      card.dataset.step = 'knocked';
      const answer = () => { root.querySelector('.threshold-knock').hidden = true; root.querySelector('.threshold-answer').hidden = false; root.setAttribute('aria-labelledby', 'threshold-answer-title'); buttons()[0].focus({ preventScroll: true }); };
      const quick = document.body.classList.contains('still') || matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (quick) answer(); else setTimeout(answer, 900);
      return;
    }
    if (e.target.closest('[data-threshold-wander]')) return close(DOORS[3]);
    const b = e.target.closest('[data-threshold]');
    if (b) return close(DOORS[+b.dataset.threshold]);
    if (e.target === root) close(DOORS[3]);
  });
  buttons()[0].focus({ preventScroll: true });
}
