import { realmSymbol, realmCount } from './nav-glyphs.js?v=midnight-20261221';
import { realms, realmWorks } from './realms.js';
import { systemsSelection } from './atlas-model.js';
import { localSystem } from './workspace-model.js';
import { constellationSVG, mountConstellation, esc, recordName, recordLink } from './constellation.js';
import { drawRealm } from './sky.js';
import { projectDoor } from './project-doors.js';
import { sigilIcon } from './project-sigils.js';
import { captureSystems, glideSystems } from './systems-motion.js';
import { deepChamber } from './chamber-model.js';
import { chamberLink } from './chamber.js';

export function realmDedication(realm) {
  if (realm.id !== 'ariela') return '';
  return '<p class="ariela-dedication" lang="en" translate="no">I love Ariela. <span>— Ben Amuwo</span></p>';
}

let remembered = 'research';
export function systemsPage(visible, id, { containment = true, chambers = [] } = {}) {
  const requested = id || remembered;
  const { realm, works, selected, system } = systemsSelection(visible, requested, containment);
  if (selected) remembered = selected.id; else if (realms.some(r => r.id === requested)) remembered = requested;
  const index = works.findIndex(w => w.id === selected?.id);
  const deep = selected ? deepChamber(chambers, selected.id) : null;
  const neighbor = delta => works.length > 1 ? works[(index + delta + works.length) % works.length] : null;
  const preview = (n, direction) => n ? `<a class="system-neighbor ${direction}" data-system-map="${esc(n.id)}" href="#/systems/${encodeURIComponent(n.id)}" aria-label="Explore ${esc(recordName(n))}">${constellationSVG(localSystem(visible, n.id, { containment }), { miniature: true })}<span>${esc(recordName(n))}</span><small>${direction === 'previous' ? '← Previous system' : 'Next system →'}</small></a>` : '';
  return `<section class="systems-page" data-system="${esc(selected?.id || '')}" data-realm="${realm.id}" style="--realm:${realm.color}" aria-labelledby="systems-title">
    <header class="atlas-heading"><div class="systems-copy"><p class="eyebrow">道 · THE CONSTELLATIONS WITHIN</p><h1 id="systems-title">Each work, <em>a world.</em></h1><p>Choose a realm. Enter a system. Follow the light of its records.</p></div></header>
    <nav class="realm-ribbon" aria-label="Choose a realm">${realms.map(r => `<a href="#/systems/${r.id}" style="--realm:${r.color}" ${r.id === realm.id ? 'aria-current="page"' : ''}><span class="ribbon-symbol" aria-hidden="true">${realmSymbol(r)}</span><span>${r.title}</span>${realmCount(r, realmWorks(r, visible).length, 2)}</a>`).join('')}</nav>
    <div class="system-horizon"><span>${realm.numeral} · ${realm.title}</span><span>${realm.subtitle}</span><a href="#/strata${selected ? '/' + encodeURIComponent(selected.id) : ''}">Four planes ↗</a></div>
    ${selected ? `<a class="system-current" href="${recordLink(selected.id)}">
      <span aria-hidden="true">${sigilIcon(selected.id)}</span>
      <strong>${esc(recordName(selected))}</strong><small>Read ↗</small>
    </a>` : ''}
    <div class="system-theater"><div class="system-nebula" aria-hidden="true"></div><canvas class="system-galaxy" data-galaxy="${realm.id}" aria-hidden="true"></canvas>${selected ? `${preview(neighbor(-1), 'previous')}<div class="system-focus-map" data-system-map="${esc(selected.id)}">${constellationSVG(system, { selected: selected.id })}</div>${works.length > 2 ? preview(neighbor(1), 'next') : ''}` : `<div class="system-vacancy"><span aria-hidden="true">${realmSymbol(realm)}</span><h2>${realm.id === 'ariela' ? 'Ariela is open.' : 'This constellation is quiet.'}</h2>${realmDedication(realm)}<p>${realm.id === 'ariela' ? 'Art, in all its forms. A room waiting for its first work.' : 'Turn on the Record layer to see its systems.'}</p>${realm.id === 'ariela' ? '<a href="#/realm/ariela">Enter the open room ↗</a>' : ''}</div>`}</div>
    ${selected ? `<details class="system-mobile-index" data-place="system-record-list"><summary>Explore the constellation’s records <span>${system.nodes.length - 1}</span></summary><ol class="system-mobile-records" aria-label="Constellation records">${system.nodes.map((n, i) => n.id !== selected.id ? `<li><a href="${recordLink(n.id)}"><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(recordName(n))}</span></a></li>` : '').join('')}</ol></details><nav class="system-selector" aria-label="Choose a project system">${works.map((n, i) => `<a href="#/systems/${encodeURIComponent(n.id)}" ${n.id === selected.id ? 'aria-current="page"' : ''}><small>${String(i + 1).padStart(2, '0')}</small><span>${esc(recordName(n))}</span><i aria-hidden="true"></i></a>`).join('')}</nav><div class="system-description"><p class="eyebrow">${deep ? `A DEEP CHAMBER · ${deep.rooms.length} ROOMS · ` : ''}${system.memberIds.size - 1} CONTAINED RECORDS · ${system.edges.filter(e => e.family !== 'CONTAINS').length} CONNECTIONS</p><h2 class="with-sigil">${sigilIcon(selected.id)}${esc(recordName(selected))}</h2><p>${esc(selected.summary || 'A world within the palace.')}</p>${projectDoor(visible, selected.id)}${deep ? `<a class="atlas-action chamber-action" href="${chamberLink(selected.id)}">Enter the chamber <span aria-hidden="true">⟶</span></a><p class="chamber-rooms-inline">${deep.rooms.map(r => `<a href="${chamberLink(selected.id, r.id)}">${esc(r.label)}</a>`).join('<i aria-hidden="true"> · </i>')}</p><a class="atlas-secondary" href="${recordLink(selected.id)}">Read the work’s record →</a>` : `<a class="atlas-action" href="${recordLink(selected.id)}">Enter the record <span aria-hidden="true">↗</span></a>`}<a class="atlas-secondary system-trace" href="#/reading/${encodeURIComponent(selected.id)}">Trace connections from this work ↗</a><a class="atlas-secondary" href="#/reading">Browse the reading archive →</a></div><details class="system-word-map"><summary>Read this constellation in words</summary><ul>${system.nodes.map(n => `<li><a href="${recordLink(n.id)}">${esc(recordName(n))}</a><small>${esc(n.kind)}${system.memberIds.has(n.id) ? ' · within this system' : ' · connected record'}</small></li>`).join('')}</ul></details>` : ''}
    <p class="atlas-footnote">A dotted branch means containment. Other threads retain their recorded type.<br>Constellations are arrangements for exploration; their shapes carry no claim of proof.</p>
  </section>`;
}
export function mountSystems({ previous = null } = {}) {
  const host = document.querySelector('.systems-page'); if (!host) return;
  const ribbon = host.querySelector('.realm-ribbon'), active = ribbon.querySelector('[aria-current]');
  function reveal(el) {
    const frame = ribbon.getBoundingClientRect(), box = el.getBoundingClientRect();
    ribbon.scrollLeft += box.left - frame.left - (frame.width - box.width) / 2;
  }
  reveal(active);
  ribbon.addEventListener('keydown', e => {
    if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key) || !e.target.matches('a')) return;
    e.preventDefault();
    const links = [...ribbon.querySelectorAll('a')];
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1 :
      (links.indexOf(e.target) + (e.key === 'ArrowLeft' ? -1 : 1) + links.length) % links.length;
    links[next].focus({preventScroll:true}); reveal(links[next]);
  });
  const canvas = host.querySelector('.system-galaxy');
  const paint = () => drawRealm(canvas, canvas.dataset.galaxy);
  paint();
  let width = canvas.clientWidth, height = canvas.clientHeight;
  const observer = new ResizeObserver(() => {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return;
    width = canvas.clientWidth; height = canvas.clientHeight; paint();
  });
  observer.observe(canvas);
  const glide = glideSystems(host, previous);
  const connections = mountConstellation(host.querySelector('.system-focus-map') || host);
  return { capture() { return captureSystems(host); }, destroy() { glide.destroy(); observer.disconnect(); connections.destroy(); } };
}
