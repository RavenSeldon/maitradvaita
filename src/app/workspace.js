import { realms, realmWorks } from './realms.js';
import { contextFor, localSystem, projectFor, systemLayout } from './workspace-model.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
const link = id => `#/node/${encodeURIComponent(id)}`;
const human = s => s.toLowerCase().replaceAll('_', ' ');
let notes = [], active = null, latest = null;
try { notes = JSON.parse(sessionStorage.getItem('palace-open-notes') || '[]').filter(id => typeof id === 'string'); } catch { /* Optional. */ }
function save() { try { sessionStorage.setItem('palace-open-notes', JSON.stringify(notes)); } catch { /* Optional. */ } }

function textLines(text, width = 23) {
  const words = text.split(/\s+/); const lines = [''];
  for (const word of words) {
    if ((lines.at(-1) + ' ' + word).trim().length > width && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = `${lines.at(-1)} ${word}`.trim();
  }
  return lines.slice(0, 2).map((line, i) => `${line}${i === 1 && lines.length > 2 ? '…' : ''}`);
}
function starNode(n, point, selected = false, root = false) {
  return `<a class="system-star ${selected ? 'selected' : ''} ${root ? 'root-star' : ''}" href="${link(n.id)}" aria-label="Open ${esc(name(n))}" tabindex="0"><circle class="node-hit" cx="${point.x}" cy="${point.y}" r="24"/><circle class="node-halo" cx="${point.x}" cy="${point.y}" r="${root ? 18 : 10}"/><circle class="node-light" cx="${point.x}" cy="${point.y}" r="${root ? 5 : 3}"/><text x="${point.x}" y="${point.y + 28}" text-anchor="middle">${textLines(name(n)).map((line, i) => `<tspan x="${point.x}" dy="${i ? 15 : 0}">${esc(line)}</tspan>`).join('')}</text><title>${esc(name(n))} · ${esc(n.kind)}</title></a>`;
}
export function systemMap(visible, id, containment) {
  const system = localSystem(visible, id, { containment }), points = systemLayout(system);
  if (!system.root) return '';
  const lines = system.edges.map(r => {
    const a = points.get(r.from), b = points.get(r.to);
    const type = ['STRUCTURAL_ANALOGY', 'CONTRAST', 'ORIGINAL_INTERPRETATION'].includes(r.family) ? 'interpretation' : r.family === 'MOTIF' ? 'myth' : r.family === 'CONTAINS' ? 'containment' : 'documented';
    return `<line class="map-edge ${type}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"><title>${esc(human(r.family))}</title></line>`;
  }).join('');
  return `<details class="local-system" open><summary><span>◎ ${esc(name(system.root))}</span><small>${system.nodes.length} visible nodes · local system</small></summary><svg viewBox="0 0 760 410" role="group" aria-label="Local system for ${esc(name(system.root))}">${lines}${system.nodes.map(n => starNode(n, points.get(n.id), n.id === id, n.id === system.root.id)).join('')}</svg><div class="map-key"><span>— Documented</span><span>┄ Interpretation</span><span>·· Contains</span><small>Positions are illustrative. Authorship appears in the context pane.</small></div></details>`;
}
export function projectSystems(visible) {
  const works = visible.nodes.filter(n => n.kind === 'work');
  const height = Math.max(410, Math.ceil(works.length / 4) * 110 + 80);
  return `<section class="systems-overview"><div class="workspace-page-heading"><p class="eyebrow">THE CONNECTED PALACE</p><h1>Project systems</h1><p>Enter a project. Open a record. Follow its links while keeping your place.</p><a class="planes-link" href="#/strata"><span aria-hidden="true">≣</span> See all four planes in depth <span aria-hidden="true">↗</span></a></div><svg class="project-system-map" viewBox="0 0 760 ${height}" role="group" aria-label="All project systems">${works.map((n, i) => starNode(n, { x: 95 + i % 4 * 185 + (Math.floor(i / 4) % 2 ? 12 : 0), y: 65 + Math.floor(i / 4) * 110 }, false, true)).join('')}</svg>${!works.length ? '<p class="empty">Turn on the Record layer to see project systems.</p>' : ''}<a class="ariela-door" href="#/realm/ariela"><span>❋ Ariela</span><small>Art of all kinds · an empty room, ready for its first work</small><span>↗</span></a><p class="endnote">Project positions are navigational. Open a system to see its actual records and typed relationships.</p></section>`;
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
}
export function mountWorkspace() {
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
    else if (latest) renderTabs(latest);
  });
  document.getElementById('explorer-toggle').addEventListener('click', () => {
    const shell = document.getElementById('workspace-shell'); const open = shell.classList.toggle('explorer-open');
    document.getElementById('explorer-toggle').setAttribute('aria-expanded', String(open));
  });
}
export function syncWorkspace(visible, screen, id, { containment = true } = {}) {
  latest = visible; active = screen === 'node' ? id : null;
  const enabled = ['systems', 'chambers', 'node', 'realm', 'reading'].includes(screen);
  document.body.classList.toggle('workspace-active', enabled);
  const root = projectFor(visible, id), byId = new Map(visible.nodes.map(n => [n.id, n]));
  if (active && byId.has(active) && !notes.includes(active)) { notes.push(active); if (notes.length > 12) notes.shift(); save(); }
  renderTabs(visible);
  const explorer = document.getElementById('project-explorer');
  const opened = new Set([...explorer.querySelectorAll('details[open]')].map(d => d.dataset.realm));
  explorer.innerHTML = `<div class="pane-heading">EXPLORER <span>≡</span></div><a class="explorer-home" href="#/">◎ Galaxy overview</a><a class="explorer-home" href="#/systems">⊙ Project systems</a>${realms.map(r => {
    const works = realmWorks(r, visible);
    return `<details data-realm="${r.id}" ${opened.has(r.id) || works.some(n => n.id === root?.id) || r.id === id ? 'open' : ''}><summary><span style="color:${r.color}">${r.symbol}</span> ${r.title}<small>${works.length}</small></summary>${works.map(n => `<div class="explorer-project"><a href="${link(n.id)}" ${id === n.id ? 'aria-current="page"' : ''}>${esc(name(n))}</a>${(n.id === root?.id ? visible.nodes.filter(child => child.parent === n.id) : []).map(child => `<a class="explorer-child" href="${link(child.id)}" ${id === child.id ? 'aria-current="page"' : ''}>${esc(name(child))}</a>`).join('')}</div>`).join('') || (r.id === 'ariela' ? '<a class="empty-room-link" href="#/realm/ariela">Open empty art room ↗</a>' : '<p class="context-empty">No visible projects.</p>')}</details>`;
  }).join('')}<a class="explorer-home" href="#/reading">≡ Complete reading index</a><a class="explorer-home" href="#/symbols">如實 · Living principles</a>`;
  const context = document.getElementById('record-context');
  const selected = byId.get(id);
  if (screen === 'node' && selected) {
    const links = contextFor(visible, id);
    context.innerHTML = `<div class="pane-heading">CONTEXT <span>如實</span></div><p class="context-title">${esc(name(selected))}</p><p class="context-kind">${esc(selected.kind)} · ${esc(human(selected.status))}</p><h2>Backlinks <small>${links.incoming.length}</small></h2>${contextLinks(links.incoming, 'incoming', byId)}<h2>Outgoing <small>${links.outgoing.length}</small></h2>${contextLinks(links.outgoing, 'outgoing', byId)}<h2>Contains <small>${links.children.length}</small></h2>${links.children.map(n => `<a class="context-link" href="${link(n.id)}">${esc(name(n))}</a>`).join('') || '<p class="context-empty">No child records.</p>'}<p class="context-note">Links retain their type. Authorship does not establish a semantic connection.</p>`;
    const map = document.createElement('div'); map.className = 'workspace-map'; map.innerHTML = systemMap(visible, id, containment);
    document.getElementById('main').prepend(map);
  } else {
    context.innerHTML = `<div class="pane-heading">ORIENTATION <span>∞</span></div><h2>You are in the palace.</h2><p class="context-note">Choose a project in the explorer or map. Its records open as tabs; backlinks keep the surrounding context close.</p><h2>Three scales</h2><ol class="scale-list"><li>Galaxy · the whole palace</li><li>System · one project</li><li>Record · a source or idea</li></ol><p class="context-note">Ariela remains an empty room for art. Nothing has been added to its record.</p><a class="context-link" href="#/realm/ariela">Enter Ariela ↗</a>`;
  }
  document.getElementById('workspace-shell').classList.remove('explorer-open');
  document.getElementById('explorer-toggle').setAttribute('aria-expanded', 'false');
}
