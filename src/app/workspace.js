import { projectDoor } from './project-doors.js';
import { sigilIcon } from './project-sigils.js';
import { NAV_GLYPHS, realmSymbol, realmCount } from './nav-glyphs.js?v=midnight-20261221';
import { constellationSVG, mountConstellation } from './constellation.js';
import { realms, realmWorks } from './realms.js';
import { contextFor, localSystem, projectFor } from './workspace-model.js';
import { mountInteriorGuide, mountInteriorLoadingFallback } from './interior-guide.js?v=red-thread-1';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
const link = id => `#/node/${encodeURIComponent(id)}`;
const human = s => s.toLowerCase().replaceAll('_', ' ');
let notes = [], active = null, latest = null, mapView = null;
try { notes = JSON.parse(sessionStorage.getItem('palace-open-notes') || '[]').filter(id => typeof id === 'string'); } catch { /* Optional. */ }
function save() { try { sessionStorage.setItem('palace-open-notes', JSON.stringify(notes)); } catch { /* Optional. */ } }

export function systemMap(visible, id, containment) {
  const system = localSystem(visible, id, { containment });
  if (!system.root) return '';
  return `<details class="local-system" data-place="local-system" open><summary><span>◎ ${esc(name(system.root))}</span><small>${system.nodes.length} visible records · local system</small></summary><div class="local-constellation">${constellationSVG(system, { selected: id })}</div><div class="map-key"><a class="planes-link" href="#/systems/${encodeURIComponent(system.root.id)}">◎ Explore this constellation ↗</a><a class="planes-link" href="#/strata/${encodeURIComponent(id)}">≣ Explore this system in the planes ↗</a><span>— Documented</span><span>┄ Interpretation</span><span>·· Contains</span><small>Positions are illustrative. Authorship appears in the context pane.</small></div></details>`;
}
function contextLinks(items, direction, byId) {
  return items.map(r => {
    const target = byId.get(direction === 'incoming' ? r.from : r.to);
    return `<a class="context-link" href="${link(target.id)}"><strong>${esc(name(target))}</strong><small>${esc(human(r.family))} · ${esc(human(r.subtype))}</small>${r.caveat ? '<span>Interpretation · caveat in the record</span>' : ''}</a>`;
  }).join('') || '<p class="context-empty">No links in this view.</p>';
}
function renderTabs(visible) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const tabs = document.getElementById('workspace-tabs');
  tabs.innerHTML = `<a class="overview-tab ${active ? '' : 'active'}" href="#/systems">◎ Systems</a>${notes.filter(id => byId.has(id)).map(id => `<span class="workspace-tab ${id === active ? 'active' : ''}"><a href="${link(id)}" ${id === active ? 'aria-current="page"' : ''}>${esc(name(byId.get(id)))}</a><button data-close-note="${esc(id)}" aria-label="Close ${esc(name(byId.get(id)))} tab">×</button></span>`).join('')}`;
  // Scroll just the tab strip. Moving the page would override Journey's saved position.
  const currentTab = tabs.querySelector('.workspace-tab.active');
  if (currentTab) {
    const rect = currentTab.getBoundingClientRect(), bounds = tabs.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right)
      tabs.scrollLeft += rect.left - bounds.left - (bounds.width - rect.width) / 2;
  }
}
export function mountWorkspace() {
  mountInteriorLoadingFallback(document.getElementById('main'), location.hash);
  document.getElementById('workspace-tabs').addEventListener('click', event => {
    const close = event.target.closest('[data-close-note]'); if (!close) return;
    const id = close.dataset.closeNote, index = notes.indexOf(id);
    notes = notes.filter(n => n !== id); save();
    if (active === id) {
      const visibleIds = new Set(latest?.nodes.map(n => n.id) || []);
      const previous = notes.slice(0, index).reverse().find(n => visibleIds.has(n));
      const next = previous || notes.find(n => visibleIds.has(n));
      location.hash = next ? link(next) : '#/systems';
    }
    else if (latest) {
      renderTabs(latest);
      const strip = document.getElementById('workspace-tabs');
      (strip.querySelector('.workspace-tab.active a') || strip.querySelector('a'))?.focus({preventScroll:true});
    }
  });
  document.getElementById('workspace-shell').addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !e.currentTarget.classList.contains('explorer-open')) return;
    const toggle = document.getElementById('explorer-toggle');
    toggle.click(); toggle.focus();
  });
  document.getElementById('explorer-toggle').addEventListener('click', () => {
    const shell = document.getElementById('workspace-shell'); const open = shell.classList.toggle('explorer-open');
    const toggle = document.getElementById('explorer-toggle');
    toggle.setAttribute('aria-expanded', String(open));
    // WebKit doesn't always focus a tapped button. Keep Escape inside this disclosure.
    toggle.focus({preventScroll:true});
  });
}
export function syncWorkspace(visible, screen, id, { containment = true, chambers = [] } = {}) {
  mapView?.destroy(); mapView = null;
  latest = visible; active = screen === 'node' ? id : null;
  const enabled = ['node', 'realm'].includes(screen);
  document.body.classList.toggle('workspace-active', enabled);
  const root = projectFor(visible, id), byId = new Map(visible.nodes.map(n => [n.id, n]));
  if (active && byId.has(active) && !notes.includes(active)) { notes.push(active); if (notes.length > 12) notes.shift(); save(); }
  renderTabs(visible);
  const explorer = document.getElementById('project-explorer');
  const opened = new Set([...explorer.querySelectorAll('details[open]')].map(d => d.dataset.realm));
  explorer.innerHTML = `<div class="pane-heading">EXPLORER <span>≡</span></div><a class="explorer-home" href="#/">${NAV_GLYPHS.cosmos} Galaxy overview</a><a class="explorer-home" href="#/systems">${NAV_GLYPHS.systems} Project systems</a><a class="explorer-home" href="#/strata">${NAV_GLYPHS.planes} Four planes</a>${realms.map(r => {
    const works = realmWorks(r, visible);
    return `<details data-realm="${r.id}" ${opened.has(r.id) || works.some(n => n.id === root?.id) || r.id === id ? 'open' : ''}><summary><span aria-hidden="true" style="color:${r.color}">${realmSymbol(r)}</span> ${r.title}${realmCount(r, works.length)}</summary>${works.map(n => `<div class="explorer-project"><a class="with-sigil" href="${link(n.id)}" ${id === n.id ? 'aria-current="page"' : ''}>${sigilIcon(n.id)}${esc(name(n))}</a>${chambers.some(c => c.work === n.id && c.depth === 'deep') ? `<a class="explorer-child explorer-chamber" href="#/chamber/${encodeURIComponent(n.id)}">Walk the chamber</a>` : ''}${(n.id === root?.id ? visible.nodes.filter(child => child.parent === n.id) : []).map(child => `<a class="explorer-child" href="${link(child.id)}" ${id === child.id ? 'aria-current="page"' : ''}>${esc(name(child))}</a>`).join('')}</div>`).join('') || (r.id === 'ariela' ? '<a class="empty-room-link" href="#/realm/ariela">Open empty art room ↗</a>' : '<p class="context-empty">No visible projects.</p>')}</details>`;
  }).join('')}<a class="explorer-home" href="https://benamuwo.com/" target="_blank" rel="noopener noreferrer"><span translate="no">benamuwo.com</span> ↗</a><a class="explorer-home" href="#/reading">${NAV_GLYPHS.reading} Complete reading index</a><a class="explorer-home" href="#/symbols">如實 · Living principles</a>`;
  const context = document.getElementById('record-context');
  const selected = byId.get(id);
  if (screen === 'node' && selected) {
    const links = contextFor(visible, id);
    context.innerHTML = `<div class="pane-heading">CONTEXT <span>如實</span></div><p class="context-title">${esc(name(selected))}</p><p class="context-kind">${esc(selected.kind)} · ${esc(human(selected.status))}</p>${projectDoor(visible, selected.id, { compact: true })}${selected.kind !== 'contributor' ? `<a class="context-link" href="#/reading/${encodeURIComponent(selected.id)}">Follow connections from here ↗</a>` : ''}<h2>Backlinks <small>${links.incoming.length}</small></h2>${contextLinks(links.incoming, 'incoming', byId)}<h2>Outgoing <small>${links.outgoing.length}</small></h2>${contextLinks(links.outgoing, 'outgoing', byId)}<h2>Contains <small>${links.children.length}</small></h2>${links.children.map(n => `<a class="context-link" href="${link(n.id)}">${esc(name(n))}</a>`).join('') || '<p class="context-empty">No child records.</p>'}<p class="context-note">Links retain their type. Authorship does not establish a semantic connection.</p>`;
    const map = document.createElement('div'); map.className = 'workspace-map'; map.innerHTML = systemMap(visible, id, containment);
    if (selected.encounter) { map.querySelector('details').open = false; document.getElementById('main').append(map); }
    else {
      // Keep the illustrated opening in view. Journey restores explicit disclosure choices.
      const main = document.getElementById('main');
      const heading = main.querySelector('.chamber-heading');
      const disclosure = map.querySelector('details');
      if (disclosure && (id === 'seventh-seat' || selected.kind === 'motif' || window.matchMedia('(max-width: 700px)').matches))
        disclosure.open = false;
      if (heading && selected.kind !== 'motif' && id !== 'seventh-seat') heading.after(map);
      else main.prepend(map);
    }
    mapView = mountConstellation(map);
  } else {
    const arielaDoor = screen === 'realm' && id === 'ariela' ? ''
      : '<p class="context-note">Ariela remains an empty room for art. Nothing has been added to its record.</p><a class="context-link" href="#/realm/ariela">Enter Ariela ↗</a>';
    context.innerHTML = `<div class="pane-heading">ORIENTATION <span>∞</span></div><h2>You are in the palace.</h2><p class="context-note">Choose a project in the explorer or map. Its records open as tabs; backlinks keep the surrounding context close.</p><h2>Three scales</h2><ol class="scale-list"><li>Galaxy · the whole palace</li><li>System · one project</li><li>Record · a source or idea</li></ol>${arielaDoor}`;
  }
  document.getElementById('workspace-shell').classList.remove('explorer-open');
  document.getElementById('explorer-toggle').setAttribute('aria-expanded', 'false');
  mountInteriorGuide(document.getElementById('main'), visible, screen, id);
}
