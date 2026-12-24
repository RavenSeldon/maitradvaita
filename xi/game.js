import { mountPauseMenu } from './pause-menu.js';
import { createProgress, paintAse } from './progress.js';
// ÌLÚ, the city under the palace. Expansion XI, first playable slice (Baracus, 2026-12-10 †; working title).
// An original top-down neon crime-world: walk the Long Street, ask a driver nicely for their ride, hold the
// thirteen threads, outrun the Wardens or stand still until the wheel forgets you. The genre and the rain are
// borrowed; every name, map, vehicle, voice and line here is this palace's own. Phone first, desktop whole.
// The loop runs only while you play: it stops when the page hides or the game pauses.
// Level 2 (Ben: "bump it up like #DRAKE but make it so #SHEISTY like #LETO"): a synthesized radio with its own
// stations, bloom, drift and light trails, status that rises, the crown's hour of searchlights. And under the
// shine: rooftops that open their eyes, whispers, a ledger kept by Leto II, a quiet errand, a fourteenth thread.
// And (Ben: "#NENitup", "#KILLUASTEPup a lil faster to dance #JOY"): Àṣẹ, an aura of our own (Yoruba: the power
// that makes a thing so), filled by joy and spent on a flash step that leaves afterimages, a boost, or one flare
// that sets the whole street dancing. Faster feet throughout. Nobody else's power system, names or moves.
// Level 3 (Ben: "#SPICE it up … up your #NEN and #ANIME game"): speed lines, inverted impact frames, hitstop,
// cut-in title cards; three techniques (Three Steps, One Flash; Still, then Swift; ÀṢẸ · 言出法随); and the
// Dojo's three vows carried down to the street, each with a real cost. Technique names are drafts for review.
import { generateCity, blocked, districtAt, DISTRICTS, TILE, N, PITCH, BLOCKS, T } from './world.js';
import { projectSigils } from '../src/app/project-sigils.js';
import { createRadio, STATIONS } from './sound.js';
import { CITY_VOWS, TECHNIQUES, vowById } from './vows.js';
import { createThirdPerson } from './third-person.js';
import { ARTS, launchArt, advanceArts } from './projectiles.js';
import { traceDash } from './motion.js';
import { mountAwning } from './awning/encounter.js';
import { createAwningArt } from './awning/art.js';

const $ = s => document.querySelector(s);
const canvas = $('#city'), g = canvas.getContext('2d');
const city = generateCity();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const progress = createProgress(undefined, window);
let thirdPerson = null, view3d = false, awning = null;
const projectiles = []; let selectedArt = 0, castCooldown = 0;
const worldInput = (x, y) => view3d ? thirdPerson.move(x, y) : { x, y };

// ── The Council speaks in the city too (voices and colours from the palace's own Council at the Threshold).
const VOICES = {
  avalokiteshvara: ['Avalokiteśvara', '#51dbea'], manjushri: ['Mañjuśrī', '#e1be83'], ksitigarbha: ['Kṣitigarbha', '#c9a27a'],
  samantabhadra: ['Samantabhadra', '#a8d08d'], amitabha: ['Amitābha', '#f3d58a'], sariputra: ['Śāriputra', '#9fb3e8'],
  laplace: ['Laplace’s demon', '#d0bce9'], lucifer: ['Lucifer', '#f7ef6a'], seventh: ['The Seventh Seat', '#ee7f86'], monitor: ['The Reality Monitor', '#9ef0c4'], leto: ['Leto II', '#e8a04c'],
};
const VEHICLES = {
  okada:   { name: 'hover-okada', max: 520, acc: 520, turn: 3.4, r: 10, len: 28, wid: 11, color: '#7ef9ff' },
  cruiser: { name: 'cruiser', max: 430, acc: 330, turn: 2.6, r: 14, len: 36, wid: 18, color: '#ff2a6d' },
  danfo:   { name: 'danfo', max: 330, acc: 240, turn: 2.1, r: 17, len: 46, wid: 21, color: '#f2c12e' },
};
const NEONS = ['#ff2a6d', '#7ef9ff', '#f2c46d', '#b18cff'];
const BODY = ['#ff2a6d', '#7ef9ff', '#b18cff', '#9ef0c4', '#e9b9ce', '#f7ef6a', '#e0452f'];
const DJ = {
  ase: ['the station that plays the silence between your thoughts. Then drums over it.', 'traffic report: everyone is going somewhere. Beautiful.', 'a caller says the crown hummed at them. We believe you.', 'tonight’s weather: rain, neon, and a forty percent chance of grace.'],
  midnight: ['for everyone driving with the windows down and the feelings up.', 'you said you were over it. The bassline says otherwise.', 'shout-out to the Long Street. You know who you are.'],
  sutra: ['form is static. Static is form.', 'this hour is sponsored by nobody. Enjoy it anyway.', 'breathe in for four. Drive out for eight.'],
  talk: ['today’s question: if a city dreams, who is it dreaming about?', 'a listener asks if the Wardens ever sleep. They do. Badly.', 'a caller swears a rooftop blinked at them. Next caller.', 'reminder: the Long Street is for walking past. And for coming back.'],
  off: ['just the rain.'],
};
const SHOUTS = ['Olúwa ò!', 'Eyes up!', 'Ah-ah!', 'Easy, star child!', 'Whoa!', 'Mind the puddle!', 'Friend, slow down!'];

// ── Saved progress (only threads held and jobs done; nothing personal).
let save = { threads: [], jobs: [], ending: false, golden: false, rank: 0, ledger: {}, vow: 'none', seen: [] };
save = { ...save, ...progress.snapshot() };
save.ledger = { asked: 0, bumps: 0, nearMisses: 0, wheels: 0, stillpoints: 0, ...save.ledger };
const tally = k => { save.ledger[k] = (save.ledger[k] || 0) + 1; persist(); };
const persist = () => { const { jobs, ending, golden, rank, ledger, vow, seen } = save; progress.patch({ jobs, ending, golden, rank, ledger, vow, seen }); };

// ── Glow sprites: radial gradients painted once, stamped many times with 'lighter'.
const glowCache = new Map();
function glow(color, size = 64) {
  const key = color + size; if (glowCache.has(key)) return glowCache.get(key);
  const c = document.createElement('canvas'); c.width = c.height = size * 2; const x = c.getContext('2d');
  const gr = x.createRadialGradient(size, size, 0, size, size, size); gr.addColorStop(0, color); gr.addColorStop(.25, color + '66'); gr.addColorStop(1, color + '00');
  x.fillStyle = gr; x.fillRect(0, 0, size * 2, size * 2); glowCache.set(key, c); return c;
}
const stamp = (color, x, y, r, a = 1) => { g.globalAlpha = a; g.drawImage(glow(color), x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };

// ── Sigils from the palace (the binding vow: a project appears with its own sigil).
const sigilCache = new Map();
function sigil(id) {
  if (sigilCache.has(id)) return sigilCache.get(id);
  const s = projectSigils[id]; if (!s) return null;
  const p = new Path2D();
  for (const m of s.drawing.matchAll(/<path d="([^"]+)"/g)) p.addPath(new Path2D(m[1]));
  for (const m of s.drawing.matchAll(/<circle([^>]*)\/>/g)) {
    const at = k => Number((m[1].match(new RegExp(`${k}="(-?[\\d.]+)"`)) || [0, 0])[1]);
    const c = new Path2D(); c.arc(at('cx'), at('cy'), at('r'), 0, TAU); p.addPath(c);
  }
  sigilCache.set(id, p); return p;
}
const sigilSVG = id => projectSigils[id] ? `<svg viewBox="-22 -22 44 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${projectSigils[id].drawing}</g></svg>` : '';

// ── CANON titles and summaries, read from the palace's own records when they are there.
const works = Object.fromEntries(city.threads.map(t => [t.id, { title: t.id.replace(/-/g, ' '), summary: '' }]));
fetch('../data.json').then(r => r.ok ? r.json() : null).then(d => { for (const n of d?.nodes || []) if (works[n.id]) works[n.id] = { title: n.title, summary: n.summary || '' }; }).catch(() => {});

// ── State.
let W = 0, H = 0, dpr = 1, running = false, started = false, last = 0, time = 0, frame = 0, loopFrame = null;
const cam = { x: city.spawn.x, y: city.spawn.y, zoom: 1, shake: 0 };
const player = { x: city.spawn.x, y: city.spawn.y, a: -Math.PI / 2, car: null, step: 0, r: 7 };
let flare = 0, dashCd = 0, dance = 0, boost = 0, hitstop = 0, impact = 0, speedFx = 0, stillCharge = 0, chain = [], cutinT = 0;
const ghosts = [];
let crownHour = 0, whisper = null, whisperAt = 40 + Math.random() * 40;
const trail = [], skids = [];
let dojoOpen = false, heat = 0, calmFor = 0, caught = 0, stillFor = 0, district = '', job = null, borrowed = 0, radio = 0, radioLine = 0, radioAt = 0, wheelAt = -99;
const threadsHeld = progress.threads;
const cars = [], walkers = [], drones = [];

function makeCar(type, x, y, a, npc) {
  return { type, ...VEHICLES[type], x, y, a, v: 0, rx: x, ry: y, ra: a, npc, wait: 0, body: type === 'danfo' ? '#f2c12e' : BODY[Math.floor(Math.random() * BODY.length)], lane: null, honk: 0 };
}
for (const p of city.parked) cars.push(makeCar(p.type, p.x, p.y, p.a, false));

// Traffic keeps to the right. Road k runs on tiles k*PITCH and k*PITCH+1; lanes sit at +0.5 and +1.5 tiles.
const laneFor = (k, axis, dir) => (k * PITCH + (axis === 'x' ? (dir > 0 ? 1.5 : .5) : (dir > 0 ? .5 : 1.5))) * TILE;
function spawnTraffic(n) {
  for (let i = 0; i < n; i++) {
    const axis = Math.random() < .5 ? 'x' : 'y', dir = Math.random() < .5 ? 1 : -1, k = Math.floor(Math.random() * (BLOCKS + 1));
    const along = (2 + Math.random() * (N - 4)) * TILE, type = Math.random() < .25 ? 'okada' : Math.random() < .3 ? 'danfo' : 'cruiser';
    const lane = laneFor(k, axis, dir), x = axis === 'x' ? along : lane, y = axis === 'x' ? lane : along;
    if (Math.hypot(x - player.x, y - player.y) < 200) { i--; continue; }
    const c = makeCar(type, x, y, axis === 'x' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2), true);
    c.lane = { axis, dir, k }; c.cruise = (type === 'okada' ? 210 : type === 'danfo' ? 140 : 170) * (.8 + Math.random() * .4); c.v = c.cruise;
    cars.push(c);
  }
}
spawnTraffic(coarse ? 22 : 30);
for (let i = 0; i < (coarse ? 46 : 64); i++) spawnWalker();
// The two pavements at the arrival crossing carry opposing foot traffic.
[[-52,-116,1,30],[52,-161,1,34],[-71,-42,-1,29],[70,-201,1,27]].forEach(([dx,dy,dir,s],i)=>{
  const x=city.spawn.x+dx,y=city.spawn.y+dy;
  if(walkers[i]&&!blocked(city,x,y,5))Object.assign(walkers[i],{x,y,a:dir*Math.PI/2,s,turnT:7});
});
function spawnWalker(near) {
  for (let tries = 0; tries < 40; tries++) {
    const tx = Math.floor(Math.random() * N), ty = Math.floor(Math.random() * N), t = city.tiles[ty * N + tx];
    if (t !== T.WALK && t !== T.PLAZA && t !== T.PARK) continue;
    const x = (tx + .5) * TILE, y = (ty + .5) * TILE;
    if (near && Math.hypot(x - near.x, y - near.y) > 700) continue;
    const a = Math.floor(Math.random() * 4) * Math.PI / 2;
    walkers.push({ x, y, a, s: 28 + Math.random() * 26, c: BODY[Math.floor(Math.random() * BODY.length)], umbrella: Math.random() < .45, dance: 0, say: '', sayT: 0, dodge: 0, dvx: 0, dvy: 0, turnT: 2 + Math.random() * 6 });
    return;
  }
}

// ── Sound: a few synthesized notes, only after a gesture, and only if wanted.
let audio = null, soundOn = true;
function note(freq, dur = .18, type = 'triangle', vol = .06, when = 0) {
  if (!soundOn) return;
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  const t0 = audio.currentTime + when, o = audio.createOscillator(), v = audio.createGain();
  o.type = type; o.frequency.value = freq; v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
  o.connect(v).connect(audio.destination); o.start(t0); o.stop(t0 + dur + .02);
}
const radioSet = createRadio(() => { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {} return soundOn ? audio : null; });
const chime = () => { note(784, .5, 'sine', .05); note(1175, .7, 'sine', .04, .09); note(1568, .9, 'sine', .03, .18); };
const horn = () => { note(415, .22, 'square', .03); note(523, .22, 'square', .025); };
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };

// ── HUD.
const hudX = { ase: $('#ase'), aseBar: $('#ase b'), dash: $('#btn-dash'), horn: $('#btn-horn') };
const hud = { district: $('#district'), districtLine: $('#district-line'), threads: $('#threads-count'), wheel: $('#wheel'), toast: $('#toast'), radio: $('#radio'), action: $('#btn-action'), card: $('#thread-card'), job: $('#job'), arrow: $('#arrow'), veil: $('#veil') };
let toastTimer = 0;
function say(voice, text, ms = 4200) {
  const [name, col] = VOICES[voice] || ['', '#fff'];
  hud.toast.innerHTML = `${name ? `<b style="color:${col}">${name}</b>` : ''}<span>${text}</span>`;
  hud.toast.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => hud.toast.classList.remove('on'), ms);
}
function showDistrict(id) {
  const d = DISTRICTS[id]; hud.district.textContent = d.name; hud.districtLine.textContent = d.line;
  const box = hud.district.parentElement; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on');
}
function renderWheel() {
  const lit = Math.min(5, Math.floor(heat));
  hud.wheel.innerHTML = `<span class="wheel-glyph ${lit ? 'hot' : ''}" aria-hidden="true">☸</span>` + Array.from({ length: 5 }, (_, i) => `<i class="${i < lit ? 'lit' : ''}"></i>`).join('');
  hud.wheel.setAttribute('aria-label', lit ? `The wheel is turning: ${lit} of 5. Lose the Wardens or stand still at a stillpoint.` : 'The wheel is still.');
}
const renderThreads = () => { hud.threads.textContent = `${threadsHeld.size} / 13`; };
renderThreads(); renderWheel(); renderAse(); hudX.ase.dataset.vow = vowById(save.vow).glyph;

// ── Input: keyboard, a floating thumbstick on the left, buttons on the right.
const keys = new Set();
const stick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0, mag: 0 };
const pauseMenu = mountPauseMenu({ panel: $('#pause'), trigger: $('#btn-pause'), onToggle: () => togglePause(), clearInput: () => {
  keys.clear(); stick.id = null; stick.mag = stick.dx = stick.dy = 0;
  $('#ring').classList.remove('on'); $('#knob').style.transform = 'translate(0px, 0px)';
} });
addEventListener('keydown', e => {
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); } return; }
  const k = e.key.toLowerCase(); keys.add(k);
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (e.repeat) return;
  if (k === 'e' || k === 'enter') action();
  if (k === 'f') castArt();
  if (['1', '2', '3'].includes(k)) { selectedArt = Number(k) - 1; renderArt(); }
  if (k === 'h') honk();
  if (k === 'q') dash();
  if (k === 'x') player.car ? honk() : startDance();
  if (k === 'm') toggleMap();
  if (k === 'r') nextStation();
  if (k === 'v') toggleView();
  if (k === 'c' && view3d) { thirdPerson.recenter((player.car || player).a); draw(); }
  if (k === 'escape' || k === 'p') togglePause();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => keys.clear());
const pad = $('#pad'), knob = $('#knob'), ring = $('#ring');
pad.addEventListener('pointerdown', e => {
  if (stick.id !== null) return;
  stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.dx = stick.dy = stick.mag = 0;
  pad.setPointerCapture(e.pointerId); ring.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 60}px)`; ring.classList.add('on'); moveKnob();
});
pad.addEventListener('pointermove', e => {
  if (e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const m = Math.hypot(dx, dy), max = 52;
  if (m > max) { dx *= max / m; dy *= max / m; }
  stick.dx = dx / max; stick.dy = dy / max; stick.mag = Math.min(1, m / max); moveKnob();
});
const release = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); };
pad.addEventListener('pointerup', release); pad.addEventListener('pointercancel', release);
function moveKnob() { knob.style.transform = `translate(${stick.dx * 52}px, ${stick.dy * 52}px)`; }
const tap = (sel, fn) => $(sel).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
tap('#btn-action', () => action()); tap('#btn-horn', () => player.car ? honk() : startDance()); tap('#btn-dash', () => dash()); tap('#btn-map', () => toggleMap());
$('#btn-art').addEventListener('click', () => { selectedArt = (selectedArt + 1) % ARTS.length; renderArt(); });
$('#btn-cast').addEventListener('click', castArt);
// Native disclosures keep navigation/help off the playfield. Keyboard activation
// belongs to the menu, never to the player's action/cast shortcuts.
const streetDisclosures = [...document.querySelectorAll('.street-disclosure')];
for (const menu of streetDisclosures) {
  menu.addEventListener('focusin', () => { keys.clear(); stick.mag = stick.dx = stick.dy = 0; });
  menu.addEventListener('keydown', e => {
    if (menu.open || ['Enter', ' ', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.key)) e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); menu.open = false; menu.querySelector('summary').focus(); }
  });
  menu.addEventListener('keyup', e => { keys.delete(e.key.toLowerCase()); e.stopPropagation(); });
  menu.addEventListener('toggle', () => { if (menu.open) for (const other of streetDisclosures) if (other !== menu) other.open = false; });
}
document.addEventListener('pointerdown', e => { for (const menu of streetDisclosures) if (!menu.contains(e.target)) menu.open = false; }, { capture: true });
$('#radio').addEventListener('click', () => nextStation());
$('#begin').addEventListener('click', () => begin());
$('#resume').addEventListener('click', () => togglePause(false));
$('#sound').addEventListener('click', e => { soundOn = !soundOn; e.currentTarget.setAttribute('aria-pressed', String(soundOn)); e.currentTarget.textContent = soundOn ? 'Sound: on' : 'Sound: off'; if (!soundOn) radioSet.stop(); });
$('#again').addEventListener('click', () => { progress.reset(); location.reload(); });
$('#map').addEventListener('click', () => toggleMap(false));
$('#thread-card').addEventListener('click', () => { hud.card.classList.remove('on'); });
$('#ending-stay').addEventListener('click', () => { $('#ending').hidden = true; resume(); setTimeout(checkRank, 800); if (save.ending && !save.golden) setTimeout(() => say('leto', 'Thirteen was the bait. There is a fourteenth, and it is on no map. Ask the water. Bring something that floats.', 8000), 2600); });
$('#ending-again').addEventListener('click', () => { progress.reset(); location.reload(); });

function begin() {
  if (started) return;
  started = true; $('#title').classList.add('gone'); document.body.classList.add('playing');
  setTimeout(() => { $('#title').hidden = true; }, 700);
  district = districtAt(player.x, player.y); showDistrict(district);
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  setTimeout(() => say('avalokiteshvara', threadsHeld.size ? `Welcome back. You hold ${threadsHeld.size} of 13 threads. The city kept your place.` : 'You walked in. The city heard. Thirteen threads are loose in it; the crown is waiting for them.', 6000), 900);
  setTimeout(() => !player.car && say('samantabhadra', coarse ? 'There’s a hover-okada by the kerb. Walk up and tap ASK.' : 'There’s a hover-okada by the kerb. Walk up and press E.', 5200), 7600);
  resume();
}
function renderVows() {
  $('#vows').innerHTML = `<p class="eyebrow">A VOW FOR THE STREET · THE SAME THREE AS THE DOJO ROOF</p>` + CITY_VOWS.map(v => `<label class="vow ${save.vow === v.id ? 'on' : ''}"><input type="radio" name="vow" value="${v.id}" ${save.vow === v.id ? 'checked' : ''}><span><strong>${v.name}</strong><small class="gain">${v.gainText}</small><small class="cost">${v.costText}</small></span></label>`).join('');
  for (const r of document.querySelectorAll('#vows input')) r.addEventListener('change', () => { save.vow = r.value; persist(); renderVows(); renderAse(); hudX.ase.dataset.vow = vowById(save.vow).glyph; });
}
function renderLedger() {
  renderVows();
  const L = save.ledger, r = RANKS[rankOf(score())][1];
  const row = (n, what, note) => `<li><b>${n}</b><span>${what}</span><em>${note}</em></li>`;
  $('#status-line').textContent = `Status: ${r}`;
  $('#ledger').innerHTML = `<p class="eyebrow">THE LEDGER · KEPT BY LETO II</p><ul>
    ${row(L.asked, 'rides asked for', L.asked ? 'Every driver said yes. Interesting.' : 'You walk everywhere. Humble, or careful?')}
    ${row(L.bumps, 'bumps', L.bumps > 4 ? 'The city has a long memory for dents.' : 'Gentle hands. I noticed.')}
    ${row(L.nearMisses, 'walkers who jumped', L.nearMisses ? 'They forgave you. They also told their friends.' : 'Nobody had to jump. Rare.')}
    ${row(L.wheels, 'times the wheel turned', L.wheels ? 'Each time you came back. I counted on that.' : 'Never caught. Yet.')}
    ${row(L.danced || 0, 'times you danced', L.danced ? 'Joy is also a strategy. I had not planned for that.' : 'You have not danced yet. The street is waiting.')}
    ${row(L.stillpoints, 'times you stood still', L.stillpoints ? 'The only thing the Wardens cannot follow.' : 'You have not tried stillness. Try it.')}
    ${row(`${threadsHeld.size}/13`, 'threads held', save.golden ? 'And the one on no map.' : threadsHeld.size === 13 ? 'All of them. Now look where none were laid.' : 'Keep walking where I left them.')}
  </ul>`;
}
function resume() { if (running) return; running = true; last = performance.now(); if (player.car && STATIONS[radioSet.station].bpm) radioSet.start(); loopFrame = requestAnimationFrame(loop); }
function pause() { progress.flush(); running = false; cancelAnimationFrame(loopFrame); loopFrame = null; radioSet.stop(); }
let paused = false;
function togglePause(force) {
  if (!started) return;
  paused = force ?? !paused; $('#pause').hidden = !paused; if (paused) renderLedger(); pauseMenu.setOpen(paused);
  if (paused) pause(); else resume();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (started && !paused && $('#ending').hidden && $('#map').hidden) resume(); });

// ── Actions.
function nearestCar(maxD) {
  let best = null, bd = maxD;
  for (const c of cars) { const d = Math.hypot(c.x - player.x, c.y - player.y); if (d < bd) { bd = d; best = c; } }
  return best;
}
function action() {
  if (!started || paused) return;
  if (hud.card.classList.contains('on')) { hud.card.classList.remove('on'); return; }
  if (player.car) { leaveCar(); return; }
  const c = nearestCar(48); if (!c) { say('sariputra', 'Footnote: there is nothing here to ask for. Walk up to a ride first.', 2600); return; }
  if (c.npc) {
    const d = { dance: 0, x: c.x + Math.cos(c.a + Math.PI / 2) * 26, y: c.y + Math.sin(c.a + Math.PI / 2) * 26 };
    if (!blocked(city, d.x, d.y, 6)) walkers.push({ x: d.x, y: d.y, a: c.a + Math.PI / 2, s: 40, c: c.body, umbrella: false, say: ['Take it. Bring it back with light in the tank.', 'You asked nicely. Nobody asks nicely.', 'Go on, star child. Mind the Wardens.', 'Ẹ ṣé for asking!'][borrowed % 4], sayT: 3.2, dodge: 0, dvx: 0, dvy: 0, turnT: 4 });
    c.npc = false; c.lane = null; c.v = 0; tally('asked'); gainAse(6);
    if (!borrowed) setTimeout(() => say('samantabhadra', 'You asked, and the driver said yes. A vow done with the hands. Also with the steering.'), 900);
  } else if (!borrowed) setTimeout(() => say('samantabhadra', 'A vow done with the hands. Also with the steering.'), 600);
  borrowed++; player.car = c; c.wait = 0; c.md = c.a; if (STATIONS[radioSet.station].bpm) radioSet.start(); buzz(12); note(330, .12, 'triangle', .04); note(494, .16, 'triangle', .035, .07);
  hud.action.textContent = 'OUT'; hudX.horn.textContent = '♪'; renderAse(); document.body.classList.add('driving'); updateRadio(true);
}
function leaveCar() {
  const c = player.car; c.v *= .2;
  for (const side of [1, -1, 2, 0]) {
    const ang = side === 2 ? c.a + Math.PI : side === 0 ? c.a : c.a + side * Math.PI / 2;
    const x = c.x + Math.cos(ang) * (c.r + 12), y = c.y + Math.sin(ang) * (c.r + 12);
    if (!blocked(city, x, y, player.r)) { player.x = x; player.y = y; break; }
  }
  player.car = null; if (dance <= 0) radioSet.stop(); trail.length = 0; hud.action.textContent = 'ASK'; hudX.horn.textContent = 'DANCE'; renderAse(); document.body.classList.remove('driving'); hud.radio.classList.remove('on');
}
// ── Àṣẹ: joy in, speed and light out.
const JOY = ['Àṣẹ!', 'Okay, okay, I see you!', 'Again!', 'The street said yes!', 'Who taught you that?', 'E dey sweet!', 'Rain can’t stop this.'];
function gainAse(n, kind = 'joy') { if (flare > 0) return; const v = vowById(save.vow); progress.ase = Math.min(100, progress.ase + n * (kind === 'answer' ? v.answerGain : v.gain)); }
function renderArt() {
  const art = ARTS[selectedArt];
  $('#btn-art').textContent = `${selectedArt + 1} · ${art.name.toUpperCase()} ↻`;
  $('#btn-art').setAttribute('aria-label', `${art.name}: ${art.description}. Select the next aura art.`);
  $('#btn-cast').textContent = `CAST · ${art.cost} ÀṢẸ`;
  $('#btn-cast').setAttribute('aria-disabled', String(progress.ase < art.cost || castCooldown > 0 || !!player.car));
  $('#art-cost').textContent = `${art.description}. Misses cost; casting draws attention. F casts · 1–3 choose.`;
}
function castArt() {
  if (!started || paused || !running) return;
  if (player.car) { say('', 'Step out of the ride to cast.', 1800); return; }
  const art = ARTS[selectedArt], result = launchArt(art, player, player.a, progress.ase, castCooldown);
  if (!result) { if (progress.ase < art.cost) say('', `${art.name} costs ${art.cost} Àṣẹ. Dance, find a thread, or breathe at a stillpoint to refill.`, 2400); return; }
  progress.ase = result.charge; castCooldown = result.cooldown; projectiles.push(result.projectile);
  addHeat(.2, 'aura'); renderAse(); note(art.speed, .13, 'sine', .025); buzz(8);
}
function renderAse() {
  renderArt();
  paintAse(hudX.ase, progress.ase, { flare, bar: hudX.aseBar });
  const full = progress.ase >= 100 && flare <= 0; hudX.ase.classList.toggle('full', full); hudX.dash.classList.toggle('ready', full);
  hudX.dash.textContent = full ? 'ÀṢẸ!' : player.car ? 'BOOST' : 'STEP';
}
function startDance() {
  if (!started || paused || player.car) return;
  dance = 4.2; buzz([10, 30, 10, 30, 10]); if (STATIONS[radioSet.station].bpm && soundOn) { radioSet.set(radioSet.station); radioSet.start(); }
  note(523, .12, 'triangle', .04); note(659, .12, 'triangle', .04, .12); note(784, .2, 'triangle', .04, .24);
  if (!save.ledger.danced) { save.ledger.danced = 0; setTimeout(() => say('samantabhadra', 'Dance on the Long Street and the Long Street dances back. That is how Àṣẹ fills.', 4600), 600); }
  tally('danced');
}
function flareUp() {
  const here = player.car || player;
  const v = vowById(save.vow); flare = v.flare; progress.ase = 0; cutIn('flare'); hit(.16, .5); heat = Math.max(0, heat - 2); renderWheel(); radioSet.flex(9); buzz([30, 30, 30, 30, 120]);
  for (const d of drones) { d.x += (d.x - here.x) * 1.5; d.y += (d.y - here.y) * 1.5; }
  note(392, .4, 'sawtooth', .03); note(587, .5, 'triangle', .05, .08); note(784, .7, 'triangle', .05, .16); note(1175, .9, 'sine', .04, .24);
  cam.shake = reduced ? 0 : 8;
  say('', `<b style="color:#f2c46d">ÀṢẸ · 言出法随</b>What you say, happens. For ${Math.round(flare)} seconds, anyway. The street is dancing, the Wardens are thinking it over.`, 4200);
  renderAse();
}
function dash() {
  if (!started || paused) return;
  if (progress.ase >= 100 && flare <= 0) { flareUp(); return; }
  if (dashCd > 0) return;
  const vow = vowById(save.vow);
  if (!player.car && vow.id === 'anchor' && flare <= 0) { say('', '<b style="color:#e8e3d6">STAND YOUR GROUND</b>Your vow keeps your feet on the street. Walk, ride, or fill your Àṣẹ.', 2400); dashCd = 1; return; }
  if (player.car) { const c = player.car; boost = 1.2; dashCd = 1.3; c.v = Math.min(c.max * 1.45, Math.max(c.v, 0) + 280); note(220, .25, 'sawtooth', .025); note(440, .3, 'sine', .03, .05); buzz(15); return; }
  // The flash step: a short blink along the way you are going, afterimages left where you were.
  const inp = inputVector(); let dx = inp.x, dy = inp.y;
  if (!inp.keyboard && stick.mag > .12) { dx = stick.dx; dy = stick.dy; }
  if (dx || dy) { const direction = worldInput(dx, dy); dx = direction.x; dy = direction.y; }
  else { dx = Math.cos(player.a); dy = Math.sin(player.a); }
  const m = Math.hypot(dx, dy); dx /= m; dy /= m; player.a = Math.atan2(dy, dx);
  // Still, then Swift: stand still with half your Àṣẹ and the next step goes three times as far, and lands.
  const swift = stillCharge >= 1.5 && progress.ase >= 50 && rankOf(score()) >= 2;
  const dist = (flare > 0 ? 280 : 210) * vow.stepRange * (swift ? 3 : 1);
  speedFx = .45;
  let lastGhost = -1;
  const end = traceDash(player.x, player.y, dx * dist, dy * dist, (x, y) => blocked(city, x, y, player.r, 'foot'), 4, (x, y, progress) => {
    const band = Math.floor(progress * 7); if (band !== lastGhost) { lastGhost = band; ghosts.push({ x, y, a: player.a, t: time - (1 - progress) * .18 }); }
  });
  player.x = end.x; player.y = end.y;
  dashCd = (flare > 0 ? .13 : .4) * vow.stepCd; cam.shake = reduced ? 0 : 3; buzz(8);
  if (swift) { progress.ase -= 50; stillCharge = 0; heat = Math.max(0, heat - 1); renderWheel(); technique('swift'); shockwave(player.x, player.y, 220); }
  // Three Steps, One Flash: three steps inside 1.2 seconds, and the third one cracks the air.
  chain = chain.filter(t => time - t < 1.2); chain.push(time);
  if (chain.length >= 3 && !swift) { chain = []; technique('three'); shockwave(player.x, player.y, 160, true); }
  // Answering a Warden: a step taken right past one is a counter.
  if (drones.some(d => Math.hypot(d.x - player.x, d.y - player.y) < 110)) { gainAse(10, 'answer'); for (const d of drones) if (Math.hypot(d.x - player.x, d.y - player.y) < 160) { d.x += (d.x - player.x) * 2; d.y += (d.y - player.y) * 2; } bubbleOnce('COUNTER'); hit(.06, .25); }
  note(1320, .07, 'sine', .03); note(1980, .09, 'sine', .02, .03);
  for (const w of walkers) if (Math.hypot(w.x - player.x, w.y - player.y) < 70 && Math.random() < .5) { w.say = ['Where did they go?', 'Blink and you miss it!', 'Show-off!', 'Fast AND polite?'][Math.floor(Math.random() * 4)]; w.sayT = 1.6; }
}
function technique(id) {
  const first = !save.seen.includes(id); if (first) { save.seen.push(id); persist(); }
  cutIn(id); hit(id === 'swift' ? .14 : .08, id === 'swift' ? .6 : .35); gainAse(id === 'three' ? 6 : 0);
  note(988, .1, 'square', .025); note(1480, .18, 'triangle', .03, .05);
  if (first) setTimeout(() => say(id === 'swift' ? 'manjushri' : 'samantabhadra', TECHNIQUES[id].teach, 5200), 1300);
}
// Hitstop and an impact frame: the world holds its breath for a beat, then the colours turn inside out.
function hit(stop, flash) { if (reduced) { impact = Math.min(impact, 0); return; } hitstop = Math.max(hitstop, stop); impact = Math.max(impact, flash); cam.shake = Math.max(cam.shake, 7); buzz(30); }
const waves = [];
function shockwave(x, y, r, triple = false) {
  waves.push({ x, y, r, t: time, triple });
  for (const w of walkers) if (Math.hypot(w.x - x, w.y - y) < r * 1.4) { w.dance = 2 + Math.random(); if (Math.random() < .4) { w.say = ['SUGOI— I mean, Ẹ kú iṣẹ́!', 'Did the air just crack?', 'Again! Again!', 'That was clean.'][Math.floor(Math.random() * 4)]; w.sayT = 2; } }
  for (const d of drones) { const dd = Math.hypot(d.x - x, d.y - y); if (dd < r * 2) { d.x += (d.x - x) / (dd || 1) * r * 1.6; d.y += (d.y - y) / (dd || 1) * r * 1.6; } }
}
let bubbleT = 0;
function bubbleOnce(text) { bubbleT = 1; bubbleText = text; }
let bubbleText = '';
// Cut-in: a slanted band slams across the screen with a portrait and the technique's name.
function cutIn(id) {
  const t = TECHNIQUES[id]; if (!t) return;
  const el = $('#cutin'); el.querySelector('strong').textContent = t.name; el.querySelector('small').textContent = t.kicker; el.querySelector('em').textContent = t.gloss;
  el.style.setProperty('--cut', t.colour); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
function honk() {
  if (!started) return; horn(); buzz(8);
  for (const w of walkers) if (Math.hypot(w.x - player.x, w.y - player.y) < 140 && Math.random() < .5) { w.say = ['Hello to you too!', 'Beep beep, star child.', 'I’m walking here! Joyfully.', 'Àṣẹ!'][Math.floor(Math.random() * 4)]; w.sayT = 2; }
}
function nextStation() { const st = radioSet.next(); radioLine = 0; if (player.car && running) { if (st.bpm) radioSet.start(); else radioSet.stop(); } updateRadio(true); note(1200, .05, 'square', .015); }
function updateRadio(force) {
  if (!player.car) return;
  if (!force && time - radioAt < 11) return;
  radioAt = time; const st = STATIONS[radioSet.station], name = st.name, lines = DJ[st.id];
  hud.radio.innerHTML = `<b>◉ ${name}</b> <span>${lines[radioLine++ % lines.length]}</span>`; hud.radio.classList.add('on');
}

// ── The map.
let mapImage = null;
function toggleMap(force) {
  const m = $('#map'), open = force ?? m.hidden;
  if (!started) return;
  m.hidden = !open;
  if (open) { pause(); drawMap(); } else if (!paused) resume();
}
function paintCityMap(scale) {
  const c = document.createElement('canvas'); c.width = c.height = N * scale; const x = c.getContext('2d');
  const col = { [T.ROAD]: '#2a2a4a', [T.WALK]: '#17142c', [T.BUILD]: '#0b0a18', [T.PLAZA]: '#3a2a3c', [T.PARK]: '#16362c', [T.WATER]: '#0d2b55' };
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) { x.fillStyle = col[city.tiles[ty * N + tx]]; x.fillRect(tx * scale, ty * scale, scale, scale); }
  return c;
}
function drawMap() {
  const c = $('#map-canvas'), size = Math.min(innerWidth - 32, innerHeight - 150, 760), r = Math.min(2, devicePixelRatio || 1);
  c.width = c.height = size * r; c.style.width = c.style.height = size + 'px';
  const x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0);
  mapImage ||= paintCityMap(4); x.imageSmoothingEnabled = false; x.drawImage(mapImage, 0, 0, size, size);
  const s = size / (N * TILE), dot = (px, py, col, rad, label) => { x.fillStyle = col; x.beginPath(); x.arc(px * s, py * s, rad, 0, TAU); x.fill(); if (label) { x.font = '10px "Space Mono", monospace'; x.fillText(label, px * s + rad + 3, py * s + 3); } };
  x.font = '11px Megrim, "Space Mono", monospace'; x.fillStyle = 'rgba(240,226,182,.75)';
  x.textAlign = 'center';
  for (const [id, bx, by] of [['market', 2, 2], ['signal', 7, 2], ['lagoon', 1.5, 6.5], ['gardens', 7, 6.5], ['street', 4.5, 9]]) x.fillText(DISTRICTS[id].name.toUpperCase(), (bx * PITCH + 1) * TILE * s, (by * PITCH + 1.4) * TILE * s);
  x.textAlign = 'left';
  dot(city.tower.x, city.tower.y, save.ending ? '#fff3c4' : '#f2c46d', 7, 'THE ADÉ');
  for (const sh of city.shrines) dot(sh.x, sh.y, '#9ef0c4', 3);
  dot(city.dojo.x, city.dojo.y, '#e5a181', 5, 'ROOFTOP 01 · DOJO');
  for (const t of city.threads) if (!threadsHeld.has(t.id)) dot(t.x, t.y, '#e9b9ce', 4);
  for (const j of city.jobs) if (!save.jobs.includes(j.id)) { const p = job?.id === j.id ? j.b : j.a; dot(p.x, p.y, '#f7ef6a', 5, j.title); }
  dot(player.x, player.y, '#ffffff', 5, 'YOU');
}

// ── Minimap.
const mini = $('#minimap'), mg = mini.getContext('2d');
let miniImage = null;
function drawMini() {
  const size = mini.clientWidth, r = Math.min(2, devicePixelRatio || 1);
  if (mini.width !== size * r) { mini.width = mini.height = size * r; }
  mg.setTransform(r, 0, 0, r, 0, 0); miniImage ||= paintCityMap(3);
  const view = 1400, s = size / view, ox = player.x - view / 2, oy = player.y - view / 2;
  mg.fillStyle = '#05050f'; mg.fillRect(0, 0, size, size);
  mg.drawImage(miniImage, ox / TILE * 3, oy / TILE * 3, view / TILE * 3, view / TILE * 3, 0, 0, size, size);
  const dot = (x, y, col, rad) => { let px = (x - ox) * s, py = (y - oy) * s; const c = size / 2, d = Math.hypot(px - c, py - c), lim = c - 6; if (d > lim) { px = c + (px - c) * lim / d; py = c + (py - c) * lim / d; } mg.fillStyle = col; mg.beginPath(); mg.arc(px, py, rad, 0, TAU); mg.fill(); };
  for (const t of city.threads) if (!threadsHeld.has(t.id)) dot(t.x, t.y, '#e9b9ce', 2.6);
  for (const j of city.jobs) if (!save.jobs.includes(j.id)) { const p = job?.id === j.id ? j.b : j.a; dot(p.x, p.y, '#f7ef6a', 3.4); }
  for (const d of drones) dot(d.x, d.y, '#c9b8ff', 2.6);
  dot(city.tower.x, city.tower.y, '#f2c46d', 4); dot(city.dojo.x, city.dojo.y, '#e5a181', 3);
  mg.save(); mg.translate(size / 2, size / 2); mg.rotate((player.car ? player.car.a : player.a) + Math.PI / 2);
  mg.fillStyle = '#fff'; mg.beginPath(); mg.moveTo(0, -6); mg.lineTo(4.5, 5); mg.lineTo(-4.5, 5); mg.closePath(); mg.fill(); mg.restore();
}

// ── Simulation.
function move(body, nx, ny, r, kind) {
  let hit = false;
  if (!blocked(city, nx, body.y, r, kind)) body.x = nx; else hit = true;
  if (!blocked(city, body.x, ny, r, kind)) body.y = ny; else hit = true;
  return hit;
}
function inputVector() {
  let x = 0, y = 0;
  if (keys.has('arrowleft') || keys.has('a')) x -= 1; if (keys.has('arrowright') || keys.has('d')) x += 1;
  if (keys.has('arrowup') || keys.has('w')) y -= 1; if (keys.has('arrowdown') || keys.has('s')) y += 1;
  return { x, y, keyboard: !!(x || y) };
}
function update(dt) {
  awning?.tick();
  time += dt;
  castCooldown = Math.max(0, castCooldown - dt);
  advanceArts(projectiles, dt, drones, (x, y, r) => blocked(city, x, y, r, 'okada'), (d, p) => {
    d.stunned = Math.max(d.stunned || 0, p.art.stun);
    d.x += Math.cos(p.a) * p.art.push; d.y += Math.sin(p.a) * p.art.push;
    shockwave(p.x, p.y, 35 + p.art.radius * 2);
  });
  const inp = inputVector();
  if (player.car) driveCar(player.car, dt, inp); else walk(dt, inp);
  const here = player.car || player;
  for (const c of cars) if (c !== player.car) updateNpc(c, dt);
  for (const w of walkers) updateWalker(w, dt, here);
  if (frame % 30 === 0) recycle(here);
  updateHeat(dt, here);
  updateDrones(dt, here);
  pickups(here);
  const d = districtAt(here.x, here.y); if (d !== district) { district = d; showDistrict(d); }
  updateRadio(false);
  if (crownHour > 0) crownHour = Math.max(0, crownHour - dt);
  dashCd = Math.max(0, dashCd - dt); boost = Math.max(0, boost - dt); speedFx = Math.max(boost > 0 || flare > 0 ? .25 : 0, speedFx - dt); bubbleT = Math.max(0, bubbleT - dt);
  const moving = player.car ? Math.abs(player.car.v) > 20 : (stick.mag > .12 || inp.keyboard);
  stillCharge = moving || player.car ? 0 : stillCharge + dt;
  if (stillCharge >= 1.5 && stillCharge - dt < 1.5 && progress.ase >= 50 && rankOf(score()) >= 2) { note(660, .25, 'sine', .03); buzz(10); }
  if (flare > 0) { flare = Math.max(0, flare - dt); for (const w of walkers) if (Math.hypot(w.x - here.x, w.y - here.y) < 240 && w.dance < .5) w.dance = 1.5 + Math.random(); if (frame % 4 === 0) ghosts.push({ x: here.x, y: here.y, a: player.car ? player.car.a : player.a, t: time, car: player.car }); if (!flare) renderAse(); }
  if (dance > 0) {
    dance = Math.max(0, dance - dt); player.a += dt * 9;
    let near = 0; for (const w of walkers) if (Math.hypot(w.x - player.x, w.y - player.y) < 160) { near++; if (w.dance < .5) { w.dance = 2.5 + Math.random() * 2; if (Math.random() < .5) { w.say = JOY[Math.floor(Math.random() * JOY.length)]; w.sayT = 2; } } }
    gainAse(dt * (7 + Math.min(6, near) * 3));
    if (!dance && !player.car) radioSet.stop();
  }
  while (ghosts.length && time - ghosts[0].t > .45) ghosts.shift();
  if (frame % 6 === 0) renderAse();
  whisperAt -= dt;
  if (whisperAt <= 0 && !hud.toast.classList.contains('on')) { whisperAt = 55 + Math.random() * 60; const pool = WHISPERS.filter(w => !w.min || threadsHeld.size >= w.min); const w = pool[Math.floor(Math.random() * pool.length)]; const a = Math.random() * TAU; whisper = { text: w.text, x: here.x + Math.cos(a) * 90, y: here.y + Math.sin(a) * 70, t: 0 }; }
  if (whisper) { whisper.t += dt; if (whisper.t > 6) whisper = null; }
  if (job?.stealth && heat >= 1) { say('leto', 'You were seen. I will find someone quieter. I always do.', 4600); job = null; hud.job.classList.remove('on'); }
  if (job) { job.left -= dt; hud.job.innerHTML = `<b>${job.title}</b><span>${job.stage === 'carry' ? job.drop : job.pickup}</span><em>${Math.max(0, Math.ceil(job.left))}s</em>`; if (job.left <= 0) failJob(); }
  // Camera: lead the way you are going, and pull back with speed.
  const speed = player.car ? Math.abs(player.car.v) : 0, lead = player.car ? .35 : 0;
  const tx = here.x + (player.car ? Math.cos(player.car.a) * player.car.v * lead : 0), ty = here.y + (player.car ? Math.sin(player.car.a) * player.car.v * lead : 0);
  cam.x += (tx - cam.x) * Math.min(1, dt * 4); cam.y += (ty - cam.y) * Math.min(1, dt * 4);
  const base = Math.min(W, H) < 560 ? .98 : 1.12, want = base * (1 - Math.min(.32, speed / 1300));
  cam.zoom += (want - cam.zoom) * Math.min(1, dt * 1.6);
  const mx = Math.max(0, W / cam.zoom / 2 - 260), my = Math.max(0, H / cam.zoom / 2 - 260), S = N * TILE;
  cam.x = mx * 2 > S ? S / 2 : clamp(cam.x, mx, S - mx); cam.y = my * 2 > S ? S / 2 : clamp(cam.y, my, S - my); cam.shake = Math.max(0, cam.shake - dt * 30);
}
function walk(dt, inp) {
  let vx = inp.x, vy = inp.y, run = keys.has('shift');
  if (!inp.keyboard && stick.mag > .12) { vx = stick.dx; vy = stick.dy; run = stick.mag > .82; }
  const direction = worldInput(vx, vy); vx = direction.x; vy = direction.y;
  const m = Math.hypot(vx, vy);
  if (m > .05) {
    if (m > 1) { vx /= m; vy /= m; }
    const sp = (run ? 290 : 190) * (flare > 0 ? 1.45 : 1); player.a = Math.atan2(vy, vx); player.step += dt * (run ? 14 : 9);
    move(player, player.x + vx * sp * dt, player.y + vy * sp * dt, player.r, 'foot');
  }
}
function driveCar(c, dt, inp) {
  let throttle = 0, steer = 0;
  if (inp.keyboard) { throttle = -inp.y; steer = inp.x; }
  else if (stick.mag > .15) {
    const direction = worldInput(stick.dx, stick.dy);
    const want = Math.atan2(direction.y, direction.x), diff = wrap(want - c.a);
    if (Math.abs(diff) > 2.4 && c.v < 60) { throttle = -stick.mag * .7; steer = clamp(-wrap(want + Math.PI - c.a) * 2.2, -1, 1); }
    else { throttle = stick.mag * (Math.abs(diff) > 1.6 ? .35 : 1); steer = clamp(diff * 2.2, -1, 1); }
  }
  const brake = keys.has(' ');
  if (throttle) c.v += throttle * c.acc * dt * (Math.sign(throttle) !== Math.sign(c.v) && c.v ? 1.8 : 1);
  else c.v *= 1 - Math.min(1, 1.4 * dt);
  if (brake) c.v *= 1 - Math.min(1, 4 * dt);
  c.v = clamp(c.v, -c.max * .4, c.max * (boost > 0 ? 1.45 : 1) * (flare > 0 ? 1.15 : 1));
  if (boost > 0 && frame % 3 === 0) ghosts.push({ x: c.x, y: c.y, a: c.a, t: time, car: c });
  c.a = wrap(c.a + steer * c.turn * dt * clamp(c.v / 140, -1, 1));
  // Drift: the ride goes where it was going a moment ago, and only slowly where it points. Brake to slide more.
  c.md ??= c.a;
  const grip = (Math.abs(c.v) < 140 ? 12 : c.type === 'okada' ? 6 : 4.2) * (brake ? .4 : 1);
  c.md = wrap(c.md + wrap(c.a - c.md) * Math.min(1, dt * grip));
  const slip = Math.abs(wrap(c.a - c.md));
  if (slip > .28 && Math.abs(c.v) > 160) { c.v *= 1 - slip * .5 * dt; if (frame % 2 === 0) skids.push({ x: c.x - Math.cos(c.a) * c.len * .35, y: c.y - Math.sin(c.a) * c.len * .35, a: c.a, w: c.wid, t: time }); if (skids.length > 260) skids.shift(); }
  if (Math.abs(c.v) > 230 && frame % 2 === 0) { trail.push({ x: c.x - Math.cos(c.a) * c.len / 2, y: c.y - Math.sin(c.a) * c.len / 2, a: c.a, t: time, w: c.wid }); if (trail.length > 28) trail.shift(); }
  const hit = move(c, c.x + Math.cos(c.md) * c.v * dt, c.y + Math.sin(c.md) * c.v * dt, c.r, c.type === 'okada' ? 'okada' : 'car');
  if (hit) { c.md = c.a; if (Math.abs(c.v) > 160) { cam.shake = reduced ? 0 : Math.min(10, Math.abs(c.v) / 50); buzz(20); note(90, .14, 'sawtooth', .04); } c.v *= -.3; }
  c.rx = c.x; c.ry = c.y; c.ra = c.a;
  player.x = c.x; player.y = c.y;
  // Bumping other rides: the wheel notices.
  for (const o of cars) {
    if (o === c) continue;
    const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy), min = o.r + c.r;
    if (d < min && d > 0) {
      const nx = dx / d, ny = dy / d, push = min - d;
      if (!blocked(city, o.x + nx * push, o.y + ny * push, o.r, o.type === 'okada' ? 'okada' : 'car')) { o.x += nx * push; o.y += ny * push; }
      if (Math.abs(c.v) > 90) { addHeat(.7 * vowById(save.vow).heatMul, 'bump'); tally('bumps'); o.wait = 1.6; o.honk = 1; cam.shake = reduced ? 0 : 6; buzz(25); note(70, .2, 'sawtooth', .05); }
      c.v *= .45;
    }
  }
}
function updateNpc(c, dt) {
  c.honk = Math.max(0, c.honk - dt);
  if (!c.npc) { c.v *= 1 - Math.min(1, 2 * dt); if (Math.abs(c.v) > 1) move(c, c.x + Math.cos(c.a) * c.v * dt, c.y + Math.sin(c.a) * c.v * dt, c.r, 'car'); c.rx = c.x; c.ry = c.y; c.ra = c.a; return; }
  const L = c.lane, here = player.car || player;
  // Look ahead: slow for the player and for cars in the lane.
  let want = c.cruise;
  const fx = Math.cos(c.a), fy = Math.sin(c.a);
  const ahead = (ox, oy, rr) => { const dx = ox - c.x, dy = oy - c.y, along = dx * fx + dy * fy, side = Math.abs(dx * -fy + dy * fx); return along > 0 && along < 70 + c.r && side < 16 + rr; };
  if (ahead(here.x, here.y, player.car ? player.car.r : 8)) { want = 0; if (!player.car && Math.random() < dt * .6) c.honk = .6; }
  for (const o of cars) if (o !== c && ahead(o.x, o.y, 6)) { want = Math.min(want, Math.max(0, o.v - 20)); }
  if (c.wait > 0) { c.wait -= dt; want = 0; }
  c.v += clamp(want - c.v, -500 * dt, 220 * dt);
  const prev = L.axis === 'x' ? c.x : c.y;
  if (L.axis === 'x') c.x += L.dir * c.v * dt; else c.y += L.dir * c.v * dt;
  const now = L.axis === 'x' ? c.x : c.y;
  // Crossing the centre of a cross street: maybe turn. U-turns only at the edge of the city.
  const centreOf = k => (k * PITCH + 1) * TILE;
  const m = Math.round((now / TILE - 1) / PITCH);
  if (m >= 0 && m <= BLOCKS && (prev - centreOf(m)) * (now - centreOf(m)) <= 0 && prev !== now) {
    const atEdge = (L.dir > 0 && m === BLOCKS) || (L.dir < 0 && m === 0);
    const options = [];
    for (const nd of [1, -1]) { const nk = L.k + nd; if (nk >= 0 && nk <= BLOCKS) options.push(nd); }
    if (atEdge || Math.random() < .32) {
      const nd = options[Math.floor(Math.random() * options.length)];
      c.lane = { axis: L.axis === 'x' ? 'y' : 'x', dir: nd, k: m };
      if (c.lane.axis === 'x') { c.y = laneFor(m, 'x', nd); c.a = nd > 0 ? 0 : Math.PI; }
      else { c.x = laneFor(m, 'y', nd); c.a = nd > 0 ? Math.PI / 2 : -Math.PI / 2; }
    }
  }
  // Glide the drawn car toward the true one, so turns read as turns.
  const k = Math.min(1, dt * 7); c.rx += (c.x - c.rx) * k; c.ry += (c.y - c.ry) * k; c.ra += wrap(c.a - c.ra) * k;
}
function updateWalker(w, dt, here) {
  w.sayT = Math.max(0, w.sayT - dt);
  if (w.dance > 0) { w.dance -= dt; return; }
  const d = Math.hypot(w.x - here.x, w.y - here.y), fast = player.car && Math.abs(player.car.v) > 70;
  if (fast && d < 46 + (player.car?.r || 0) && w.dodge <= 0) {
    // They are quick, in this city. Nobody gets hit; everybody has an opinion.
    const nx = (w.x - here.x) / (d || 1), ny = (w.y - here.y) / (d || 1), side = Math.sign(nx * -Math.sin(player.car.a) + ny * Math.cos(player.car.a)) || 1;
    w.dvx = -Math.sin(player.car.a) * side * 260; w.dvy = Math.cos(player.car.a) * side * 260; w.dodge = .45;
    w.say = SHOUTS[Math.floor(Math.random() * SHOUTS.length)]; w.sayT = 1.8; addHeat(.18, 'near-miss'); if (Math.random() < .5) tally('nearMisses');
  }
  if (w.dodge > 0) { w.dodge -= dt; move(w, w.x + w.dvx * dt, w.y + w.dvy * dt, 5, 'foot'); return; }
  w.turnT -= dt;
  const nx = w.x + Math.cos(w.a) * w.s * dt, ny = w.y + Math.sin(w.a) * w.s * dt, tx = Math.floor(nx / TILE), ty = Math.floor(ny / TILE), t = city.tiles[ty * N + tx];
  if (w.turnT <= 0 || t === T.ROAD || t === undefined || blocked(city, nx, ny, 5)) { w.a += (Math.random() < .5 ? 1 : -1) * Math.PI / 2 * (Math.random() < .2 ? 2 : 1); w.turnT = 2 + Math.random() * 6; if (t === T.ROAD && Math.random() < .25) { w.x = nx; w.y = ny; } }
  else { w.x = nx; w.y = ny; }
}
// Keep the street busy around you: walkers and traffic far away come back into the neighbourhood, offscreen.
function recycle(here) {
  const far = 1300, view = Math.max(W, H) / cam.zoom / 2 + 80;
  for (let i = walkers.length - 1; i >= 0; i--) if (Math.hypot(walkers[i].x - here.x, walkers[i].y - here.y) > far) { walkers.splice(i, 1); }
  let tries = 0;
  while (walkers.length < (coarse ? 46 : 64) && tries++ < 60) {
    const before = walkers.length; spawnWalker(here); const w = walkers[walkers.length - 1];
    if (walkers.length > before && Math.abs(w.x - here.x) < view && Math.abs(w.y - here.y) < view) walkers.pop();
  }
  for (const c of cars) {
    if (!c.npc || Math.hypot(c.x - here.x, c.y - here.y) < far) continue;
    for (let k = 0; k < 8; k++) {
      const axis = Math.random() < .5 ? 'x' : 'y', dir = Math.random() < .5 ? 1 : -1;
      const kk = clamp(Math.round(((axis === 'x' ? here.y : here.x) / TILE - 1) / PITCH) + Math.floor(Math.random() * 5) - 2, 0, BLOCKS);
      const along = clamp((axis === 'x' ? here.x : here.y) + (Math.random() - .5) * 1600, 2 * TILE, (N - 2) * TILE), lane = laneFor(kk, axis, dir);
      const x = axis === 'x' ? along : lane, y = axis === 'x' ? lane : along;
      if (Math.abs(x - here.x) < view && Math.abs(y - here.y) < view) continue;
      Object.assign(c, { x, y, rx: x, ry: y, a: axis === 'x' ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? Math.PI / 2 : -Math.PI / 2), lane: { axis, dir, k: kk }, wait: 0 }); c.ra = c.a; break;
    }
  }
}
// What the city says when nobody is speaking. Faint, gold, gone in a few seconds.
const WHISPERS = [
  { text: 'The tower counted you twice.' }, { text: 'Someone on the Long Street knows your walk.' },
  { text: 'Every ride you borrowed is written down. Nicely.' }, { text: 'The Wardens are not the ones watching.' },
  { text: 'Rain is how the city takes notes.' }, { text: 'A path with no exits is still a path.' },
  { text: 'You think you found the threads.', min: 3 }, { text: 'Keep going. It was always going to be you.', min: 6 },
  { text: 'Nobody asked you to be good. You were anyway. Noted.', min: 9 }, { text: 'The water is waiting for its turn.', min: 13 },
];
// Status rises with what you carry and finish. Every rise lights the crown's hour.
const RANKS = [[0, 'Walker-past'], [2, 'Regular on the Long Street'], [6, 'A name in the market'], [12, 'Known to the Wardens by first name'], [18, 'The one the crown hums for'], [26, 'Holder of threads'], [33, 'Not two']];
const score = () => threadsHeld.size * 2 + save.jobs.length * 3 + (save.golden ? 7 : 0);
const rankOf = sc => RANKS.reduce((r, [min], i) => sc >= min ? i : r, 0);
function checkRank() {
  const r = rankOf(score()); if (r <= (save.rank || 0)) return;
  save.rank = r; persist();
  const b = $('#status-banner'); b.querySelector('strong').textContent = RANKS[r][1]; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on');
  crownHour = 22; radioSet.flex(22); hit(.1, .4); note(392, .3, 'triangle', .05); note(523, .3, 'triangle', .05, .12); note(784, .6, 'triangle', .05, .24); buzz([20, 40, 20, 40, 60]);
}
function addHeat(n, why) {
  const before = Math.floor(heat); heat = Math.min(5.99, heat + n); calmFor = 0;
  const now = Math.floor(heat);
  if (now > before) {
    renderWheel(); buzz([20, 40, 20]);
    if (now === 1) say('seventh', 'Someone downstream felt that.', 3200);
    if (now === 2) say('sariputra', 'Footnote: the Wardens are following you. Lose them, or stand still at a stillpoint (the green lights).', 5200);
    if (now === 4) say('monitor', 'Real, or only vivid? Real. Those are real Wardens.', 3600);
  }
}
function updateHeat(dt, here) {
  const seen = drones.some(d => Math.hypot(d.x - here.x, d.y - here.y) < 380);
  if (!seen) calmFor += dt;
  if (heat > 0 && calmFor > (heat >= 2 ? 6 : 4)) { const before = Math.floor(heat); heat = Math.max(0, before - 1); calmFor = 0; renderWheel(); if (before >= 1 && heat < 1) say('avalokiteshvara', 'They lost you. The wheel slows. Breathe.', 3000); }
  const speed = player.car ? Math.abs(player.car.v) : (stick.mag > .1 || inputVector().keyboard ? 1 : 0);
  const atShrine = city.shrines.some(s => Math.hypot(s.x - here.x, s.y - here.y) < 56);
  if (heat > 0 && atShrine && speed < 25) { stillFor += dt; if (stillFor > 2) { heat = 0; stillFor = 0; renderWheel(); tally('stillpoints'); gainAse(15); note(523, .6, 'sine', .04); note(659, .8, 'sine', .03, .12); say('manjushri', 'The still point. One cut, and the confusion falls away. The wheel forgets you.', 4200); } }
  else stillFor = 0;
}
function updateDrones(dt, here) {
  const want = heat >= 2 ? Math.min(4, Math.floor(heat) - 1) : 0;
  while (drones.length < want) { const a = Math.random() * TAU; drones.push({ x: here.x + Math.cos(a) * 700, y: here.y + Math.sin(a) * 700, a: 0, spin: 0, leaving: false }); }
  for (let i = drones.length - 1; i >= 0; i--) {
    const d = drones[i]; d.spin += dt * 9;
    if (d.stunned > 0) { d.stunned = Math.max(0, d.stunned - dt); continue; }
    if (i >= want) d.leaving = true;
    const tx = d.leaving ? d.x + (d.x - here.x) : here.x, ty = d.leaving ? d.y + (d.y - here.y) : here.y;
    const ang = Math.atan2(ty - d.y, tx - d.x), sp = d.leaving ? 300 : 250 + heat * 45 - i * 20;
    d.a += wrap(ang - d.a) * Math.min(1, dt * 3); d.x += Math.cos(d.a) * sp * dt; d.y += Math.sin(d.a) * sp * dt;
    if (d.leaving && Math.hypot(d.x - here.x, d.y - here.y) > 1100) drones.splice(i, 1);
  }
  const close = drones.some(d => !d.leaving && !(d.stunned > 0) && Math.hypot(d.x - here.x, d.y - here.y) < 34);
  const untouchable = flare > 0 && vowById(save.vow).id === 'anchor';
  caught = close && !untouchable ? caught + dt : Math.max(0, caught - dt * .5);
  if (caught > 1.3) wheelTurns();
}
function wheelTurns() {
  tally('wheels');
  caught = 0; heat = 0; drones.length = 0; projectiles.length = 0; renderWheel(); wheelAt = time;
  if (player.car) leaveCar();
  if (job) { job = null; hud.job.classList.remove('on'); }
  hud.veil.classList.add('on'); buzz([60, 60, 120]); note(110, 1.2, 'sine', .06); note(82, 1.4, 'sine', .05, .2);
  setTimeout(() => { player.x = city.spawn.x; player.y = city.spawn.y; cam.x = player.x; cam.y = player.y; }, 900);
  setTimeout(() => { hud.veil.classList.remove('on'); say('ksitigarbha', 'The wheel turned, and you came round again on the Long Street. I wait down here for everyone. Your threads are still yours.', 6000); }, 2200);
}
function pickups(here) {
  for (const t of city.threads) {
    if (threadsHeld.has(t.id) || Math.hypot(t.x - here.x, t.y - here.y) > 30) continue;
    threadsHeld.add(t.id); save.threads = [...threadsHeld]; persist(); renderThreads(); chime(); buzz([15, 30, 15]); setTimeout(checkRank, 2600); gainAse(25);
    const w = works[t.id];
    hud.card.innerHTML = `<div class="sigil">${sigilSVG(t.id)}</div><p class="eyebrow">THREAD ${threadsHeld.size} OF 13 · HELD</p><h2>${esc(w.title)}</h2>${w.summary ? `<p>${esc(w.summary)}</p>` : ''}<small>${coarse ? 'Tap' : 'Click or press E'} to keep walking</small>`;
    hud.card.classList.add('on'); setTimeout(() => hud.card.classList.remove('on'), 6500);
    if (threadsHeld.size === 13) setTimeout(() => say('amitabha', 'Every thread is held. Bring them to the crown. The door after the last door is open.', 7000), 1500);
    else if (threadsHeld.size === 3) setTimeout(() => say('leto', 'Three. You think you are finding them. I set them where your feet would go.', 5600), 1400);
    else if (threadsHeld.size === 7) setTimeout(() => say('leto', 'Halfway. Notice how the city got quieter around you. That is not peace. That is attention.', 6000), 1400);
    else if (threadsHeld.size === 1) setTimeout(() => say('laplace', 'One thread. If I knew where every atom was, I would tell you where the other twelve are. Look at the map.', 5200), 1200);
  }
  const nearDojo = Math.hypot(city.dojo.x - here.x, city.dojo.y - here.y) < 40;
  if (nearDojo !== dojoOpen) { dojoOpen = nearDojo; $('#dojo-door').classList.toggle('on', nearDojo); if (nearDojo && !player.car) note(392, .3, 'sine', .035); }
  if (save.ending && !save.golden && Math.hypot(city.golden.x - here.x, city.golden.y - here.y) < 34) goldenEnding();
  if (threadsHeld.size === 13 && !save.ending && Math.hypot(city.tower.x - here.x, city.tower.y - here.y) < 150) ending();
  for (const j of city.jobs) {
    if (save.jobs.includes(j.id)) continue;
    if (!job && Math.hypot(j.a.x - here.x, j.a.y - here.y) < 34) {
      const dist = Math.hypot(j.b.x - j.a.x, j.b.y - j.a.y);
      job = { ...j, stage: 'carry', left: Math.round(dist / 150 + 25) }; hud.job.classList.add('on'); note(660, .2, 'triangle', .04);
      say(j.voice, `${j.pickup} ${j.drop}`, 5600);
    } else if (job?.id === j.id && Math.hypot(j.b.x - here.x, j.b.y - here.y) < 40) {
      save.jobs.push(j.id); persist(); job = null; hud.job.classList.remove('on'); heat = 0; renderWheel(); chime(); setTimeout(checkRank, 1800); gainAse(35);
      say(j.voice, j.done, 6000);
    }
  }
}
function failJob() { say('ksitigarbha', `Too slow for “${job.title}” this time. It will wait for you where it began.`, 4200); job = null; hud.job.classList.remove('on'); }
function goldenEnding() {
  save.golden = true; persist(); pause(); chime(); setTimeout(chime, 400); setTimeout(chime, 800); buzz([40, 80, 40, 80, 200]);
  $('#ending-kicker').textContent = 'FOURTEEN · THE THREAD ON NO MAP';
  $('#ending-title').textContent = 'Not two.';
  $('#ending-body').textContent = 'The fourteenth thread was the path you made getting here. Leto II laid the other thirteen where your feet would go; this one nobody laid. Nobody can hold it but the one who walked it, so the crown gives it back.';
  $('#ending-leto').textContent = 'Leto II: “I hold the city. You held yourself. I will allow it.”';
  $('#ending').hidden = false; setTimeout(checkRank, 600);
}
function ending() {
  save.ending = true; persist(); pause(); chime(); setTimeout(chime, 500); buzz([30, 60, 30, 60, 120]);
  $('#ending').hidden = false;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

// ── Drawing.
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  thirdPerson?.resize(W, H);
  if (!running) draw();
}
addEventListener('resize', resize);
const rain = Array.from({ length: reduced ? 0 : 110 }, () => ({ x: Math.random(), y: Math.random(), l: 8 + Math.random() * 16, s: .9 + Math.random() * .8 }));

function draw() {
  // Expire presentation effects in both renderers.
  while (waves.length && time - waves[0].t > .6) waves.shift();
  if (view3d) {
    thirdPerson.render({ player, cars, walkers, drones, time, ase: progress.ase, flare, dance, threadsHeld, save, job, ghosts, waves, projectiles });
    return;
  }
  const z = cam.zoom, sx = cam.shake ? (Math.random() - .5) * cam.shake : 0, sy = cam.shake ? (Math.random() - .5) * cam.shake : 0;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.fillStyle = '#04040c'; g.fillRect(0, 0, W, H);
  g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (W / 2 - cam.x * z + sx), dpr * (H / 2 - cam.y * z + sy));
  const vw = W / z / 2 + 260, vh = H / z / 2 + 260, x0 = cam.x - vw, x1 = cam.x + vw, y0 = cam.y - vh, y1 = cam.y + vh;
  drawGround(x0, y0, x1, y1);
  g.globalCompositeOperation = 'lighter';
  for (const p of city.puddles) if (p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) { g.globalAlpha = .16; g.fillStyle = p.c; g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.fill(); }
  g.globalAlpha = 1;
  for (const l of city.lamps) if (l.x > x0 && l.x < x1 && l.y > y0 && l.y < y1) stamp(l.c, l.x, l.y, 70, .35);
  for (const s of city.shrines) if (s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1) stamp('#9ef0c4', s.x, s.y, 60 + Math.sin(time * 2) * 6, heat > 0 ? .9 : .45);
  g.globalCompositeOperation = 'source-over';
  for (const s of city.shrines) if (s.x > x0 && s.x < x1 && s.y > y0 && s.y < y1) drawShrine(s);
  { const d = city.dojo; if (d.x > x0 && d.x < x1 && d.y > y0 && d.y < y1) { g.globalCompositeOperation = 'lighter'; stamp('#e5a181', d.x, d.y, 50, .5); g.globalCompositeOperation = 'source-over'; g.strokeStyle = '#e8e3d6'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(d.x - 10 + i * 2, d.y + 8 - i * 5); g.lineTo(d.x + 10 - i * 2, d.y + 8 - i * 5); g.stroke(); } g.fillStyle = '#e8e3d6'; g.font = '700 9px "Space Mono", monospace'; g.textAlign = 'center'; g.fillText('ROOF ↑', d.x, d.y + 22); } }
  for (const t of city.threads) if (!threadsHeld.has(t.id) && t.x > x0 && t.x < x1 && t.y > y0 && t.y < y1) drawThread(t);
  for (const j of city.jobs) if (!save.jobs.includes(j.id)) { const p = job?.id === j.id ? j.b : (!job ? j.a : null); if (p && p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1) drawMarker(p, job?.id === j.id); }
  for (const w of walkers) if (w.x > x0 && w.x < x1 && w.y > y0 && w.y < y1) drawWalker(w);
  drawSkids(); drawTrail();
  if (save.ending && !save.golden) drawGolden();
  for (const c of cars) if (c.rx > x0 && c.rx < x1 && c.ry > y0 && c.ry < y1) drawCar(c);
  drawGhosts();
  if (!player.car) drawPlayer();
  drawAura();
  drawWaves();
  for (const p of projectiles) {
    g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.strokeStyle = g.fillStyle = p.art.color; g.lineWidth = 2.5;
    if (p.art.id === 'spark') { g.beginPath(); g.moveTo(-17, 0); g.lineTo(9, 0); g.stroke(); }
    else { g.beginPath(); g.ellipse(0, 0, p.art.radius, p.art.id === 'disc' ? p.art.radius * .45 : p.art.radius, time * 5, 0, TAU); g.stroke(); }
    g.restore();
  }
  if (stillCharge > .3 && !player.car && progress.ase >= 50 && rankOf(score()) >= 2) { const k = Math.min(1, stillCharge / 1.5); g.strokeStyle = k >= 1 ? '#fff3c4' : 'rgba(158,240,196,.8)'; g.lineWidth = 2.5; g.beginPath(); g.arc(player.x, player.y, 26, -Math.PI / 2, -Math.PI / 2 + TAU * k); g.stroke(); if (k >= 1) { g.font = '700 10px "Space Mono", monospace'; g.textAlign = 'center'; g.fillStyle = '#fff3c4'; g.fillText('如 → 疾', player.x, player.y - 34); } }
  if (bubbleT > 0) bubble(player.x, player.y - 30, bubbleText);
  drawTrees(x0, y0, x1, y1);
  drawBuildings(x0, y0, x1, y1);
  drawTower();
  if (crownHour > 0) drawCrownHour();
  for (const d of drones) drawDrone(d);
  for (const w of walkers) if (w.sayT > 0 && w.x > x0 && w.x < x1 && w.y > y0 && w.y < y1) bubble(w.x, w.y - 20, w.say);
  for (const c of cars) if (c.honk > 0 && c.npc && c.rx > x0 && c.rx < x1) bubble(c.rx, c.ry - 26, 'BEEP');
  if (whisper) drawWhisper();
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  drawBloom(); drawRain(); drawSpeedLines(); drawVignette(); drawArrow(); drawImpact();
}
function drawGhosts() {
  for (const k of ghosts) {
    const a = Math.max(0, 1 - (time - k.t) / .45) * .55;
    g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.globalAlpha = a; g.globalCompositeOperation = 'lighter';
    if (k.car) { g.strokeStyle = '#7ef9ff'; g.lineWidth = 2; g.strokeRect(-k.car.len / 2, -k.car.wid / 2, k.car.len, k.car.wid); }
    else { g.scale(1.35, 1.35); g.fillStyle = flare > 0 ? '#f2c46d' : '#7ef9ff'; g.beginPath(); g.ellipse(0, 0, 6, 8, 0, 0, TAU); g.fill(); g.fillStyle = '#e9b9ce'; g.beginPath(); g.arc(1, 0, 4.2, 0, TAU); g.fill(); }
    g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
// The aura you can feel: petals of light that grow with Àṣẹ, and burn gold in a flare.
function drawAura() {
  const here = player.car || player, level = flare > 0 ? 1.6 : progress.ase / 100; if (level < .05 && dance <= 0) return;
  const n = 16, base = (player.car ? player.car.len * .7 : 16) + level * 14;
  g.globalCompositeOperation = 'lighter';
  stamp(flare > 0 ? '#f2c46d' : '#e9b9ce', here.x, here.y, base * 2.4, .25 + level * .25);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + time * (flare > 0 ? 2.4 : .9), r = base + Math.sin(time * 7 + i * 1.7) * (3 + level * 5);
    g.fillStyle = i % 2 ? (flare > 0 ? 'rgba(255,243,196,.5)' : 'rgba(233,185,206,.38)') : (flare > 0 ? 'rgba(242,196,109,.55)' : 'rgba(126,249,255,.3)');
    g.beginPath(); g.ellipse(here.x + Math.cos(a) * r, here.y + Math.sin(a) * r, 2 + level * 3, 5 + level * 7, a + Math.PI / 2, 0, TAU); g.fill();
  }
  if (dance > 0) for (let i = 0; i < 3; i++) { const a = time * 3 + i * 2.1, r = 26 + (time * 30 + i * 10) % 20; g.fillStyle = 'rgba(242,196,109,.8)'; g.font = '700 12px "Space Mono", monospace'; g.textAlign = 'center'; g.fillText('♪', here.x + Math.cos(a) * r, here.y + Math.sin(a) * r - 8); }
  g.globalCompositeOperation = 'source-over';
}
function drawWaves() {
  for (let i = waves.length - 1; i >= 0; i--) {
    const w = waves[i], age = time - w.t; if (age > .6) { waves.splice(i, 1); continue; }
    const k = age / .6; g.globalCompositeOperation = 'lighter';
    g.strokeStyle = `rgba(255,243,196,${1 - k})`; g.lineWidth = 6 * (1 - k) + 1; g.beginPath(); g.arc(w.x, w.y, w.r * (.2 + k), 0, TAU); g.stroke();
    g.strokeStyle = `rgba(126,249,255,${(1 - k) * .7})`; g.lineWidth = 2; g.beginPath(); g.arc(w.x, w.y, w.r * (.1 + k * .8), 0, TAU); g.stroke();
    for (let j = 0; j < 10; j++) { const a = j * TAU / 10 + w.t, r0 = w.r * (.3 + k * .9); g.beginPath(); g.moveTo(w.x + Math.cos(a) * r0, w.y + Math.sin(a) * r0); g.lineTo(w.x + Math.cos(a) * (r0 + 30 * (1 - k)), w.y + Math.sin(a) * (r0 + 30 * (1 - k))); g.stroke(); }
    g.globalCompositeOperation = 'source-over';
  }
}
// Speed lines, drawn fresh every frame so they flicker the way hand-drawn ones do.
function drawSpeedLines() {
  if (reduced || speedFx <= 0) return;
  const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2, n = coarse ? 34 : 54, a0 = Math.min(1, speedFx * 2.4);
  g.strokeStyle = flare > 0 ? `rgba(255,243,196,${.32 * a0})` : `rgba(230,240,255,${.28 * a0})`; g.lineWidth = 1.4; g.beginPath();
  for (let i = 0; i < n; i++) { const a = Math.random() * TAU, inner = R * (.42 + Math.random() * .3); g.moveTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.lineTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner); }
  g.stroke();
}
// The impact frame: first an inverted frame, then a white flash that falls away.
function drawImpact() {
  if (impact <= 0) return;
  if (hitstop > 0) { g.globalCompositeOperation = 'difference'; g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  else { g.fillStyle = `rgba(255,248,230,${Math.min(.55, impact)})`; g.fillRect(0, 0, W, H); }
}
function drawSkids() {
  while (skids.length && time - skids[0].t > 7) skids.shift();
  for (const k of skids) { const age = time - k.t; g.save(); g.translate(k.x, k.y); g.rotate(k.a); g.fillStyle = `rgba(233,185,206,${.22 * (1 - age / 7)})`; g.fillRect(-3, -k.w / 2, 6, 3); g.fillRect(-3, k.w / 2 - 3, 6, 3); g.restore(); }
}
function drawTrail() {
  if (trail.length < 2) return;
  g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const side of [-1, 1]) for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1], b = trail[i], age = time - b.t; if (age > .9) continue;
    const ox = -Math.sin(b.a) * b.w * .38 * side, oy = Math.cos(b.a) * b.w * .38 * side;
    g.strokeStyle = `rgba(255,42,109,${(1 - age / .9) * .55 * (i / trail.length)})`; g.lineWidth = 3;
    g.beginPath(); g.moveTo(a.x + ox, a.y + oy); g.lineTo(b.x + ox, b.y + oy); g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
}
function drawGolden() {
  const p = city.golden, pulse = .5 + Math.sin(time * 1.3) * .5;
  g.globalCompositeOperation = 'lighter'; stamp('#e8a04c', p.x, p.y, 70 + pulse * 30, .35 + pulse * .3); stamp('#fff3c4', p.x, p.y, 18, .7); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = `rgba(232,160,76,${.4 + pulse * .4})`; g.lineWidth = 1.2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(p.x, p.y, 16 + i * 10 + pulse * 6, 0, TAU); g.stroke(); }
}
// The crown's hour: searchlights from the adé sweep the whole city, the radio opens up.
function drawCrownHour() {
  const t = city.tower, [cx, cy] = proj(t.x, t.y, t.h * 1.08), a = Math.max(0, Math.min(1, crownHour / 3, (22 - crownHour) / 1.5));
  g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const ang = time * (.35 + i * .05) * (i % 2 ? 1 : -1) + i * TAU / 7, len = 2200, sp = 120;
    const ex = cx + Math.cos(ang) * len, ey = cy + Math.sin(ang) * len, nx = -Math.sin(ang) * sp, ny = Math.cos(ang) * sp;
    const gr = g.createLinearGradient(cx, cy, ex, ey), col = ['242,196,109', '233,185,206', '126,249,255'][i % 3];
    gr.addColorStop(0, `rgba(${col},${.32 * a})`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(ex - nx, ey - ny); g.lineTo(ex + nx, ey + ny); g.closePath(); g.fill();
  }
  stamp('#fff3c4', cx, cy, 260, .6 * a);
  g.globalCompositeOperation = 'source-over';
}
function drawWhisper() {
  const w = whisper, a = Math.max(0, Math.min(1, w.t / 1.2, (6 - w.t) / 1.5)) * .85;
  g.font = 'italic 15px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.globalCompositeOperation = 'lighter'; stamp('#e8a04c', w.x, w.y, 90, a * .25); g.globalCompositeOperation = 'source-over';
  g.fillStyle = `rgba(242,212,150,${a})`; g.fillText(w.text, w.x, w.y - w.t * 3);
}
// Bloom: the frame, shrunk and stretched back over itself. Bilinear smoothing does the blur for free.
const bloom = document.createElement('canvas'), bg = bloom.getContext('2d');
let slowFrames = 0, bloomOn = true;
function drawBloom() {
  if (!bloomOn) return;
  const bw = Math.max(1, Math.round(W / 6)), bh = Math.max(1, Math.round(H / 6));
  if (bloom.width !== bw || bloom.height !== bh) { bloom.width = bw; bloom.height = bh; }
  bg.globalCompositeOperation = 'copy'; bg.drawImage(canvas, 0, 0, bw, bh);
  g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = .24 + (crownHour > 0 ? .12 : 0);
  g.drawImage(bloom, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
}
function drawGround(x0, y0, x1, y1) {
  const tx0 = Math.max(0, Math.floor(x0 / TILE)), tx1 = Math.min(N - 1, Math.floor(x1 / TILE)), ty0 = Math.max(0, Math.floor(y0 / TILE)), ty1 = Math.min(N - 1, Math.floor(y1 / TILE));
  // Beyond the city: the lagoon's open water, a sea wall of light, and far-off lights on the other shore.
  if (x0 < 0 || y0 < 0 || x1 > N * TILE || y1 > N * TILE) {
    g.fillStyle = '#030a1f'; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    g.strokeStyle = 'rgba(126,249,255,.09)'; g.lineWidth = 1.2; g.beginPath();
    for (let yy = Math.floor(y0 / 26) * 26; yy < y1; yy += 26) for (let xx = Math.floor(x0 / 90) * 90; xx < x1; xx += 90) {
      if (xx >= 0 && xx < N * TILE && yy >= 0 && yy < N * TILE) continue;
      const o = ((xx * 7 + yy * 3) % 60) + Math.sin(time * .8 + xx * .01 + yy * .03) * 14; g.moveTo(xx + o, yy); g.lineTo(xx + o + 22, yy);
    }
    g.stroke();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) { const k = i * 997; stamp(NEONS[i % NEONS.length], -380 - (k % 300), (k % (N * TILE)), 90, .12); stamp(NEONS[(i + 1) % NEONS.length], (k % (N * TILE)), N * TILE + 300 + (k % 200), 120, .14); stamp(NEONS[(i + 2) % NEONS.length], N * TILE + 340, (k * 3 % (N * TILE)), 90, .12); stamp(NEONS[(i + 3) % NEONS.length], (k * 5 % (N * TILE)), -340, 100, .12); }
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(233,185,206,.55)'; g.lineWidth = 3; g.strokeRect(-3, -3, N * TILE + 6, N * TILE + 6);
    g.strokeStyle = 'rgba(233,185,206,.12)'; g.lineWidth = 14; g.strokeRect(-9, -9, N * TILE + 18, N * TILE + 18);
  }
  const fill = { [T.ROAD]: '#0b0b19', [T.WALK]: '#17132b', [T.BUILD]: '#0a0916', [T.PLAZA]: '#1b1330', [T.PARK]: '#0c1d1b', [T.WATER]: '#061433' };
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    const t = city.tiles[ty * N + tx], X = tx * TILE, Y = ty * TILE;
    g.fillStyle = fill[t]; g.fillRect(X, Y, TILE + .5, TILE + .5);
    if (t === T.ROAD) {
      const hx = ty % PITCH < 2, vx = tx % PITCH < 2;
      if (hx && !vx && ty % PITCH === 0) { g.fillStyle = 'rgba(242,196,109,.5)'; g.fillRect(X + 6, Y + TILE - 1.5, 18, 3); }
      if (vx && !hx && tx % PITCH === 0) { g.fillStyle = 'rgba(242,196,109,.5)'; g.fillRect(X + TILE - 1.5, Y + 6, 3, 18); }
      if (hx && !vx && (tx % PITCH === 2 || tx % PITCH === 8)) { g.fillStyle = 'rgba(238,232,219,.16)'; for (let i = 0; i < 5; i++) g.fillRect(X + 6 + i * 6, Y + 3, 3, TILE - 6); }
      if (vx && !hx && (ty % PITCH === 2 || ty % PITCH === 8)) { g.fillStyle = 'rgba(238,232,219,.16)'; for (let i = 0; i < 5; i++) g.fillRect(X + 3, Y + 6 + i * 6, TILE - 6, 3); }
    } else if (t === T.WALK) {
      g.fillStyle = 'rgba(126,249,255,.05)'; g.fillRect(X, Y, TILE, 1); g.fillRect(X, Y, 1, TILE);
      if (tx % PITCH === 2 || tx % PITCH === 8 || ty % PITCH === 2 || ty % PITCH === 8) {
        g.fillStyle = 'rgba(255,42,109,.22)';
        if (tx % PITCH === 2) g.fillRect(X, Y, 2, TILE); if (tx % PITCH === 8) g.fillRect(X + TILE - 2, Y, 2, TILE);
        if (ty % PITCH === 2) g.fillRect(X, Y, TILE, 2); if (ty % PITCH === 8) g.fillRect(X, Y + TILE - 2, TILE, 2);
      }
    } else if (t === T.PLAZA) {
      // Adire on the stones: a resist-dye circle and its dots, drawn fresh.
      g.strokeStyle = 'rgba(242,196,109,.16)'; g.lineWidth = 1.2; g.beginPath(); g.arc(X + 20, Y + 20, 11, 0, TAU); g.stroke();
      g.fillStyle = 'rgba(233,185,206,.18)'; for (let i = 0; i < 4; i++) g.fillRect(X + 4 + (i % 2) * 30, Y + 4 + (i >> 1) * 30, 2.5, 2.5);
    } else if (t === T.WATER) {
      g.strokeStyle = 'rgba(126,249,255,.12)'; g.lineWidth = 1.2; const o = (time * 12 + tx * 7 + ty * 13) % 40;
      g.beginPath(); g.moveTo(X + o * .5, Y + 12); g.lineTo(X + o * .5 + 14, Y + 12); g.moveTo(X + 40 - o * .4, Y + 30); g.lineTo(X + 40 - o * .4 - 10, Y + 30); g.stroke();
    } else if (t === T.PARK) {
      g.fillStyle = 'rgba(158,240,196,.05)'; if ((tx + ty) % 2) g.fillRect(X, Y, TILE, TILE);
    }
  }
}
function drawTrees(x0, y0, x1, y1) {
  for (const t of city.trees) {
    if (t.x < x0 || t.x > x1 || t.y < y0 || t.y > y1) continue;
    const f = 1 + .9 * .035, px = cam.x + (t.x - cam.x) * f, py = cam.y + (t.y - cam.y) * f;
    g.fillStyle = '#0a2a22'; g.beginPath(); g.arc(px, py, t.r, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(158,240,196,.35)'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(158,240,196,.18)'; g.beginPath(); g.arc(px - t.r * .3, py - t.r * .3, t.r * .45, 0, TAU); g.fill();
  }
}
// Buildings lean away from the camera: every roof corner is pushed out from the eye by its height.
const K = .036;
function proj(x, y, h) { const f = 1 + h * K; return [cam.x + (x - cam.x) * f, cam.y + (y - cam.y) * f]; }
function drawBuildings(x0, y0, x1, y1) {
  const list = [];
  for (const b of city.buildings) {
    if (b.x1 < x0 - 300 || b.x0 > x1 + 300 || b.y1 < y0 - 300 || b.y0 > y1 + 300) continue;
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; list.push([Math.hypot(cx - cam.x, cy - cam.y), b]);
  }
  list.sort((a, b) => b[0] - a[0]);
  for (const [, b] of list) drawBuilding(b);
}
function drawBuilding(b) {
  const base = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]], roof = base.map(([x, y]) => proj(x, y, b.h));
  const normals = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (let i = 0; i < 4; i++) {
    const a = base[i], c = base[(i + 1) % 4], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2, n = normals[i];
    if ((cam.x - mx) * n[0] + (cam.y - my) * n[1] <= 0) continue;
    const ra = roof[i], rc = roof[(i + 1) % 4];
    g.fillStyle = b.wall; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(c[0], c[1]); g.lineTo(rc[0], rc[1]); g.lineTo(ra[0], ra[1]); g.closePath(); g.fill();
    g.fillStyle = i % 2 ? 'rgba(0,0,0,.25)' : 'rgba(255,255,255,.02)'; g.fill();
    // Windows: rows of light, some burning rose and gold.
    const len = Math.hypot(c[0] - a[0], c[1] - a[1]), cols = Math.max(1, Math.floor(len / 13)), rows = Math.max(1, Math.floor(b.h * 2.2));
    let s = b.seed + i * 977;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      s = (s * 1103515245 + 12345) & 0x7fffffff; if (s % 100 > 46) continue;
      const u = (q + .5) / cols, v = (r + .6) / (rows + .4);
      const bx = a[0] + (c[0] - a[0]) * u, by = a[1] + (c[1] - a[1]) * u, tx = ra[0] + (rc[0] - ra[0]) * u, ty = ra[1] + (rc[1] - ra[1]) * u;
      g.fillStyle = s % 7 === 0 ? '#e9b9ce' : s % 5 === 0 ? '#f2c46d' : s % 3 === 0 ? '#7ef9ff' : '#ffe9b8';
      g.globalAlpha = .35 + (s % 13) / 26; g.fillRect(bx + (tx - bx) * v - 2, by + (ty - by) * v - 1.5, 4, 3);
    }
    g.globalAlpha = 1;
  }
  // The roof.
  g.fillStyle = '#100d24'; g.beginPath(); roof.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  g.globalCompositeOperation = 'lighter';
  g.strokeStyle = b.neon; g.globalAlpha = .18; g.lineWidth = 7; g.stroke(); g.globalAlpha = .9; g.lineWidth = 1.6; g.stroke(); g.globalAlpha = 1;
  g.globalCompositeOperation = 'source-over';
  const [rx0, ry0] = roof[0], [rx1, ry1] = roof[2], w = rx1 - rx0, h = ry1 - ry0, cx = rx0 + w / 2, cy = ry0 + h / 2;
  if (b.seed % 5 === 0 && b.roof !== 'dojo' && Math.min(w, h) > 40) drawEye(b, rx0 + w * .78, ry0 + h * .24);
  if (b.roof === 'wheel' && Math.min(w, h) > 30) {
    g.strokeStyle = b.neon; g.globalAlpha = .55; g.lineWidth = 1.4; const r = Math.min(w, h) * .3; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + time * .2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); g.stroke(); } g.globalAlpha = 1;
  } else if (b.roof === 'dojo') {
    // The Stillpoint Dojo seen from the street: an ivory sparring circle, an ember wind-up, a mint counter.
    const r = Math.min(w, h) * .36;
    g.fillStyle = '#0c1518'; g.fillRect(rx0 + 3, ry0 + 3, w - 6, h - 6);
    g.strokeStyle = 'rgba(232,227,214,.85)'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
    g.strokeStyle = 'rgba(232,227,214,.25)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r * .55, 0, TAU); g.stroke();
    const t1 = time * .9;
    g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#e5a181'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, r * .82, t1, t1 + .9); g.stroke();
    g.strokeStyle = '#9fc8bb'; g.beginPath(); g.arc(cx, cy, r * .82, t1 + Math.PI, t1 + Math.PI + .5); g.stroke(); g.globalCompositeOperation = 'source-over';
    for (const [k, col] of [[0, '#e5a181'], [Math.PI, '#e8e3d6']]) { const a = t1 * .6 + k; g.fillStyle = col; g.beginPath(); g.arc(cx + Math.cos(a) * r * .4, cy + Math.sin(a) * r * .4, 4.5, 0, TAU); g.fill(); }
    g.font = '700 10px "Space Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8e3d6'; g.fillText('不二', cx, cy);
    g.fillStyle = 'rgba(232,227,214,.7)'; g.font = '700 9px "Space Mono", monospace'; g.fillText('STILLPOINT DOJO · ROOFTOP 01', cx, ry1 - 10);
  } else if (b.roof === 'adire') {
    g.save(); g.beginPath(); g.rect(rx0 + 4, ry0 + 4, w - 8, h - 8); g.clip(); g.strokeStyle = 'rgba(126,140,255,.25)'; g.lineWidth = 1;
    for (let k = -h; k < w; k += 9) { g.beginPath(); g.moveTo(rx0 + k, ry0); g.lineTo(rx0 + k + h, ry0 + h); g.stroke(); }
    g.fillStyle = 'rgba(242,196,109,.35)'; for (let yy = ry0 + 8; yy < ry1 - 4; yy += 14) for (let xx = rx0 + 8; xx < rx1 - 4; xx += 14) g.fillRect(xx, yy, 2, 2); g.restore();
  } else if (b.roof === 'garden') {
    g.fillStyle = 'rgba(158,240,196,.18)'; g.fillRect(rx0 + 5, ry0 + 5, w - 10, h - 10);
  } else if (b.roof === 'vents') {
    g.fillStyle = '#1d1a3c'; let s = b.seed; for (let i = 0; i < 3; i++) { s = (s * 69069 + 1) & 0x7fffffff; g.fillRect(rx0 + 6 + (s % Math.max(1, w - 20)), ry0 + 6 + ((s >> 8) % Math.max(1, h - 20)), 10, 8); }
  }
  if (b.sign && w > 34) {
    const size = clamp(Math.min(w / (b.sign.length * .75), h * .45), 9, 26);
    g.font = `700 ${size}px "Space Mono", monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.globalCompositeOperation = 'lighter'; stamp(b.neon, cx, cy, size * 2.4, .4);
    const flick = (b.seed % 11 === 0 && Math.sin(time * 13 + b.seed) > .7) ? .25 : 1;
    g.fillStyle = b.neon; g.globalAlpha = flick; g.fillText(b.sign, cx, cy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
}
// The city watches back. Some rooftops have an eye; more open the more you carry and the louder you are.
function drawEye(b, ex, ey) {
  const attention = .12 + threadsHeld.size / 15 + heat * .12 + (job?.stealth ? .25 : 0), thr = (b.seed % 1000) / 1000;
  let open = clamp((attention - thr) * 5, 0, 1); if (!open) return;
  if (Math.sin(time * .7 + b.seed) > .985) open *= .1;
  const here = player.car || player, ang = Math.atan2(here.y - ey, here.x - ex), R = 11;
  g.save(); g.translate(ex, ey);
  g.fillStyle = '#05040c'; g.beginPath(); g.moveTo(-R * 1.6, 0); g.quadraticCurveTo(0, -R * 1.25 * open, R * 1.6, 0); g.quadraticCurveTo(0, R * 1.25 * open, -R * 1.6, 0); g.fill();
  g.strokeStyle = '#e8a04c'; g.lineWidth = 1.3; g.stroke();
  g.save(); g.clip(); g.fillStyle = '#e8a04c'; g.beginPath(); g.arc(Math.cos(ang) * R * .7, Math.sin(ang) * R * .45, R * .55, 0, TAU); g.fill();
  g.fillStyle = '#05040c'; g.beginPath(); g.ellipse(Math.cos(ang) * R * .8, Math.sin(ang) * R * .5, R * .14, R * .42, 0, 0, TAU); g.fill(); g.restore();
  g.restore();
  g.globalCompositeOperation = 'lighter'; stamp('#e8a04c', ex, ey, 30, .25 * open); g.globalCompositeOperation = 'source-over';
}
function drawTower() {
  const t = city.tower, layers = 7;
  if (Math.abs(t.x - cam.x) > W / cam.zoom + 600 || Math.abs(t.y - cam.y) > H / cam.zoom + 600) return;
  // The adé: tiers of beads rising to a bird, a wheel of light around its crown, and the beam.
  for (let i = 0; i <= layers; i++) {
    const h = t.h * i / layers, [cx, cy] = proj(t.x, t.y, h), f = 1 + h * K, r = t.r * f * (1 - i / (layers + 2.2));
    g.fillStyle = i % 2 ? '#1b1140' : '#241552'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    g.strokeStyle = i === layers ? '#f2c46d' : 'rgba(242,196,109,.55)'; g.lineWidth = 1.5; g.stroke();
    const beads = 18 + i * 2, cols = ['#f2c46d', '#e9b9ce', '#7ef9ff', '#e0452f'];
    for (let k = 0; k < beads; k++) { const a = k / beads * TAU + i * .3; g.fillStyle = cols[(k + i) % 4]; g.beginPath(); g.arc(cx + Math.cos(a) * r * .88, cy + Math.sin(a) * r * .88, 1.8 + i * .12, 0, TAU); g.fill(); }
  }
  const [cx, cy] = proj(t.x, t.y, t.h * 1.08), f = 1 + t.h * 1.08 * K, ready = threadsHeld.size === 13, lit = save.ending;
  if (save.golden) { g.globalCompositeOperation = 'lighter'; stamp('#e8a04c', cx, cy, 300 + Math.sin(time * .9) * 30, .35); g.globalCompositeOperation = 'source-over'; }
  g.globalCompositeOperation = 'lighter';
  stamp('#f2c46d', cx, cy, (lit ? 230 : ready ? 170 : 110) + Math.sin(time * 1.6) * 10, lit ? 1 : .8);
  stamp('#e9b9ce', cx, cy, lit ? 360 : 200, lit ? .5 : .25);
  g.strokeStyle = '#f2c46d'; g.globalAlpha = .7; g.lineWidth = 1.5; const R = 34 * f;
  g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + time * .25; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * .55, cy + Math.sin(a) * R * .55); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
  if (lit) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 - time * .1; g.globalAlpha = .25; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 520, cy + Math.sin(a) * 520); g.stroke(); }
  g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  // The bird at the top, wings open.
  g.save(); g.translate(cx, cy); g.scale(f * 1.2, f * 1.2); g.fillStyle = '#f7e2a4';
  g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(4, -4, 14, -6); g.quadraticCurveTo(7, 0, 3, 2); g.lineTo(0, 9); g.lineTo(-3, 2); g.quadraticCurveTo(-7, 0, -14, -6); g.quadraticCurveTo(-4, -4, 0, -9); g.fill(); g.restore();
}
function drawThread(t) {
  const p = sigil(t.id), bob = Math.sin(time * 2.4 + t.x) * 3;
  g.globalCompositeOperation = 'lighter'; stamp('#e9b9ce', t.x, t.y, 46, .6); stamp('#f2c46d', t.x, t.y, 22, .5); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(t.x, t.y + bob); g.rotate(Math.sin(time + t.y) * .15); g.scale(.62, .62);
  g.strokeStyle = '#fff3d6'; g.lineWidth = 2.4; g.lineCap = g.lineJoin = 'round'; if (p) g.stroke(p); g.restore();
  g.strokeStyle = 'rgba(233,185,206,.6)'; g.lineWidth = 1; g.beginPath(); g.arc(t.x, t.y, 20 + Math.sin(time * 3) * 2, 0, TAU); g.stroke();
}
function drawShrine(s) {
  g.strokeStyle = '#9ef0c4'; g.lineWidth = 1.5; g.globalAlpha = .8; g.beginPath(); g.arc(s.x, s.y, 14, 0, TAU); g.stroke();
  g.fillStyle = '#9ef0c4'; g.font = '700 13px "Space Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('如', s.x, s.y + 1); g.globalAlpha = 1;
}
function drawMarker(p, drop) {
  const r = 18 + Math.sin(time * 4) * 3, col = drop ? '#7ef9ff' : '#f7ef6a';
  g.globalCompositeOperation = 'lighter'; stamp(col, p.x, p.y, 60, .55); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = col; g.lineWidth = 2; g.save(); g.translate(p.x, p.y); g.rotate(Math.PI / 4 + time * .5); g.strokeRect(-r / 2, -r / 2, r, r); g.restore();
  g.fillStyle = col; g.font = '700 10px "Space Mono", monospace'; g.textAlign = 'center'; g.fillText(drop ? 'DROP' : 'JOB', p.x, p.y - 26);
}
function drawWalker(w) {
  g.save(); g.translate(w.x, w.y);
  if (w.dance > 0) { const b = Math.sin(time * 14 + w.x) ; g.translate(b * 2.5, Math.abs(b) * -3); g.rotate(b * .4); g.globalCompositeOperation = 'lighter'; g.drawImage(glow(w.c), -16, -16, 32, 32); g.globalCompositeOperation = 'source-over'; }
  if (w.umbrella) { g.fillStyle = 'rgba(16,13,36,.9)'; g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.strokeStyle = w.c; g.lineWidth = 1.3; g.stroke(); g.beginPath(); g.arc(0, 0, 1.5, 0, TAU); g.fillStyle = w.c; g.fill(); }
  else { g.fillStyle = '#2a2350'; g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillStyle = w.c; g.beginPath(); g.arc(Math.cos(w.a) * 1.5, Math.sin(w.a) * 1.5, 2.6, 0, TAU); g.fill(); }
  g.restore();
}
function drawPlayer() {
  const p = player, pulse = 1 + Math.sin(time * 3) * .08;
  g.globalCompositeOperation = 'lighter'; stamp('#e9b9ce', p.x, p.y, 34 * pulse, .55); stamp('#f2c46d', p.x, p.y, 16, .35); g.globalCompositeOperation = 'source-over';
  g.strokeStyle = 'rgba(242,196,109,.75)'; g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, 15, 0, TAU); g.stroke();
  g.strokeStyle = 'rgba(233,185,206,.9)'; g.beginPath(); g.arc(p.x, p.y, 15, p.a - .45, p.a + .45); g.lineWidth = 3; g.stroke();
  g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1.35, 1.35);
  const swing = Math.sin(p.step) * 3;
  g.fillStyle = '#2b1f5c'; g.fillRect(-2 + swing, -7, 5, 3); g.fillRect(-2 - swing, 4, 5, 3);
  g.fillStyle = '#e9b9ce'; g.beginPath(); g.ellipse(0, 0, 6, 8, 0, 0, TAU); g.fill();
  g.fillStyle = '#1a1033'; g.beginPath(); g.arc(1, 0, 4.2, 0, TAU); g.fill();
  g.strokeStyle = '#f2c46d'; g.lineWidth = 1.2; g.beginPath(); g.arc(1, 0, 4.2, -.9, .9); g.stroke();
  g.restore();
}
function drawCar(c) {
  const x = c.rx, y = c.ry, a = c.ra, L = c.len, Wd = c.wid;
  g.save(); g.translate(x, y); g.rotate(a);
  if (Math.abs(c.v) > 5 || c === player.car) {
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = c === player.car ? .5 : .28; g.fillStyle = '#fff4d0';
    g.beginPath(); g.moveTo(L / 2, -Wd / 3); g.lineTo(L / 2 + 120, -Wd * 1.8); g.lineTo(L / 2 + 120, Wd * 1.8); g.lineTo(L / 2, Wd / 3); g.closePath();
    const gr = g.createLinearGradient(L / 2, 0, L / 2 + 120, 0); gr.addColorStop(0, 'rgba(255,244,208,.55)'); gr.addColorStop(1, 'rgba(255,244,208,0)'); g.fillStyle = gr; g.fill();
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  if (c.type === 'okada') {
    g.globalCompositeOperation = 'lighter'; stamp(c.body, 0, 0, 26, .7); g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#121029'; g.beginPath(); g.ellipse(0, 0, L / 2, Wd / 2, 0, 0, TAU); g.fill();
    g.strokeStyle = c.body; g.lineWidth = 1.6; g.stroke();
    g.fillStyle = c.body; g.fillRect(-2, -Wd / 2 - 1, 4, Wd + 2);
    if (c === player.car) { g.fillStyle = '#e9b9ce'; g.beginPath(); g.arc(-3, 0, 4, 0, TAU); g.fill(); }
  } else {
    g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(-L / 2 + 2, -Wd / 2 + 3, L, Wd);
    g.fillStyle = c.type === 'danfo' ? c.body : '#15122c'; roundRect(-L / 2, -Wd / 2, L, Wd, 5); g.fill();
    if (c.type === 'danfo') { g.fillStyle = '#111'; g.fillRect(-L / 2 + 6, -Wd / 2, 3, Wd); g.fillRect(-L / 2 + 14, -Wd / 2, 3, Wd); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-L / 2 + 20, -Wd / 2 + 3, L - 30, Wd - 6); }
    else { g.strokeStyle = c.body; g.lineWidth = 1.6; roundRect(-L / 2, -Wd / 2, L, Wd, 5); g.stroke(); g.fillStyle = c.body; g.fillRect(-L / 2 + 4, -1, L - 10, 2); }
    g.fillStyle = 'rgba(126,249,255,.35)'; g.fillRect(L / 2 - 12, -Wd / 2 + 3, 6, Wd - 6);
    g.fillStyle = '#ffe9b8'; g.fillRect(L / 2 - 2, -Wd / 2 + 2, 2, 4); g.fillRect(L / 2 - 2, Wd / 2 - 6, 2, 4);
    g.fillStyle = c.v < -5 || (c === player.car && keys.has(' ')) ? '#ff2a6d' : '#a3123f'; g.fillRect(-L / 2, -Wd / 2 + 2, 2, 4); g.fillRect(-L / 2, Wd / 2 - 6, 2, 4);
    if (c === player.car) { g.globalCompositeOperation = 'lighter'; stamp('#e9b9ce', 0, 0, L * .9, .35); g.globalCompositeOperation = 'source-over'; }
  }
  g.restore();
}
function roundRect(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function drawDrone(d) {
  const here = player.car || player, [x, y] = proj(d.x, d.y, 3);
  g.globalCompositeOperation = 'lighter';
  const ang = Math.atan2(here.y - y, here.x - x), gr = g.createRadialGradient(x, y, 0, x, y, 150); gr.addColorStop(0, 'rgba(201,184,255,.35)'); gr.addColorStop(1, 'rgba(201,184,255,0)');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 150, ang - .3, ang + .3); g.closePath(); g.fill();
  stamp('#c9b8ff', x, y, 30, .8); g.globalCompositeOperation = 'source-over';
  g.save(); g.translate(x, y); g.rotate(d.a);
  g.fillStyle = '#0e0b22'; g.strokeStyle = '#c9b8ff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, -9); g.lineTo(-4, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke();
  g.rotate(d.spin); g.strokeStyle = 'rgba(201,184,255,.6)'; g.beginPath(); g.arc(0, 0, 15, 0, 1.4); g.stroke(); g.beginPath(); g.arc(0, 0, 15, Math.PI, Math.PI + 1.4); g.stroke();
  g.restore();
}
function bubble(x, y, text) {
  g.font = '700 11px "Space Mono", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(text).width + 12; g.fillStyle = 'rgba(8,7,20,.86)'; roundRect(x - w / 2, y - 9, w, 18, 6); g.fill();
  g.strokeStyle = 'rgba(233,185,206,.6)'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#f6eedd'; g.fillText(text, x, y + .5);
}
function drawRain() {
  if (!rain.length) return;
  g.strokeStyle = 'rgba(180,200,255,.22)'; g.lineWidth = 1; g.beginPath();
  for (const r of rain) { r.y += .016 * r.s; r.x -= .003 * r.s; if (r.y > 1) { r.y = 0; r.x = Math.random() * 1.1; } const x = r.x * W, y = r.y * H; g.moveTo(x, y); g.lineTo(x - r.l * .25, y + r.l); }
  g.stroke();
}
let vignette = null;
function drawVignette() {
  if (!vignette || vignette.w !== W || vignette.h !== H) { const gr = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.max(W, H) * .75); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(12,2,24,.7)'); vignette = { w: W, h: H, gr }; }
  g.fillStyle = vignette.gr; g.fillRect(0, 0, W, H);
}
// A gold chevron at the edge of the screen toward whatever you are carrying something to.
function drawArrow() {
  const here = player.car || player;
  const target = job ? job.b : (threadsHeld.size === 13 && !save.ending ? city.tower : null);
  if (!target) return;
  const dx = (target.x - here.x) * cam.zoom, dy = (target.y - here.y) * cam.zoom;
  if (Math.abs(dx) < W / 2 - 40 && Math.abs(dy) < H / 2 - 40) return;
  const a = Math.atan2(dy, dx), m = Math.min((W / 2 - 34) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 90) / Math.abs(Math.sin(a) || 1e-6));
  g.save(); g.translate(W / 2 + Math.cos(a) * m, H / 2 + Math.sin(a) * m); g.rotate(a);
  g.fillStyle = job ? '#7ef9ff' : '#f2c46d'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-8, -9); g.lineTo(-3, 0); g.lineTo(-8, 9); g.closePath(); g.fill(); g.restore();
}

function loop(now) {
  loopFrame = null;
  if (!running) return;
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; frame++;
  // If the device is struggling, the bloom goes first; the city stays.
  if (bloomOn && frame > 90) { slowFrames = dt > .024 ? slowFrames + 1 : Math.max(0, slowFrames - 1); if (slowFrames > 90) bloomOn = false; }
  impact = Math.max(0, impact - dt);
  if (hitstop > 0) { hitstop -= dt; draw(); } else { update(dt); draw(); } if (frame % 4 === 0) drawMini();
  if (running) loopFrame = requestAnimationFrame(loop);
}

// Third-person presentation shares the existing simulation, pauses and saved progress.
function toggleView(force) {
  view3d = thirdPerson ? (force ?? !view3d) : false;
  document.body.classList.toggle('third-person', view3d);
  $('#city').setAttribute('aria-hidden', String(view3d));
  $('#city3d').setAttribute('aria-hidden', String(!view3d));
  $('#btn-view').textContent = view3d ? '3D · VIEW' : 'OVERHEAD';
  $('#btn-view').setAttribute('aria-pressed', String(view3d));
  $('#camera-help').textContent = view3d ? (coarse ? 'LEFT: MOVE · RIGHT: LOOK' : 'DRAG TO LOOK · C RECENTER · V VIEW') : 'OVERHEAD · V CHANGE VIEW';
  if (thirdPerson) thirdPerson.recenter((player.car || player).a);
  draw();
}
try {
  thirdPerson = createThirdPerson({ canvas: $('#city3d'), city, reduced, coarse, decorate: createAwningArt, onLost: () => {
    toggleView(false); $('#btn-view').disabled = true; const lostRenderer = thirdPerson; thirdPerson = null; lostRenderer?.dispose();
    $('#camera-help').textContent = '3D unavailable · overhead play continues';
  } });
  view3d = true; document.body.classList.add('third-person');
} catch (error) {
  console.warn('3D unavailable; the overhead city remains playable.', error.message);
  $('#btn-view').disabled = true;
  $('#camera-help').textContent = '3D unavailable · overhead play continues';
}
$('#btn-view').addEventListener('click', () => toggleView());
$('#btn-recenter').addEventListener('click', () => { if (view3d) { thirdPerson.recenter((player.car || player).a); draw(); } });
const lookPad = $('#look-pad'); let look = null;
lookPad.addEventListener('pointerdown', e => {
  if (!view3d || !started || paused || look) return;
  look = { id: e.pointerId, x: e.clientX, y: e.clientY }; lookPad.setPointerCapture(e.pointerId);
});
lookPad.addEventListener('pointermove', e => {
  if (!view3d || !look || look.id !== e.pointerId) return;
  thirdPerson.orbit(e.clientX - look.x, e.clientY - look.y); look.x = e.clientX; look.y = e.clientY; draw();
});
const endLook = e => { if (look?.id === e.pointerId) look = null; };
lookPad.addEventListener('pointerup', endLook); lookPad.addEventListener('pointercancel', endLook);
lookPad.addEventListener('wheel', e => { if (view3d) { e.preventDefault(); thirdPerson.zoom(e.deltaY); draw(); } }, { passive: false });
addEventListener('blur', () => { look = null; stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); });
addEventListener('pagehide', e => { if (!e.persisted) thirdPerson?.dispose(); });

awning = mountAwning({
  getPosition: () => player,
  available: () => started && !paused && !player.car && heat < 1 && $('#map').hidden && $('#ending').hidden,
  onOpen: () => { paused = true; pause(); keys.clear(); stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); look = null; },
  onClose: () => { paused = false; if (!document.hidden) resume(); },
});
// Before you walk in: the city is already lit behind the title, drawn once.
resize(); cam.zoom = Math.min(W, H) < 560 ? .7 : .9; cam.x = city.tower.x; cam.y = city.tower.y + 260; draw(); drawMini();
cam.x = player.x; cam.y = player.y;
if (thirdPerson) toggleView(true);
document.body.classList.toggle('touch', coarse);
$('#controls-hint').textContent = coarse ? 'Left thumb: move. Right thumb: look. ASK: borrow a ride. STEP: flash step.' : 'WASD move · Drag to look · C recenter · V change view · F cast · 1–3 art · Q flash step · X dance · E borrow a ride · Esc pause';
$('#begin').textContent = threadsHeld.size ? `Walk back in (${threadsHeld.size}/13 held)` : 'Walk in';
if (save.ending) $('#title-line').textContent = 'The crown remembers you. The city is still yours to walk.';
window.__xi = { awning, projectiles, castArt, get selectedArt() { return selectedArt; }, get view3d() { return view3d; }, get renderer3d() { return thirdPerson?.inspect(); }, toggleView, city, player, cars, get heat() { return heat; }, set heat(v) { heat = v; renderWheel(); }, threadsHeld, begin, action, toggleMap, update, draw, get job() { return job; }, save, checkRank, radioSet, set crownHour(v) { crownHour = v; }, set whisperAt(v) { whisperAt = v; }, goldenEnding, togglePause, dash, startDance, get ase() { return progress.ase; }, set ase(v) { progress.ase = v; renderAse(); }, get flare() { return flare; }, technique, shockwave, set stillCharge(v) { stillCharge = v; }, get hitstop() { return hitstop; } };

// Enable entry only after the city and its input handlers are ready.
$('#begin').disabled = false;
$('#begin').removeAttribute('aria-busy');

progress.subscribe(() => { Object.assign(save, progress.snapshot()); renderThreads(); renderAse(); });

for (const door of document.querySelectorAll('.rain-door')) for (const type of ['keydown', 'keyup']) door.addEventListener(type, e => e.stopPropagation());
