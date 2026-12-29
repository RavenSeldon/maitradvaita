import { innerSculpture } from './inner-sculpture.js';
// A deep chamber, rendered from chamber-model.js. Static HTML and SVG: the map
// is drawn once and does not move. Every path keeps its register; lore stays
// above the record; authorship is credit, shown apart from the paths.
import { chamberModel, chamberGeometry, walk } from './chamber-model.js';
import { relationRegister, registerChip, standingNote, REGISTERS } from './register.js';
import { projectDoor } from './project-doors.js';
import { esc, recordName, recordLink, constellationFigure, mountConstellation } from './constellation.js';
import { realmFor } from './realms.js';
import { drawRealm } from './sky.js';
import { sigilIcon } from './project-sigils.js';

export const chamberLink = (work, room = null) => `#/chamber/${encodeURIComponent(work)}${room ? `/${encodeURIComponent(room)}` : ''}`;
const human = s => String(s || '').toLowerCase().replaceAll('_', ' ');
const KIND_HEADINGS = { artifact: 'Artifacts', finding: 'Findings', question: 'Open questions', method: 'Methods', concept: 'Concepts' };
const numeral = i => String(i + 1).padStart(2, '0');

function standingLine(n, byId) {
  return `<p class="clearing-standing"><span>${esc(human(n.status))}</span><span>${n.verification === 'source' ? 'Source checked' : esc(human(n.verification))}</span>${standingNote(n, byId)}</p>`;
}

function clearingCard(n, byId, visible) {
  const own = n.canonicalUrl ? projectDoor(visible, n.id, { compact: true }) : '';
  return `<article class="clearing clearing-${esc(n.kind)}" data-clearing="${esc(n.id)}"><p class="eyebrow">${esc(n.kind)}</p><h4><a href="${recordLink(n.id)}">${esc(recordName(n))}</a></h4>${n.summary ? `<p>${esc(n.summary)}</p>` : ''}${n.scope ? `<div class="scope"><span class="eyebrow">DECLARED SCOPE</span><p>${esc(n.scope)}</p></div>` : ''}${n.statusNote ? `<div class="scope open"><span class="eyebrow">WHAT IS OPEN</span><p>${esc(n.statusNote)}</p></div>` : ''}${standingLine(n, byId)}${own}</article>`;
}

function pathItem(r, byId, here) {
  const there = here.has(r.from) ? r.to : r.from, outgoing = here.has(r.from);
  const target = byId.get(there), source = byId.get(outgoing ? r.from : r.to);
  const register = relationRegister(r);
  return `<li class="chamber-path path-${register}">${registerChip(register)}<p><a href="${recordLink(source.id)}">${esc(recordName(source))}</a> <span class="path-arrow" aria-label="${outgoing ? 'to' : 'from'}">${outgoing ? '→' : '←'}</span> <a href="${recordLink(target.id)}">${esc(recordName(target))}</a> <small>${esc(human(r.subtype))}</small></p><p class="path-note">${esc(r.note)}</p>${r.caveat ? `<details><summary>Read the caveat</summary><p>${esc(r.caveat)}</p></details>` : ''}${standingNote(r, byId)}</li>`;
}

function chamberMap(model, link) {
  // Drawn by the Systems renderer: the work's sigil is the root, each room a star,
  // documented and inferred paths keep their family's line. One edge per pair and
  // direction; its tooltip lists every relation it carries.
  const { center, points } = chamberGeometry(model.chamber.grammar, model.rooms.length);
  const positions = new Map([[model.work.id, { ...center, w: 25 }]]);
  model.rooms.forEach((room, i) => positions.set(room.node.id, { ...points[i], w: 27, mark: numeral(i), eyebrow: `${numeral(i)} · ${room.label}`, href: link(room.id), aria: `${room.label}: ${recordName(room.node)}, ${room.clearings.length} clearings` }));
  const roomOf = new Map(model.rooms.map(r => [r.id, r.node.id]));
  const contains = model.rooms.map(room => ({ id: `contains:${room.node.id}`, from: model.work.id, to: room.node.id, family: 'CONTAINS', subtype: 'contains' }));
  const paths = model.between.map(b => {
    const known = b.relations.find(r => relationRegister(r) === 'known');
    return { ...(known || b.relations[0]), from: roomOf.get(b.from), to: roomOf.get(b.to), title: b.relations.map(r => `${REGISTERS[relationRegister(r)].label}: ${r.note}`).join('\n') };
  });
  const system = { root: model.work, nodes: [model.work, ...model.rooms.map(r => r.node)], edges: [...contains, ...paths] };
  return `<div class="chamber-figure"><div class="system-nebula" aria-hidden="true"></div><canvas class="system-galaxy" data-galaxy="${realmFor(model.work.id).id}" aria-hidden="true"></canvas>${constellationFigure(system, positions, { label: `The rooms of ${recordName(model.work)} and the paths between them` })}</div>`;
}

function roomSection(room, model, byId, visible, sourceTitle) {
  const groups = Object.entries(KIND_HEADINGS).map(([kind, heading]) => {
    const items = room.clearings.filter(n => n.kind === kind);
    return items.length ? `<div class="clearing-group"><h3>${heading} <small>${items.length}</small></h3><div class="clearing-grid">${items.map(n => clearingCard(n, byId, visible)).join('')}</div></div>` : '';
  }).join('');
  const toRooms = room.paths.rooms.map(r => pathItem(r, byId, room.members)).join('');
  const toShared = room.paths.shared.map(r => pathItem(r, byId, room.members)).join('');
  const toGroves = room.paths.groves.map(r => pathItem(r, byId, room.members)).join('');
  const echoes = room.paths.echoes.map(r => {
    const motif = byId.get(room.members.has(r.from) ? r.to : r.from);
    return `<li>${registerChip('imagined')}<p><a href="${recordLink(motif.id)}">${motif.glyph ? `<span lang="zh-Hant">${esc(motif.glyph.text)}</span> ` : ''}${esc(recordName(motif))}</a></p><p class="path-note">${esc(r.note)}</p></li>`;
  }).join('');
  const passages = room.passages ? `<details class="chamber-passages"><summary><span>The passages</span> <small>${room.passages.items.length} chapters · on the original site ↗</small></summary><ol>${room.passages.items.map(p => `<li><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" translate="no">${esc(p.title)}</a></li>`).join('')}</ol><p class="muted">From ${esc(sourceTitle(room.passages.source))} · ${esc(room.passages.locator)}. The chapters live on the original site; the palace only points to them.</p></details>` : '';
  const direction = (delta, rel, arrow) => {
    const other = model.rooms[room.index + delta];
    if (!other) return '';
    return `<a href="${chamberLink(model.work.id, other.id)}" rel="${rel}"><span aria-hidden="true">${arrow}</span>${esc(other.label)}</a>`;
  };
  return `<section class="chamber-room" id="room-${esc(room.id)}" data-room="${esc(room.id)}" aria-labelledby="room-title-${esc(room.id)}">
    <header class="room-heading"><p class="eyebrow">ROOM ${numeral(room.index)} · ${esc(room.label.toUpperCase())}</p><h2 id="room-title-${esc(room.id)}" tabindex="-1"><a href="${recordLink(room.node.id)}">${esc(recordName(room.node))}</a></h2>${room.invitation ? `<p class="room-invitation">${esc(room.invitation)}</p>` : ''}${room.node.summary ? `<p class="room-summary">${esc(room.node.summary)}</p>` : ''}${standingLine(room.node, byId)}${projectDoor(visible, room.node.id)}</header>
    ${groups || '<p class="context-empty">No clearings are visible in this room with the current layers.</p>'}${passages}
    ${toRooms || toShared || toGroves ? `<div class="room-paths"><h3>Paths from this room</h3>${toRooms ? `<h4>To the other rooms</h4><ul>${toRooms}</ul>` : ''}${toShared ? `<h4>To shared ideas</h4><ul>${toShared}</ul>` : ''}${toGroves ? `<h4>To other groves</h4><ul>${toGroves}</ul>` : ''}</div>` : ''}
    ${echoes ? `<div class="room-echoes"><h3>Lore above this room</h3><ul>${echoes}</ul><p class="muted">Lore echoes a record without supporting it.</p></div>` : ''}
    <nav class="room-turn" aria-label="Rooms near ${esc(room.label)}">
      ${direction(-1, 'prev', '←')}
      <a href="${chamberLink(model.work.id)}">All rooms</a>
      ${direction(1, 'next', '→')}
    </nav>
  </section>`;
}

export function chamberPage(visible, chamber, { glossary = null, sources = [] } = {}) {
  const model = chamberModel(visible, chamber);
  if (!model) return null;
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const { work } = model, realm = realmFor(work.id);
  const link = room => chamberLink(work.id, room);
  const sourceTitle = key => sources.find(s => s.key === key)?.title || key;
  const groveRecords = visible.nodes.filter(n => model.grove.has(n.id));
  const awaiting = groveRecords.filter(n => n.drafted && !n.acceptedBy).length;
  const words = (glossary?.words || []).filter(w => (w.links || []).some(id => model.grove.has(id) || model.echoes.some(e => e.motif.id === id)));
  const motifs = [...new Map(model.echoes.map(e => [e.motif.id, e.motif])).values()];
  const shared = model.shared.map(s => `<li><a href="${recordLink(s.node.id)}"><strong>${esc(recordName(s.node))}</strong></a> <small>${esc(s.node.kind)}</small>${s.node.summary ? `<p>${esc(s.node.summary)}</p>` : ''}${s.alsoWalkedBy.length ? `<p class="path-note">Also walked by ${s.alsoWalkedBy.map(w => `<a class="with-sigil" href="${recordLink(w.id)}">${sigilIcon(w.id)}${esc(recordName(w))}</a>`).join(' · ')}</p>` : '<p class="path-note">Walked only from this grove, so far.</p>'}</li>`).join('');
  const groves = model.groves.map(g => `<li>${registerChip(relationRegister(g.relation))}<p><a href="${recordLink(g.record.id)}">${esc(recordName(g.record))}</a> <small>in <span class="with-sigil">${sigilIcon(g.grove.id)}${esc(recordName(g.grove))}</span> · ${esc(human(g.relation.subtype))}</small></p><p class="path-note">${esc(g.relation.note)}</p>${g.relation.caveat ? `<details><summary>Read the caveat</summary><p>${esc(g.relation.caveat)}</p></details>` : ''}${standingNote(g.relation, byId)}</li>`).join('');
  const hands = model.hands.map(h => `<li>${registerChip('authored')}<p><a href="${recordLink(h.contributor.id)}">${esc(recordName(h.contributor))}</a> <small>${esc(human(h.relation.subtype))} · <a href="${recordLink(h.record.id)}">${esc(recordName(h.record))}</a></small></p><p class="path-note">${esc(h.relation.note)}</p></li>`).join('');
  const theme = chamber.theme || {}, borrowed = new Set(theme.motifs || []);
  const tokens = ['accent', 'panel', 'line'].filter(k => /^#[0-9a-f]{6}$/i.test(theme[k] || '')).map(k => `;--chamber-${k}:${theme[k]}`).join('');
  return `<article class="page chamber-deep${chamber.theme ? ' is-themed' : ''}" data-chamber="${esc(chamber.id)}" data-grammar="${esc(chamber.grammar)}" style="--realm:${realm.color}${tokens}" aria-labelledby="chamber-title">
    <nav class="breadcrumb chamber-crumbs" aria-label="Where you are"><a href="#/">The cosmos</a> <span>/</span> <a href="#/systems/${realm.id}">${esc(realm.title)}</a> <span>/</span> <a class="with-sigil" href="${recordLink(work.id)}">${sigilIcon(work.id)}${esc(recordName(work))}</a> <span>/</span> <span aria-current="page">The chamber</span></nav>
    <header class="chamber-threshold">${innerSculpture()}${sigilIcon(work.id, 'chamber-emblem')}<p class="eyebrow">${esc(realm.numeral)} · ${esc(realm.title.toUpperCase())} · A DEEP CHAMBER · ${esc(chamber.grammar.toUpperCase())}</p><h1 id="chamber-title"${borrowed.has('title-dot') ? ' class="chamber-dot"' : ''}>${esc(recordName(work))}</h1>${borrowed.has('chapter-rule') ? '<span class="chamber-rule" aria-hidden="true"></span>' : ''}<p class="chamber-lede">${esc(work.summary || '')}</p>${work.epigraph ? `<blockquote>${esc(work.epigraph.text)}<cite>${esc(sourceTitle(work.epigraph.source))} · ${esc(work.epigraph.locator)}</cite></blockquote>` : ''}${projectDoor(visible, work.id)}</header>
    <section class="chamber-key" aria-label="How to read this chamber"><p>A grove of ${groveRecords.length} records in ${model.rooms.length} rooms. Each room is a record; its clearings are the records it holds. Paths keep their kind:</p><ul><li>${registerChip('known')}</li><li>${registerChip('inferred')}</li><li>${registerChip('imagined')}</li></ul><p class="muted">${awaiting ? `${awaiting} of ${groveRecords.length} records here were drafted by an AI collaborator and await the author’s acceptance (†).` : ''} A path is an invitation to read, never a proof. The original work stays its own home.</p></section>
    <div class="chamber-plan">${chamberMap(model, link)}<nav class="chamber-rooms-nav" aria-label="Rooms of this chamber">${model.rooms.map(room => `<a href="${link(room.id)}" data-room-link="${esc(room.id)}"><small>${numeral(room.index)}</small><span>${esc(room.label)}</span><i>${room.clearings.length} clearings</i></a>`).join('')}</nav></div>
    <details class="chamber-words"><summary>Read the chamber’s paths in words</summary><ul>${model.between.flatMap(b => b.relations).map(r => `<li>${esc(recordName(byId.get(r.from)))} → ${esc(recordName(byId.get(r.to)))} · ${esc(REGISTERS[relationRegister(r)].label.toLowerCase())} · ${esc(human(r.subtype))}</li>`).join('') || '<li>No paths between rooms in the current layers.</li>'}</ul></details>
    ${model.rooms.map(room => roomSection(room, model, byId, visible, sourceTitle)).join('')}
    ${model.unplaced.length ? `<section class="chamber-unplaced"><h2>Also in this grove</h2><div class="clearing-grid">${model.unplaced.map(n => clearingCard(n, byId, visible)).join('')}</div></section>` : ''}
    <section class="chamber-out" aria-labelledby="chamber-out-title"><p class="eyebrow">LEAVING THE GROVE</p><h2 id="chamber-out-title">Paths out.</h2>
      <div class="chamber-out-grid">
        ${shared ? `<div><h3>Shared ideas</h3><ul class="shared-paths">${shared}</ul></div>` : ''}
        ${groves ? `<div><h3>Other groves</h3><ul>${groves}</ul></div>` : ''}
        ${hands ? `<div><h3>The hands</h3><p class="muted">Credit, never meaning: no path runs through a person.</p><ul>${hands}</ul></div>` : ''}
      </div>
      <nav class="chamber-ways" aria-label="Other ways through this grove"><a href="#/systems/${encodeURIComponent(work.id)}"><span aria-hidden="true">⋈</span> See it as a system</a><a href="#/strata/${encodeURIComponent(work.id)}"><span aria-hidden="true">≣</span> Stand it on the four planes</a><a href="#/reading"><span aria-hidden="true">≡</span> Find it in the reading archive</a>${words.length ? `<a href="#/tongues"><span aria-hidden="true" lang="zh-Hant">言</span> Its words in six tongues: ${words.map(w => `<span lang="en" translate="no">${esc(w.en.text)}</span>`).join(', ')}</a>` : ''}${motifs.map(m => `<a href="${recordLink(m.id)}"><span aria-hidden="true">✧</span> Lore · ${esc(recordName(m))}</a>`).join('')}</nav>
    </section>
    <p class="endnote">This chamber arranges the existing records of ${esc(recordName(work))}; it does not replace the work.${chamber.theme ? ` Its accents are borrowed from the work’s own site (${esc(sourceTitle(theme.source))}).` : ''} Rooms and positions are editorial. Source checks, scopes and acceptance are carried over unchanged.</p>
  </article>`;
}

// The trail shown on a record page inside a deep chamber: where am I, and the way on.
export function chamberTrail(visible, chamber, id) {
  const model = chamberModel(visible, chamber);
  if (!model) return '';
  const link = room => chamberLink(model.work.id, room);
  if (id === model.work.id) return `<nav class="chamber-trail is-threshold" aria-label="Deep chamber"><a class="chamber-enter" href="${link()}">${sigilIcon(model.work.id, 'trail-sigil')}<span><small>A DEEP CHAMBER · ${esc(model.rooms.length)} ROOMS</small><strong>Enter the chamber</strong></span><span aria-hidden="true">⟶</span></a><span class="trail-rooms">${model.rooms.map(r => `<a href="${link(r.id)}">${esc(r.label)}</a>`).join('<i aria-hidden="true">·</i>')}</span></nav>`;
  const step = walk(model, id);
  if (!step) return `<nav class="chamber-trail" aria-label="Deep chamber"><a class="with-sigil" href="${link()}">${sigilIcon(model.work.id)}Return to the ${esc(recordName(model.work))} chamber</a></nav>`;
  return `<nav class="chamber-trail" aria-label="Within the ${esc(step.room.label)}"><span class="trail-where">${sigilIcon(model.work.id, 'trail-sigil')}<small>${esc(step.room.label.toUpperCase())} · ${step.position} OF ${step.total}</small></span>${step.previous ? `<a class="trail-previous" href="${recordLink(step.previous.id)}" rel="prev"><span aria-hidden="true">←</span> ${esc(recordName(step.previous))}</a>` : '<span class="trail-previous" aria-hidden="true"></span>'}<a class="trail-room" href="${link(step.room.id)}">Return to ${esc(step.room.label.toLowerCase())}</a>${step.next ? `<a class="trail-next" href="${recordLink(step.next.id)}" rel="next">${esc(recordName(step.next))} <span aria-hidden="true">→</span></a>` : '<span class="trail-next" aria-hidden="true"></span>'}</nav>`;
}

// Arrival in a named room: bring it into view and give it focus, once.
export function mountChamber(room) {
  const host = document.querySelector('.chamber-deep'); if (!host) return null;
  const figure = host.querySelector('.chamber-figure');
  const view = figure ? mountConstellation(figure) : null;
  const galaxy = figure?.querySelector('.system-galaxy');
  if (galaxy) drawRealm(galaxy, galaxy.dataset.galaxy);
  const target = room && host.querySelector(`#room-${CSS.escape(room)}`);
  host.querySelectorAll('[data-room-link]').forEach(a => { if (a.dataset.roomLink === room) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current'); });
  if (target) {
    const still = document.body.classList.contains('still') || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    target.scrollIntoView({ block: 'start', behavior: still ? 'auto' : 'smooth' });
    target.querySelector('h2')?.focus({ preventScroll: true });
  }
  return view;
}
