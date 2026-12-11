import { createThirdPerson } from '../third-person.js';
import { arenaCity, decorateArena, drawOverhead } from './view.js';
import { newBattle, startBattle, pauseBattle, updateBattle, cast, step, parry, goldenPath, artOf, targetOf, VOWS } from './core.js';
const $ = s => document.querySelector(s), coarse = matchMedia('(pointer:coarse)').matches, reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;
let state = newBattle(), renderer = null, three = false, framePending = false, last = 0, uiAt = -1, look = null;
const keys = new Set(), stick = { id: null, x: 0, y: 0, dx: 0, dy: 0 }, base = { cars: [], walkers: [], drones: [], threadsHeld: new Set(), save: { jobs: [], ending: false }, job: null };
const canvas = $('#arena'); document.body.classList.toggle('touch', coarse);
$('#vow').innerHTML = VOWS.map(v => `<option value="${v.id}">${v.name}</option>`).join('');
const vowDescription = () => { $('#vow-description').textContent = VOWS.find(v => v.id === $('#vow').value).description; };
$('#vow').addEventListener('change', vowDescription); vowDescription();
try {
  renderer = createThirdPerson({ canvas, city: arenaCity(), reduced, coarse, decorate: decorateArena, welcomeText: 'LETO / GOLDEN PATH', onLost() { three = false; const lost = renderer; renderer = null; lost?.dispose(); $('#view-button').disabled = true; setView(); } });
  three = true;
} catch { $('#view-button').disabled = true; }
function setView() { canvas.hidden = !three; $('#overhead').hidden = three; $('#view-button').textContent = three ? 'OVERHEAD VIEW' : renderer ? '3D VIEW' : 'OVERHEAD · NO WEBGL'; draw(); }
function draw() {
  if (three) renderer.render({ ...base, player: state.player, time: state.time, ase: state.aura, flare: state.ultimate, dance: 0, ghosts: state.ghosts, waves: state.waves, projectiles: state.projectiles, battle: state });
  else drawOverhead($('#overhead'), state);
}
function resize() { renderer?.resize(innerWidth, innerHeight); draw(); } addEventListener('resize', resize); resize(); setView();
function direction() {
  let x = Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'));
  let y = Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'));
  if (!x && !y) { x = stick.dx; y = stick.dy; }
  return three ? renderer.move(x, y) : { x, y };
}
function hud() {
  $('#round').textContent = `WAVE ${Math.max(1, state.wave)} / 3 · ${state.defeated} / 9 BROKEN`;
  $('#shield').textContent = `SHIELD ${state.shield}/4`; $('#beacon').textContent = `BEACON ${state.beacon}/6`;
  $('#aura').textContent = `PRACTICE ${Math.floor(state.aura)}`; $('#aura').setAttribute('aria-valuenow', Math.round(state.aura));
  $('#path').textContent = `PATH ${state.path}/100`;
  const remaining = Math.max(0, Math.ceil(180 - state.time)); $('#timer').textContent = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
  if ($('#message').textContent !== state.message) $('#message').textContent = state.message;
  const art = artOf(state); $('#art-button').textContent = `${state.selected + 1} · ${art.name.toUpperCase()} ↻`; $('#cast-button').textContent = `CAST · ${art.cost}`;
  $('#cast-button').setAttribute('aria-disabled', String(state.aura < art.cost || state.castCd > 0));
  $('#step-button').textContent = state.vow.step ? `STEP · ${state.vow.stepCost}` : 'VOW: NO STEP';
  $('#step-button').setAttribute('aria-disabled', String(!state.vow.step || state.aura < state.vow.stepCost || state.dashCd > 0));
  $('#parry-button').textContent = `PARRY · ${state.vow.guardCost}`; $('#parry-button').setAttribute('aria-disabled', String(state.aura < state.vow.guardCost || state.guardCd > 0));
  $('#charge-button').classList.toggle('held', state.charging);
  $('#path-button').setAttribute('aria-disabled', String(state.path < 100)); $('#path-button').classList.toggle('ready', state.path >= 100);
  const target = targetOf(state); $('#target-name').textContent = target ? `LOCK ${target.id} · ${target.hp}/${target.maxHp} · ${['FAST SPARK', 'HEAVY PULSE', 'SLOW FAN'][target.type]} · T changes target` : 'THE NEXT WAVE IS FORMING';
}
function schedule() { if (!framePending && state.phase === 'playing' && !document.hidden) { framePending = true; last = performance.now(); requestAnimationFrame(loop); } }
function loop(now) {
  framePending = false; if (state.phase !== 'playing' || document.hidden) return;
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  updateBattle(state, dt, { ...direction(), charge: keys.has('r') }); draw();
  if (state.time - uiAt > .1) { hud(); uiAt = state.time; }
  if (state.phase === 'won' || state.phase === 'lost') finish();
  else { framePending = true; requestAnimationFrame(loop); }
}
function clearInput() { keys.clear(); stick.id = null; stick.dx = stick.dy = 0; look = null; $('#stick-ring').style.display = 'none'; }
function togglePause() {
  if (!['playing', 'paused'].includes(state.phase)) return;
  pauseBattle(state); clearInput(); $('#pause').hidden = state.phase !== 'paused';
  if (state.phase === 'playing') { $('#pause-button').focus(); schedule(); } else $('#resume').focus();
}
function finish() {
  hud(); clearInput(); $('#result').hidden = false;
  $('#result-kicker').textContent = state.phase === 'won' ? 'THE GOLDEN PATH HOLDS' : 'THE TRIAL ENDS';
  $('#result-title').textContent = state.phase === 'won' ? 'You held the centre.' : 'Another rhythm. Another try.';
  $('#result-message').textContent = state.message;
  $('#result-stats').textContent = `${state.defeated}/9 constructs · ${state.counters} counters · ${state.casts} casts · ${Math.round(state.time)} seconds. Vow: ${state.vow.name}.`;
  $('#retry').focus();
}
function reset() { clearInput(); state = newBattle($('#vow').value); uiAt = -1; document.body.classList.remove('playing'); $('#pause').hidden = $('#result').hidden = true; $('#intro').hidden = false; renderer?.recenter(-Math.PI / 2); hud(); draw(); $('#begin').focus(); }
function act(fn) { fn(state); hud(); draw(); }
$('#begin').addEventListener('click', () => { state = newBattle($('#vow').value); startBattle(state); $('#intro').hidden = true; document.body.classList.add('playing'); uiAt = -1; clearInput(); hud(); schedule(); $('#pause-button').focus(); });
$('#pause-button').addEventListener('click', togglePause); $('#resume').addEventListener('click', togglePause);
$('#restart').addEventListener('click', reset); $('#retry').addEventListener('click', reset);
$('#cast-button').addEventListener('click', () => act(cast)); $('#step-button').addEventListener('click', () => act(s => step(s, direction()))); $('#parry-button').addEventListener('click', () => act(parry)); $('#path-button').addEventListener('click', () => act(goldenPath));
$('#art-button').addEventListener('click', () => { state.selected = (state.selected + 1) % 3; hud(); }); $('#target-button').addEventListener('click', () => { state.target++; hud(); });
$('#view-button').addEventListener('click', () => { if (renderer) three = !three; setView(); }); $('#recenter-button').addEventListener('click', () => { renderer?.recenter(state.player.a); draw(); });
const charge = $('#charge-button');
charge.addEventListener('pointerdown', e => { if (state.phase !== 'playing') return; keys.add('r'); charge.setPointerCapture(e.pointerId); e.preventDefault(); });
for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) charge.addEventListener(name, () => keys.delete('r'));
charge.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { keys.add('r'); e.preventDefault(); } });
charge.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') keys.delete('r'); });
addEventListener('keydown', e => {
  if (e.key === 'Escape' && ['playing', 'paused'].includes(state.phase)) { e.preventDefault(); togglePause(); return; }
  if (state.phase !== 'playing') return; const k = e.key.toLowerCase(); keys.add(k);
  if (k.startsWith('arrow')) e.preventDefault(); if (e.repeat) return;
  if (k === 'f') act(cast); if (k === 'q') act(s => step(s, direction())); if (k === 'e') act(parry); if (k === 'g') act(goldenPath);
  if (k === 't') { state.target++; hud(); } if (['1', '2', '3'].includes(k)) { state.selected = Number(k) - 1; hud(); }
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
addEventListener('blur', () => { clearInput(); if (state.phase === 'playing') togglePause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && state.phase === 'playing') togglePause(); });
const movePad = $('#move-pad'), lookPad = $('#look-pad');
movePad.addEventListener('pointerdown', e => { if (state.phase !== 'playing' || stick.id !== null) return; stick.id = e.pointerId; stick.x = e.clientX; stick.y = e.clientY; movePad.setPointerCapture(e.pointerId); Object.assign($('#stick-ring').style, { display: 'block', left: `${e.clientX - 45}px`, top: `${e.clientY - 45}px` }); });
movePad.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; const dx = e.clientX - stick.x, dy = e.clientY - stick.y, m = Math.max(45, Math.hypot(dx, dy)); stick.dx = dx / m; stick.dy = dy / m; });
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) movePad.addEventListener(event, e => { if (e.pointerId === stick.id) { stick.id = null; stick.dx = stick.dy = 0; $('#stick-ring').style.display = 'none'; } });
lookPad.addEventListener('pointerdown', e => { if (state.phase !== 'playing' || !three) return; look = { id: e.pointerId, x: e.clientX, y: e.clientY }; lookPad.setPointerCapture(e.pointerId); });
lookPad.addEventListener('pointermove', e => { if (!three || look?.id !== e.pointerId) return; renderer.orbit(e.clientX - look.x, e.clientY - look.y); look.x = e.clientX; look.y = e.clientY; });
for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) lookPad.addEventListener(event, e => { if (look?.id === e.pointerId) look = null; });
addEventListener('pagehide', e => { clearInput(); if (!e.persisted) renderer?.dispose(); });
hud(); $('#begin').disabled = false; $('#begin').textContent = 'Stand with Leto';
window.__leto = { get state() { return state; }, get three() { return three; }, reset, render: () => { hud(); draw(); }, update: (dt, input) => { updateBattle(state, dt, input); if (['won', 'lost'].includes(state.phase)) finish(); }, renderer: () => renderer?.inspect() };
