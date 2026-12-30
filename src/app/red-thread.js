import { places } from './pixy-memory.js';
import { callPixy, visitPixy } from './pixy-entry.js';
import { mountFirefly } from './firefly.js?v=pixy';
import { resolveRoomRoute } from '../core/room-routes.js';
import { esc, recordLink, recordName } from './constellation.js';
import { realms, realmFor } from './realms.js';
import { realmSymbol } from './nav-glyphs.js';
import { projectFor } from './workspace-model.js';

const key = 'palace-red-thread-v1';
const names = { systems:'Project systems', strata:'Four planes', reading:'Reading room',
  about:'The philosophy', symbols:'Living principles', expansions:'Expansions', tongues:'Tongues' };

// Resolve even restored stops against today's visible records. Never use stored
// text or an untrusted destination as a link. The trail describes visits only.
export function resolveStop(hash, view, chambers) {
  if (typeof hash !== 'string' || !hash.startsWith('#/')) return null;
  let parts;
  try { parts = resolveRoomRoute(hash).slice(2).split('/').map(decodeURIComponent); }
  catch { return null; }
  const [screen, id, room, mode] = parts;
  const stop = (label, kind, href = hash) => ({ label, kind, href });
  if (parts.length === 1 && Object.hasOwn(names, screen)) return stop(names[screen], 'Palace');
  if (hash === '#/chambers') return stop(names.systems, 'Palace', '#/systems');
  if (hash === '#/reading/fourth-sight') return stop('Fourth sight', 'Reading');
  const realm = realms.find(r => r.id === id);
  if (realm && parts.length === 2 && ['realm','systems'].includes(screen))
    return stop(realm.title, screen === 'realm' ? 'Galaxy' : 'Map');
  const node = view.nodes.find(n => n.id === id);
  if (!node) return null;
  const title = recordName(node);
  if (parts.length === 2) {
    if (screen === 'node') return stop(title, node.kind, recordLink(id));
    if (screen === 'systems' && projectFor(view, id)) return stop(title, 'Map');
    if (screen === 'strata') return stop(title, 'Planes');
    if (screen === 'reading') return stop(title, 'Reading');
  }
  if (screen === 'chamber') {
    const deep = chambers.find(c => c.work === id && c.rooms);
    if (deep && parts.length === 2) return stop(title, 'Chamber');
    const entry = deep?.rooms.find(r => r.id === room);
    if (entry && parts.length === 3 && view.nodes.some(n => n.id === entry.node))
      return stop(entry.label, title);
  }
  if (screen === 'reading' && parts.length === 4 && ['all','documented'].includes(mode)) {
    const to = view.nodes.find(n => n.id === room);
    if (to) return stop(title + ' ↔ ' + recordName(to), 'Reading');
  }
  return null;
}

// Returning to a waypoint unwinds the loop. Keep at most seven steps behind us.
export function unwind(route, href) {
  const at = route.indexOf(href);
  return at < 0 ? [...route, href].slice(-8) : route.slice(0, at + 1);
}

const spark = `<svg viewBox="0 0 36 26" width="32" height="24" aria-hidden="true" fill="none">
  <path d="M0 20C15 20 23 6 14 6S4 24 28 12" stroke="#ff5265" stroke-width="1.6"/>
  <path d="M0 23Q15 22 28 12" stroke="#ff384c" opacity=".6"/>
  <path d="M27 3Q27 12 35 12Q27 12 27 21Q27 12 18 12Q27 12 27 3" fill="#fff1de"/>
</svg>`;

// A continuous strand folds through the header and comes to rest over the first stop.
const strand = `<svg class="strand" viewBox="0 0 470 72" preserveAspectRatio="none" aria-hidden="true">
  <defs>
    <linearGradient id="ember-ink"><stop stop-color="#ff9174"/><stop offset=".4" stop-color="#ff3546"/><stop offset="1" stop-color="#e72550" stop-opacity=".2"/></linearGradient>
    <path id="ember-curve" d="M28 72C28 2 191 78 294 31C359 1 311 -12 284 31C251 83 400 16 481 33"/>
  </defs>
  <g fill="none" stroke="url(#ember-ink)">
    <use href="#ember-curve" stroke-width="9" opacity=".55" style="filter:blur(6px)"/>
    <use href="#ember-curve" stroke-width="2"/>
    <path d="M28 72C28 4 200 88 295 32S235 21 306 44C337 54 405 16 480 37" opacity=".6"/>
    <path d="M28 72C31 4 216 75 292 32C352 -2 307 -7 280 31C248 77 398 11 480 29" opacity=".5"/>
  </g>
  <path d="M290 18Q291 32 306 32Q291 32 290 46Q289 32 274 32Q289 32 290 18" fill="#fff5d6"/>
  <g fill="#ffc0af"><circle cx="118" cy="27" r="1"/><circle cx="199" cy="58" r="1.2"/><circle cx="244" cy="24" r=".8"/><circle cx="328" cy="9" r=".9"/><circle cx="383" cy="45" r="1"/></g>
</svg>`;

function panel(current, trail, galaxy, tools) {
  const step = (s, i) => `<li><a href="${esc(s.href)}"><span><small>${i ? esc(s.kind) : 'Back · ' + esc(s.kind)}</small>${esc(s.label)}</span><b aria-hidden="true">↶</b></a></li>`;
  return `<header><h2 id="trail-title">The red <em>thread</em></h2>
    <button type="button" data-dismiss aria-label="Close the red thread" autofocus>×</button>${strand}</header>
    <nav class="footsteps" aria-label="Retrace your steps">
      <div aria-current="location"><small>You are here${current ? ' · ' + esc(current.kind) : ''}</small>${esc(current?.label || 'Outside the visible layers')}</div>
      ${tools}
      <ol>${trail.slice(0,3).map(step).join('')}</ol>
      ${trail.length > 3 ? `<details><summary>Earlier steps (${trail.length-3})</summary><ol>${trail.slice(3).map((s,i)=>step(s,i+3)).join('')}</ol></details>` : ''}
    </nav>
    <nav class="star-doors" aria-label="Seven galaxies"><h3>Seven galaxies</h3>
      ${realms.map(r => `<a href="#/realm/${r.id}" style="--ink:${r.color}"${galaxy === r.id ? ' aria-current="location"' : ''}><i aria-hidden="true">${realmSymbol(r)}</i>${r.title}</a>`).join('')}
      <a href="#/"><i aria-hidden="true">不二</i>Cosmos</a>
    </nav>
    <footer><span>${trail.length ? 'Steps in this tab' : 'Your trail starts here.'}</span>${trail.length ? '<button type="button" data-clear>Clear trail</button>' : ''}</footer>`;
}

export function mountRedThread() {
  let route = [], view, chambers;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    if (Array.isArray(saved)) route = saved.slice(-8);
  } catch { /* The trail also works in memory. */ }
  const light = document.createElement('button');
  light.id = 'red-thread';
  light.type = 'button';
  light.title = 'Retrace your steps or jump to a galaxy';
  light.lang = 'en';
  light.translate = false;
  light.setAttribute('aria-haspopup','dialog');
  light.setAttribute('aria-label','Trail · Open the red thread');
  light.innerHTML = spark + 'Trail';
  const fly = mountFirefly(document.getElementById('main'), light);
  const sheet = document.createElement('dialog');
  sheet.id = 'thread-panel';
  sheet.lang = 'en';
  sheet.translate = false;
  sheet.setAttribute('aria-labelledby','trail-title');
  const resolve = hash => resolveStop(hash, view, chambers);
  const reading={
    current:()=>resolve(location.hash),
    recent:()=>places.stops(resolve),
    position:()=>fly.position(),
    restore() {
      const here=this.current();
      return here && fly.restore(places.recall(here.href,fly.context()));
    }
  };
  function remember() {
    const here = resolve(location.hash);
    route = route.map(resolve).filter(Boolean).map(s=>s.href);
    if (here) route = unwind(route, here.href);
    try { sessionStorage.setItem(key, JSON.stringify(route)); } catch { /* Optional. */ }
    return here;
  }
  function draw() {
    const here = remember();
    const trail = route.filter(h => h !== here?.href).reverse().map(resolve);
    const [, screen, id] = resolveRoomRoute(location.hash).split('/');
    const work = projectFor(view, id);
    const galaxy = work ? realmFor(work.id).id : ['systems','realm'].includes(screen) ? id : '';
    sheet.innerHTML = panel(here, trail, galaxy, fly.controls());
    sheet.scrollTop = 0;
  }
  light.addEventListener('click', () => {
    light.focus({preventScroll:true});
    draw();
    sheet.showModal();
  });
  sheet.addEventListener('click', event => {
    if (event.target.closest('[data-call-pixy]')) {
      sheet.close();
      callPixy('guide');
    } else if (event.target.closest('[data-firefly-switch]')) {
      sheet.close();
      fly.toggle();
      if (!fly.position() && places.enabled() && reading.current()) places.remember(reading.current().href,null);
    } else if (event.target.closest('[data-firefly-return]')) {
      sheet.close();
      fly.find();
    } else if (event.target.closest('[data-clear]')) {
      fly.forget();
      places.clear();
      route = [];
      draw();
      sheet.querySelector('[data-dismiss]').focus({preventScroll:true});
    } else if (event.target.closest('a,[data-dismiss]')) sheet.close();
    else if (event.target === sheet) {
      const box = sheet.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) sheet.close();
    }
  });
  const changed = () => {
    if (!view) return;
    remember();
    fly.visit(document.body.dataset.screen, view.layers);
  };
  document.addEventListener('palace-thread-changed', changed);
  document.addEventListener('palace-plane-changed', changed);
  return (visible, rooms, screen) => {
    if (sheet.open) sheet.close();
    sheet.replaceChildren();
    view = visible;
    chambers = rooms;
    fly.visit(screen, view.layers);
    visitPixy(screen,reading);
    if (screen === 'cosmos') {
      light.remove(); sheet.remove();
      return;
    }
    remember();
    if (!light.isConnected) {
      document.querySelector('.display-controls').prepend(light);
      document.body.append(sheet);
    }
  };
}
