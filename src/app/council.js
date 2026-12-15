// The Council at the Threshold (Baracus, 2026-12-08). Myth layer only; nothing here edits a claim.
// One purposeful motion: the wheel turns a spoke on failure. No loop runs.
import { councilFor, councilState, councilStep, councilOpening, visibleChoices, reflection, YOUNG } from '../core/council.js';
import { esc } from './constellation.js';
import { sigilIcon } from './project-sigils.js';
import { cameFor, markAura } from './threshold.js';

// The Council's first words depend on what you told the door you came for (†).
const ARRIVAL = {
  work: { voice: 'sariputra', text: 'You came for the work. Good: in here every claim has a footnote or a dagger.' },
  story: { voice: 'chrollo', text: 'You came for a story. Then I will read you first.' },
  play: { voice: 'laplace', text: 'You came to play. I predicted that. I predict everything; it is exhausting.' },
  wander: { voice: 'luffy', text: 'You came to wander?! Best reason there is!' },
  strive: { voice: 'netero', text: 'You came the long way. Good. Gratitude first, then the strike; every day, for years. †' },
};
const withArrival = (beats, c) => { const a = ARRIVAL[cameFor()]; if (!a || !c.voices.some(v => v.id === a.voice)) return beats; const i = beats[0]?.kind === 'card' ? 1 : 0; return [...beats.slice(0, i), { kind: 'line', ...a }, ...beats.slice(i)]; };

const remembered = new Map();
const SPOKES = 8;
const NODE = ['#51dbea', '#d0bce9', '#e1be83', '#d0bce9', '#51dbea', '#d0bce9', '#e1be83', '#d0bce9'];

// The door is the canon's own sigil: Schrödinger's Civilization's ring of eight lights.
// Here it doubles as the wheel. Each failure lights one node and turns the ring 45°.
function door(turns) {
  const lit = turns ? ((turns - 1) % SPOKES) + 1 : 0;
  const nodes = NODE.map((c, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 4, x = (200 + Math.cos(a) * 150).toFixed(1), y = (200 + Math.sin(a) * 150).toFixed(1);
    return `<line x1="200" y1="200" x2="${x}" y2="${y}" class="spoke${i < lit ? ' lit' : ''}"/><circle cx="${x}" cy="${y}" r="${i < lit ? 9 : 6}" class="node${i < lit ? ' lit' : ''}" style="--c:${c}"/>`;
  }).join('');
  return `<svg viewBox="0 0 400 400" class="council-door" aria-hidden="true" focusable="false"><defs><radialGradient id="council-halo"><stop offset="0" stop-color="#d0bce9" stop-opacity=".28"/><stop offset=".6" stop-color="#51dbea" stop-opacity=".06"/><stop offset="1" stop-color="#101115" stop-opacity="0"/></radialGradient><linearGradient id="council-glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d0bce9" stop-opacity=".32"/><stop offset="1" stop-color="#51dbea" stop-opacity=".08"/></linearGradient></defs><circle cx="200" cy="200" r="196" fill="url(#council-halo)"/><g class="ring" style="transform:rotate(${turns * 45}deg)"><circle cx="200" cy="200" r="150" class="orbit"/><circle cx="200" cy="200" r="168" class="orbit faint"/><ellipse cx="200" cy="200" rx="150" ry="62" class="orbit faint"/><ellipse cx="200" cy="200" rx="62" ry="150" class="orbit faint"/>${nodes}</g><rect x="150" y="112" width="100" height="176" rx="3" class="glass"/><g class="reflection"><circle cx="200" cy="196" r="15"/><path d="M168 262q2-34 32-38 30 4 32 38"/></g><rect x="150" y="112" width="100" height="176" rx="3" class="frost"/><path d="M150 112l50 30 50-30" class="glass-edge"/><path d="M200 18v24M200 358v24M18 200h24M358 200h24" class="tick"/></svg>`;
}

function beatHTML(b, c) {
  const v = b.voice && c.voices.find(x => x.id === b.voice);
  if (b.kind === 'line') return v ? `<p class="council-line voice-${esc(v.id)}"><strong style="color:${v.colour}">${esc(v.name)}</strong> ${esc(b.text)}</p>` : `<p class="council-narration">${esc(b.text)}</p>`;
  if (b.kind === 'pass' || b.kind === 'fail') return `<p class="council-check ${b.kind}"><span class="hud" style="--c:${v.colour}">[ ${esc(v.name)} · ${esc(b.check)} ]</span><span class="verdict">${b.kind === 'pass' ? 'Passed' : 'Failed'}</span></p>`;
  if (b.kind === 'card') return `<p class="council-card"><span>${esc(b.text)}</span></p>`;
  if (b.kind === 'turn') return '<p class="council-mark turn">The wheel turns.</p>';
  if (b.kind === 'age') return `<p class="council-mark age">You rise again, older${b.changed ? `. Your reflection in the glass: ${esc(b.stage)}` : ''}.</p>`;
  if (b.kind === 'level') { const l = (c.levels || []).find(x => x.id === b.level); return l ? `<p class="council-level"><span>Level up</span>${esc(l.name)}</p>` : ''; }
  if (b.kind === 'eased') return '<p class="council-mark gain">Mastered where you once fell. The years weigh a little less.</p>';
  if (b.kind === 'cleared') return '<p class="council-mark">Everything you carried is set down. You leave young again. The wheel remembers.</p>';
  if (b.kind === 'gain') return `<p class="council-mark gain">Thought gained · ${esc(c.thoughts[b.thought].name)}</p>`;
  if (b.kind === 'door') return `<p class="council-exit"><a href="${esc(b.href === '#/node/motif-nirvana' ? '#/cyberhalla' : b.href)}" data-council-through>Enter CYBERHALLA <span aria-hidden="true">↗</span></a></p>`;
  if (b.kind === 'you') return `<p class="council-you">${esc(b.text)}</p>`;
  return '';
}
const plain = (b, c) => {
  const v = b.voice && c.voices.find(x => x.id === b.voice);
  if (b.kind === 'line') return v ? `${v.name.toUpperCase()}: ${b.text}` : b.text;
  if (b.kind === 'pass' || b.kind === 'fail') return `[ ${v.name} · ${b.check} ] ${b.kind === 'pass' ? 'PASSED' : 'FAILED'}`;
  if (b.kind === 'card') return `— ${b.text} —`;
  if (b.kind === 'turn') return '[The wheel turns.]';
  if (b.kind === 'age') return `[You rise again, older${b.changed ? `: ${b.stage}` : ''}.]`;
  if (b.kind === 'eased') return '[Mastered where you once fell.]';
  if (b.kind === 'level') return `[LEVEL UP · ${(c.levels || []).find(x => x.id === b.level)?.name || ''}]`;
  if (b.kind === 'cleared') return '[Everything carried is set down.]';
  if (b.kind === 'gain') return `[Thought gained · ${c.thoughts[b.thought].name}]`;
  if (b.kind === 'door') return '[The tenth door opens onto CYBERHALLA.]';
  if (b.kind === 'you') return `> ${b.text}`;
  return '';
};


const THROUGH = 'palace-came-through-tenth-v1';

// Whoever comes through the tenth door is greeted once, on arrival in CYBERHALLA.
export function nirvanaArrival() {
  let through = false; try { through = sessionStorage.getItem(THROUGH) === 'yes'; sessionStorage.removeItem(THROUGH); } catch { /* optional */ }
  if (!through) return '';
  return `<aside class="nirvana-arrival" lang="en" translate="no"><p><span class="council-reveal-kicker">Through the tenth door †</span> Nothing in your hands; the wheel still remembers. Lucifer has gone ahead with one light. <a href="#/realm/ariela">Follow it to Ariela ↗</a></p></aside>`;
}

// Sound is opt-in: silence is the palace's default. Synthesized on the spot, no files, nothing loops.
const SOUND = 'palace-council-sound-v1';
const soundOn = () => { try { return localStorage.getItem(SOUND) === 'on'; } catch { return false; } };
let audio = null;
function tone(kind) {
  if (!soundOn()) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    const now = audio.currentTime, out = audio.createGain(); out.gain.value = .16; out.connect(audio.destination);
    const partials = kind === 'level' ? [[392, 1, 3.2], [587.3, .55, 2.6], [784, .35, 2.2], [1174.7, .18, 1.6]]
      : kind === 'pass' ? [[523.3, .7, 1.4], [784, .3, 1.1]] : [[98, 1, 1.4], [147, .4, .9]];
    for (const [f, a, d] of partials) {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, now);
      g.gain.linearRampToValueAtTime(a, now + .02); g.gain.exponentialRampToValueAtTime(.0001, now + d);
      o.connect(g); g.connect(out); o.start(now); o.stop(now + d + .05);
    }
  } catch { /* no audio here; the page stays silent */ }
}

function revealHTML(l) {
  return `<div class="council-reveal${l.id === 'lightbringer' ? ' rose' : ''}${l.id === 'reality-monitor' ? ' mint' : ''}${l.id === 'manjushri-edge' ? ' cyber-blade' : ''}" role="status"><span class="council-reveal-scan" aria-hidden="true"></span><span class="council-reveal-hud tl" aria-hidden="true"></span><span class="council-reveal-hud br" aria-hidden="true"></span><div class="council-reveal-inner"><p class="council-reveal-kicker">Level up · kept forever</p><p class="council-reveal-stance" aria-hidden="true"><span>Stance · rising</span><span>Score · none</span></p><p class="council-reveal-name">${esc(l.name)}<em>.</em></p><p class="council-reveal-gloss">${esc(l.gloss)}</p>${l.toast ? `<p class="council-reveal-toast">${esc(l.toast)}</p>` : ''}<button type="button" data-council-dismiss>Continue <span aria-hidden="true">↘</span></button></div></div>`;
}

export function councilPage(visible, id) {
  const c = councilFor(visible, id); if (!c) return '';
  return `<section class="council" data-council="${esc(id)}" aria-label="${esc(c.title)}" lang="en" translate="no"><header class="council-heading"><p class="council-eyebrow">Expansion X · CYBERHALLA · a playable door · †</p><h2>The Council at the <em>Threshold.</em></h2><p>${esc(c.intro)}</p></header><div class="council-stage"><figure class="council-picture"><div class="council-wheel-slot"></div><div class="council-plaque">${sigilIcon('schrodingers-civilization', 'council-sigil')}<span>Schrödinger’s<br><em>Civilization.</em></span></div><figcaption><span>Reflection · <b class="council-age"></b></span><span class="council-turns"></span></figcaption></figure><div class="council-script"><div class="council-log" aria-live="polite"></div><div class="council-choices" role="group" aria-label="What do you do?"></div></div><aside class="council-cabinet" aria-label="Thoughts you carry"></aside></div><footer class="council-footer"><button type="button" data-council-copy>Copy my supercut <span aria-hidden="true">↘</span></button><button type="button" data-council-reset>Begin again</button><button type="button" data-council-sound aria-pressed="false">Sound ○</button><span class="council-note" role="status"></span><span class="council-motto">Per Aspera, Ad Astra.</span></footer></section>`;
}

export function mountCouncil(visible, id) {
  const c = councilFor(visible, id), root = document.querySelector('[data-council]');
  if (!c || !root) return null;
  markAura();
  const key = `palace-council-v1-${id}`, lifetime = new AbortController();
  let saved = remembered.get(id);
  if (!saved) { try { saved = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch { /* optional */ } }
  const LEVELS = 'palace-council-levels-v1';
  const keptLevels = () => { try { return JSON.parse(localStorage.getItem(LEVELS) || '[]'); } catch { return []; } };
  let state = councilState(c, { ...(saved?.state || {}), levels: [...new Set([...(saved?.state?.levels || []), ...keptLevels()])] }), log = Array.isArray(saved?.log) ? saved.log.filter(b => b && typeof b === 'object').slice(-200) : [];
  if (!log.length) { const o = councilOpening(c, state); state = o.state; log = withArrival(o.beats, c); }
  const save = () => { try { localStorage.setItem(LEVELS, JSON.stringify(state.levels)); } catch { /* optional */ } const v = { state, log }; remembered.set(id, v); try { sessionStorage.setItem(key, JSON.stringify(v)); } catch { /* session memory remains */ } };
  const KINDS = new Set(['level', 'line', 'pass', 'fail', 'card', 'turn', 'age', 'eased', 'cleared', 'gain', 'door', 'you']);
  const safe = b => KINDS.has(b.kind) && (b.kind !== 'age' || ['young', 'in your prime', 'greying', 'grey', 'old', 'ancient'].includes(b.stage)) && (!b.voice || c.voices.some(v => v.id === b.voice)) && (b.kind !== 'gain' || Object.hasOwn(c.thoughts, b.thought)) && (b.kind !== 'door' || /^#\/node\/[a-z0-9-]+$/.test(b.href));
  const toBottom = () => requestAnimationFrame(() => { const l = root.querySelector('.council-log'); if (l) l.scrollTop = l.scrollHeight; });
  function render() {
    const logEl = root.querySelector('.council-log');
    logEl.innerHTML = log.filter(safe).map(b => beatHTML(b, c)).join('');
    root.querySelector('.council-choices').innerHTML = visibleChoices(c, state).map(ch => {
      const v = c.voices.find(x => x.id === ch.voice);
      return `<button type="button" data-council-choice="${esc(ch.id)}" style="--c:${v.colour}"><span>[ ${esc(v.name)} · ${esc(ch.check)} ]</span>${esc(ch.label)}</button>`;
    }).join('');
    root.querySelector('.council-wheel-slot').innerHTML = door(state.turns);
    const stage = reflection(state.age ?? YOUNG); root.querySelector('.council-age').textContent = stage;
    root.querySelector('.council-picture').style.setProperty('--age', String(Math.min(1, ((state.age ?? YOUNG) - YOUNG) / 55)));
    root.querySelector('.council-turns').textContent = state.turns ? `${'●'.repeat(Math.min(((state.turns - 1) % SPOKES) + 1, SPOKES))}${'○'.repeat(SPOKES - Math.min(((state.turns - 1) % SPOKES) + 1, SPOKES))}` : '○○○○○○○○';
    root.querySelector('.council-cabinet').innerHTML = `<h3>Thoughts you carry</h3>${state.carried.length ? `<ul>${state.carried.map(t => `<li><strong>${esc(c.thoughts[t].name)}</strong><span>${esc(c.thoughts[t].gloss)}</span></li>`).join('')}</ul>` : '<p class="council-empty">Nothing yet. Fail at something; it is how thoughts arrive here.</p>'}${(c.levels || []).length ? `<h3 class="council-levels-h">Level-ups · kept forever</h3><ul class="council-levels">${c.levels.map(l => { const on = (state.levels || []).includes(l.id); return `<li class="${on ? 'on' : ''}"><strong>${on ? esc(l.name) : '◇ Not yet'}</strong><span>${on ? esc(l.gloss) : ''}</span></li>`; }).join('')}</ul>` : ''}<details class="council-cast"><summary>The council · ${c.voices.length} voices</summary><ul>${c.voices.map(v => `<li><strong style="color:${v.colour}">${esc(v.name)}</strong><span>${esc(v.role)}</span></li>`).join('')}</ul></details>`;
  }
  const queue = [];
  function showNext() {
    const pic = root.querySelector('.council-picture'); pic.querySelector('.council-reveal')?.remove();
    const l = queue.shift(); if (!l) { root.querySelector('.council-choices button')?.focus({ preventScroll: true }); return; }
    pic.insertAdjacentHTML('beforeend', revealHTML(l)); pic.classList.add('leveling');
    const b = pic.querySelector('[data-council-dismiss]'); b.focus({ preventScroll: true });
    pic.querySelector('.council-reveal').addEventListener('animationend', e => { if (e.animationName === 'council-reveal-out') { pic.classList.remove('leveling'); showNext(); } });
  }
  const syncSound = () => { const b = root.querySelector('[data-council-sound]'); const on = soundOn(); b.setAttribute('aria-pressed', String(on)); b.textContent = on ? 'Sound ●' : 'Sound ○'; };
  root.addEventListener('click', async event => {
    if (event.target.closest('[data-council-through]')) { try { sessionStorage.setItem(THROUGH, 'yes'); } catch { /* optional */ } return; }
    const button = event.target.closest('button'); if (!button) return;
    if (button.dataset.councilChoice) {
      const ch = visibleChoices(c, state).find(x => x.id === button.dataset.councilChoice); if (!ch) return;
      const step = councilStep(c, state, ch.id);
      log = [...log, { kind: 'you', text: ch.label }, ...step.beats].slice(-200); state = step.state; save(); render(); markAura();
      const pic = root.querySelector('.council-picture'); pic.classList.remove('flash-pass', 'flash-fail'); void pic.offsetWidth; pic.classList.add(step.beats[0]?.kind === 'pass' ? 'flash-pass' : 'flash-fail');
      const earned = step.beats.filter(b => b.kind === 'level').map(b => (c.levels || []).find(l => l.id === b.level)).filter(Boolean);
      tone(earned.length ? 'level' : step.beats[0]?.kind === 'pass' ? 'pass' : 'fail');
      if (!document.body.classList.contains('still') && !matchMedia('(prefers-reduced-motion: reduce)').matches) { try { navigator.vibrate?.(earned.length ? [20, 60, 20, 60, 60] : step.beats[0]?.kind === 'pass' ? 18 : [40, 40, 40]); } catch { /* optional */ } } // † a felt pass, fall or level-up on phones
      queue.push(...earned); if (!pic.querySelector('.council-reveal')) showNext();
      if (!root.querySelector('.council-reveal')) root.querySelector('.council-choices button')?.focus({ preventScroll: true }); toBottom();
      const gained = step.beats.filter(b => b.kind === 'gain').map(b => c.thoughts[b.thought].name);
      document.querySelector('#announcement').textContent = `${step.beats[0]?.kind === 'pass' ? 'Check passed.' : 'Check failed. The wheel turns.'}${gained.length ? ` Thought gained: ${gained.join(', ')}.` : ''}`;
    } else if (button.hasAttribute('data-council-dismiss')) {
      root.querySelector('.council-picture').classList.remove('leveling'); showNext();
    } else if (button.hasAttribute('data-council-sound')) {
      try { localStorage.setItem(SOUND, soundOn() ? 'off' : 'on'); } catch { /* optional */ }
      syncSound(); tone('pass');
    } else if (button.hasAttribute('data-council-reset')) {
      state = councilState(c, { levels: state.levels }); const o = councilOpening(c, state); state = o.state; log = withArrival(o.beats, c); save(); render(); toBottom();
    } else if (button.hasAttribute('data-council-copy')) {
      const note = root.querySelector('.council-note');
      try { await navigator.clipboard.writeText(log.filter(safe).map(b => plain(b, c)).join('\n')); note.textContent = 'Your supercut is on the clipboard.'; }
      catch { note.textContent = 'Copying was blocked here.'; }
    }
  }, { signal: lifetime.signal });
  render(); toBottom(); syncSound();
  return { destroy() { lifetime.abort(); } };
}

// Ariela stays empty of works. A visitor who reached the tenth door sees one light there, in their own browser only.
export function arielaLight() {
  let levels = [];
  try { levels = JSON.parse(localStorage.getItem('palace-council-levels-v1') || '[]'); } catch { /* optional */ }
  if (!Array.isArray(levels) || !levels.includes('lightbringer')) return '';
  let first = false; try { first = localStorage.getItem('palace-ariela-light-seen-v1') !== 'yes'; localStorage.setItem('palace-ariela-light-seen-v1', 'yes'); } catch { /* optional */ }
  return `<figure class="ariela-light${first ? ' arriving' : ''}" aria-label="A light you carried here"><svg viewBox="0 0 120 120" aria-hidden="true" focusable="false"><circle cx="60" cy="60" r="40" class="halo"/><path d="M60 26 66 54 94 60 66 66 60 94 54 66 26 60 54 54Z"/></svg><figcaption>One light, carried here by Lucifer from the tenth door because you went round the wheel. The room is still empty of works. It is no longer dark.<br><a href="#/node/motif-council-threshold">The wheel is still there. Go round again ↗</a><span class="ariela-aura-note">Its aura travels: the door you knocked on and the wheel carry a little of this rose now. †</span></figcaption></figure>`;
}
