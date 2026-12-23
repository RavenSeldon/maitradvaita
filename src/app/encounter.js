import { pilgrimageMarkup } from './pilgrimage.js';
import { wakandaDojoHero, mountWakandaDojo } from './wakanda-dojo.js';
import { encounterFor, encounterState, encounterConsequences, encounterArrival } from '../core/encounters.js';
import { sanctumSky } from './encounter-art.js';
import { esc } from './constellation.js';

const remembered = new Map();
const objects = {
  cup: `<ellipse cx="180" cy="262" rx="120" ry="25"/><ellipse cx="180" cy="107" rx="70" ry="19"/><path d="m110 107 17 123q53 30 106 0l17-123M180 82V44M167 57h26"/><ellipse class="object-detail" cx="180" cy="107" rx="52" ry="10"/><path class="object-detail" d="M135 135v79M145 137v80M215 137v80M225 135v79M97 271h166"/><path class="object-steam" d="M180 134v64m-6-44h12m-12 16h12m-12 16h12"/>`,
  mirror: `<path d="m101 258 12-218 129-12 18 230Z"/><path d="m125 57 103-9 12 187H115Z"/><path class="object-detail" d="M180 60v160M127 137h103M139 78l77 132M216 73l-77 141"/><circle class="object-steam" cx="179" cy="136" r="44"/><path d="m101 258 79 19 80-19M180 277v-36"/><path class="object-detail" d="M78 287h204"/>`,
  door: `<path d="m90 277 17-232 148-15 15 247-39-7-8-187-73 8-12 179Z"/><path d="m107 45 148-15M150 91l-12 179M180 87v184"/><path class="object-steam" d="M162 105v139M208 100v144M156 169h58"/><path class="object-detail" d="m138 270-45 34m138-34 45 34M154 286h62M146 297h78"/>`,
};
function objectSVG(object, miniature = false) {
  return `<svg viewBox="0 0 360 310" class="encounter-object ${miniature ? 'miniature' : ''}" aria-hidden="true" focusable="false"><g>${objects[object]}</g></svg>`;
}
const voiceLines = (lines, encounter) => lines.map(line => {
  const voice = encounter.voices.find(v => v.id === line.voice);
  return `<p class="voice-line voice-${esc(line.voice)}"><strong>${esc(voice.name)}</strong><span>${esc(line.text)}</span></p>`;
}).join('');

export function encounterPage(visible, id) {
  const e = encounterFor(visible, id); if (!e) return '';
  return `<section class="encounter" data-encounter="${esc(id)}" aria-label="${esc(e.title)}" lang="en" translate="no">${id === 'motif-nirvana' ? wakandaDojoHero() : `<header class="encounter-heading sanctum-hero">${sanctumSky()}<div class="sanctum-telemetry" aria-hidden="true"><span>MAITRĀDVAITA / X</span><span>THE MORNINGSTAR ARCHIVE</span></div><div class="sanctum-titles"><p class="eyebrow">${esc(e.kicker)}</p><h1>${esc(e.title)}</h1><p class="sanctum-subtitle">THE MORNINGSTAR SANCTUM</p><p class="sanctum-invocation">A desert beneath the stars.<br>A mind that leaves a world behind.</p><button type="button" data-enter-sanctum>Enter the sanctum <span aria-hidden="true">↓</span></button></div><div class="sanctum-inscription"><span>LUCIFER · LIGHT-BEARER</span><span lang="zh-Hant">如實 · 道 · 愛 · 不二</span></div></header>`}${id === 'motif-nirvana' ? pilgrimageMarkup(visible) : ''}<div class="sanctum-prologue"><span class="sanctum-section-number" aria-hidden="true">I /</span><div><p class="eyebrow">BEYOND THE TENTH DOOR</p><p class="encounter-intro">${esc(e.intro)}</p><p class="encounter-edition">Original fiction · English</p></div></div><div class="encounter-arrival"></div><div class="encounter-cast" aria-label="The fictional cast">${e.voices.filter(v => v.id !== 'room').map(v => `<span class="cast-${esc(v.id)}"><strong>${esc(v.name)}</strong><small>${esc(v.role)}</small></span>`).join('')}</div><div class="encounter-stage"><aside class="encounter-props"><p class="eyebrow">THREE INSTRUMENTS OF PASSAGE</p><div class="encounter-objects" role="group" aria-label="Choose an object">${e.scenes.map((s, i) => `<button type="button" data-scene="${esc(s.id)}" aria-pressed="false">${objectSVG(s.object, true)}<span><small>0${i + 1}</small>${esc(s.object[0].toUpperCase() + s.object.slice(1))}</span></button>`).join('')}</div><div class="encounter-still-life" aria-hidden="true"></div><p class="encounter-marginalia">Water. Witness. Will.<br>Each leaves a trace.</p></aside><div class="encounter-reading"></div></div><section class="encounter-departure" aria-label="What the room keeps"></section><section class="encounter-pocket" aria-label="Pocketed thoughts"></section><footer class="encounter-footer"><button type="button" data-begin-again>Begin again</button><button type="button" data-open-influences>Visit the reading room ↗</button><a href="#/systems">Step back into the palace ↗</a></footer></section>`;
}

export function mountEncounter(visible, id) {
  const e = encounterFor(visible, id), root = document.querySelector('[data-encounter]');
  if (!e || !root) return null;
  const key = `palace-encounter-v1-${id}`, lifetime = new AbortController();
  const wakanda = mountWakandaDojo(root.querySelector('[data-wakanda-dojo]'));
  let stored = remembered.get(id);
  if (!stored) { try { stored = JSON.parse(sessionStorage.getItem(key) || '{}'); } catch { /* Optional storage. */ } }
  let state = encounterState(e, stored);
  let levels = [];
  try { levels = JSON.parse(localStorage.getItem('palace-council-levels-v1') || '[]'); } catch { /* Arrival works without storage. */ }
  const light = encounterArrival(visible, levels);
  root.querySelector('.encounter-arrival').innerHTML = light ? `<p><span aria-hidden="true">✧</span> The light you carried from the Council enters before you. Across the obsidian, sealed channels ignite. The chamber has recorded your arrival.</p>` : '';

  const save = () => { remembered.set(id, state); try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* Session memory remains. */ } };
  function render({ focus = false, outcome = false } = {}) {
    const scene = e.scenes.find(s => s.id === state.scene);
    const consequences = encounterConsequences(e, state);
    const chosen = scene.choices.find(c => c.id === state.choices[scene.id]);
    const next = e.scenes.find(s => !state.choices[s.id]);
    const onward = chosen ? (next ? `<button type="button" class="encounter-onward" data-scene="${esc(next.id)}">Turn to the ${esc(next.object)} →</button>` : e.departure ? '<button type="button" class="encounter-onward" data-open-departure>See what you leave behind ↓</button>' : '') : '';
    root.querySelectorAll('[data-scene]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.scene === scene.id));
      b.classList.toggle('has-trace', !!state.choices[b.dataset.scene]);
    });
    root.querySelector('.encounter-still-life').innerHTML = objectSVG(scene.object);
    root.querySelector('.encounter-reading').innerHTML = `<div class="encounter-location"><span>THE OBSIDIAN CHAMBER</span><span>OBJECT 0${e.scenes.indexOf(scene) + 1}</span></div><h3 tabindex="-1" class="encounter-scene-title">${esc(scene.title)}</h3><p class="encounter-setting">${esc(scene.setting)}</p><div class="encounter-dialogue">${voiceLines(scene.lines, e)}</div>${consequences.echoes.length ? `<aside class="encounter-echoes" aria-label="From your earlier choices"><p class="eyebrow">THE ROOM REMEMBERS</p>${voiceLines(consequences.echoes, e)}</aside>` : ''}<div class="encounter-choices" role="group" aria-label="What do you do?">${scene.choices.map((c, i) => `<button type="button" data-choice="${esc(c.id)}" aria-pressed="${chosen?.id === c.id}"><span>${i + 1}</span>${esc(c.label)}<span aria-hidden="true">↗</span></button>`).join('')}</div>${chosen ? `<section class="encounter-outcome" aria-label="What happens"><h4 tabindex="-1">${esc(chosen.label)}</h4>${voiceLines(chosen.lines, e)}<div class="encounter-thought"><p>${esc(chosen.thought)}</p><button type="button" data-pocket="${esc(scene.id)}/${esc(chosen.id)}" aria-pressed="${state.pocket.includes(`${scene.id}/${chosen.id}`)}">${state.pocket.includes(`${scene.id}/${chosen.id}`) ? 'Carried fragments ✓' : 'Pocket this thought'}</button></div>${onward}</section>` : '<p class="encounter-invitation">The chamber remains still. Choose what changes.</p>'}`;
    const departure = root.querySelector('.encounter-departure');
    departure.hidden = !e.departure || !consequences.complete;
    departure.innerHTML = !departure.hidden ? `<p class="eyebrow">AFTER YOU · THREE TRACES</p><h3 tabindex="-1">${esc(e.departure.title)}</h3><ol>${consequences.traces.map(t => `<li><span>${esc(t.object)}</span><p>${esc(t.text)}</p></li>`).join('')}</ol><p class="departure-closing">${esc(e.departure.closing)}</p><p class="departure-replay">Revisit an object to change what you leave behind.</p><nav aria-label="Continue from the sanctum"><a href="#/realm/ariela">Carry on into Ariela ↗</a>${visible.nodes.some(n => n.id === 'motif-council-threshold') ? '<a href="#/node/motif-council-threshold">Return to the Council ↗</a>' : ''}</nav>` : '';
    const thoughts = e.scenes.flatMap(s => s.choices.filter(c => state.pocket.includes(`${s.id}/${c.id}`)).map(c => ({ ...c, token: `${s.id}/${c.id}` })));
    root.querySelector('.encounter-pocket').innerHTML = `<div class="pocket-heading"><h3>Carried fragments</h3><span>What you choose to carry.</span></div>${thoughts.length ? `<ul>${thoughts.map(t => `<li><p>${esc(t.thought)}</p><button type="button" data-pocket="${esc(t.token)}" aria-label="Let go of: ${esc(t.thought)}">Let it go ×</button></li>`).join('')}</ul>` : '<p class="pocket-empty">Nothing carried. Nothing owed to the archive.</p>'}`;
    if (focus) root.querySelector(outcome ? '.encounter-outcome h4' : '.encounter-scene-title')?.focus({ preventScroll: true });
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.hasAttribute('data-enter-sanctum')) {
      root.querySelector('.encounter-scene-title').focus({ preventScroll: true });
      root.querySelector('.encounter-stage').scrollIntoView({ block: 'start', behavior: 'instant' });
    } else if (button.hasAttribute('data-scene')) {
      if (!e.scenes.some(s => s.id === button.dataset.scene)) return;
      state.scene = button.dataset.scene; save(); render({ focus: true });
    } else if (button.hasAttribute('data-choice')) {
      const scene = e.scenes.find(s => s.id === state.scene);
      if (!scene.choices.some(c => c.id === button.dataset.choice)) return;
      state.choices[scene.id] = button.dataset.choice; save(); render({ focus: true, outcome: true });
      root.querySelector('.encounter-outcome')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    } else if (button.hasAttribute('data-pocket')) {
      const token = button.dataset.pocket;
      const allowed = e.scenes.some(s => s.choices.some(c => `${s.id}/${c.id}` === token)); if (!allowed) return;
      state.pocket = state.pocket.includes(token) ? state.pocket.filter(t => t !== token) : [...state.pocket, token];
      const inShelf = !!button.closest('.encounter-pocket');
      save(); render();
      const target = inShelf ? root.querySelector('.encounter-pocket h3') : root.querySelector('.encounter-thought button');
      if (target) { target.tabIndex = target.tagName === 'BUTTON' ? 0 : -1; target.focus({ preventScroll: true }); }
      document.querySelector('#announcement').textContent = state.pocket.includes(token) ? 'Thought pocketed for this session.' : 'Thought released.';
    } else if (button.hasAttribute('data-begin-again')) {
      state = encounterState(e, { pocket: state.pocket }); save(); render({ focus: true });
      root.querySelector('.encounter-stage').scrollIntoView({ block: 'start', behavior: 'instant' });
    } else if (button.hasAttribute('data-open-departure')) {
      const departure = root.querySelector('.encounter-departure');
      if (!departure.hidden) {
        departure.querySelector('h3').focus({ preventScroll: true });
        departure.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    } else if (button.hasAttribute('data-open-influences')) {
      const notes = document.querySelector('.encounter-notes');
      if (notes) { notes.open = true; notes.querySelector('summary').focus(); notes.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    }
  }, { signal: lifetime.signal });
  render();
  return { destroy() { wakanda.destroy(); lifetime.abort(); } };
}
