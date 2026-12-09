import { encounterFor, encounterState } from '../core/encounters.js';
import { esc } from './constellation.js';

const remembered = new Map();
const objects = {
  cup: `<ellipse cx="180" cy="246" rx="112" ry="22"/><path d="M98 126h155l-10 92q-6 27-65 27t-66-27z"/><path d="M252 143h17q39 0 31 34t-53 32"/><path class="object-chip" d="m151 126 10 13 9-13"/><path class="object-steam" d="M145 103q-25-25 0-47t0-35M184 105q25-24 0-48M218 104q-20-17 0-37"/><path class="object-detail" d="M122 168q58 24 118 0M107 259q66 14 149-2"/>`,
  mirror: `<path d="M116 246 97 264M248 246l19 18"/><path d="M103 119q0-92 79-92t79 92v127H103z"/><path d="M116 119q0-78 66-78t66 78v113H116z"/><path class="object-steam" d="m134 153 91-83M138 176l91-82"/><path class="object-detail" d="m193 42-15 56 18 31-14 36 21 25-12 43"/><ellipse cx="182" cy="270" rx="115" ry="13"/>`,
  door: `<path d="M104 274V29h158v245M91 275h184"/><path d="m116 40 102 24v214l-102-16z"/><path d="m130 61 73 16v83l-73-11zM130 172l73 10v71l-73-15z"/><circle cx="199" cy="170" r="4"/><path class="object-steam" d="M234 55v189M246 82v130"/><path class="object-detail" d="m220 274 80 16M105 274l-43 14"/>`,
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
  return `<section class="encounter" data-encounter="${esc(id)}" aria-label="After-hours encounter" lang="en" translate="no"><header class="encounter-heading"><p class="eyebrow">${esc(e.kicker)}</p><h2>${esc(e.title)}</h2><p class="encounter-intro">${esc(e.intro)}</p><p class="encounter-edition">An original playable vignette · English</p></header><div class="encounter-cast" aria-label="The fictional cast">${e.voices.filter(v => v.id !== 'room').map(v => `<span class="cast-${esc(v.id)}"><strong>${esc(v.name)}</strong><small>${esc(v.role)}</small></span>`).join('')}</div><div class="encounter-stage"><aside class="encounter-props"><p class="eyebrow">THREE THINGS LEFT ON THE DESK</p><div class="encounter-objects" role="group" aria-label="Choose an object">${e.scenes.map((s, i) => `<button type="button" data-scene="${esc(s.id)}" aria-pressed="false">${objectSVG(s.object, true)}<span><small>0${i + 1}</small>${esc(s.object[0].toUpperCase() + s.object.slice(1))}</span></button>`).join('')}</div><div class="encounter-still-life" aria-hidden="true"></div><p class="encounter-marginalia">No correct entrance.<br>Try the other handle.</p></aside><div class="encounter-reading"></div></div><section class="encounter-pocket" aria-label="Pocketed thoughts"></section><footer class="encounter-footer"><button type="button" data-begin-again>Begin again</button><button type="button" data-open-influences>Visit the reading room ↗</button><a href="#/systems">Step back into the palace ↗</a></footer></section>`;
}

export function mountEncounter(visible, id) {
  const e = encounterFor(visible, id), root = document.querySelector('[data-encounter]');
  if (!e || !root) return null;
  const key = `palace-encounter-v1-${id}`, lifetime = new AbortController();
  let stored = remembered.get(id);
  if (!stored) { try { stored = JSON.parse(sessionStorage.getItem(key) || '{}'); } catch { /* Optional storage. */ } }
  let state = encounterState(e, stored);
  const save = () => { remembered.set(id, state); try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* Session memory remains. */ } };
  function render({ focus = false, outcome = false } = {}) {
    const scene = e.scenes.find(s => s.id === state.scene);
    const chosen = scene.choices.find(c => c.id === state.choices[scene.id]);
    root.querySelectorAll('[data-scene]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.scene === scene.id)));
    root.querySelector('.encounter-still-life').innerHTML = objectSVG(scene.object);
    root.querySelector('.encounter-reading').innerHTML = `<div class="encounter-location"><span>THE NIGHT DESK</span><span>OBJECT 0${e.scenes.indexOf(scene) + 1}</span></div><h3 tabindex="-1" class="encounter-scene-title">${esc(scene.title)}</h3><p class="encounter-setting">${esc(scene.setting)}</p><div class="encounter-dialogue">${voiceLines(scene.lines, e)}</div><div class="encounter-choices" role="group" aria-label="What do you do?">${scene.choices.map((c, i) => `<button type="button" data-choice="${esc(c.id)}" aria-pressed="${chosen?.id === c.id}"><span>${i + 1}</span>${esc(c.label)}<span aria-hidden="true">↗</span></button>`).join('')}</div>${chosen ? `<section class="encounter-outcome" aria-label="What happens"><h4 tabindex="-1">${esc(chosen.label)}</h4>${voiceLines(chosen.lines, e)}<div class="encounter-thought"><p>${esc(chosen.thought)}</p><button type="button" data-pocket="${esc(scene.id)}/${esc(chosen.id)}" aria-pressed="${state.pocket.includes(`${scene.id}/${chosen.id}`)}">${state.pocket.includes(`${scene.id}/${chosen.id}`) ? 'In your pocket ✓' : 'Pocket this thought'}</button></div></section>` : '<p class="encounter-invitation">The room waits. It has nowhere more important to be.</p>'}`;
    const thoughts = e.scenes.flatMap(s => s.choices.filter(c => state.pocket.includes(`${s.id}/${c.id}`)).map(c => ({ ...c, token: `${s.id}/${c.id}` })));
    root.querySelector('.encounter-pocket').innerHTML = `<div class="pocket-heading"><h3>In your pocket</h3><span>Loose thoughts. Keep what helps.</span></div>${thoughts.length ? `<ul>${thoughts.map(t => `<li><p>${esc(t.thought)}</p><button type="button" data-pocket="${esc(t.token)}" aria-label="Let go of: ${esc(t.thought)}">Let it go ×</button></li>`).join('')}</ul>` : '<p class="pocket-empty">A little lint. Room for a thought.</p>'}`;
    if (focus) root.querySelector(outcome ? '.encounter-outcome h4' : '.encounter-scene-title')?.focus({ preventScroll: true });
  }
  root.addEventListener('click', event => {
    const button = event.target.closest('button'); if (!button) return;
    if (button.hasAttribute('data-scene')) {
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
    } else if (button.hasAttribute('data-open-influences')) {
      const notes = document.querySelector('.encounter-notes');
      if (notes) { notes.open = true; notes.querySelector('summary').focus(); notes.scrollIntoView({ block: 'start', behavior: 'instant' }); }
    }
  }, { signal: lifetime.signal });
  render();
  return { destroy() { lifetime.abort(); } };
}
