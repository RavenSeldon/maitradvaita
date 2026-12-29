import { searchKey } from './atlas-model.js?v=red-thread-1';
import { realmSymbol } from './nav-glyphs.js?v=midnight-20261221';
import { recordHref, resolveRoomRoute } from '../core/room-routes.js';
import { mountConstellationWheel } from './constellation-wheel.js?v=midnight-20261221';
import { mountNenoclock } from './nenoclock.js';
import { authorNeon } from './author-neon.js?v=red-thread-1';
import { buildGraph, view, nodeDate, relTier } from '../core/graph.js';
import { realms, realmWorks, realmFor } from './realms.js';
import { drawPalace, drawRealm, ornament } from './sky.js';
import { mountSoundtrack } from './soundtrack.js?v=midnight-20261221';
import { mountWorkspace, syncWorkspace } from './workspace.js?v=red-thread-1';
import { strataPage, mountStrata } from './strata.js?v=red-thread-1';
import { systemsPage, mountSystems, realmDedication } from './systems.js?v=red-thread-1';
import { readingPage, mountReading } from './reading.js?v=red-thread-1';
import { relationRegister, registerChip, standingNote } from './register.js';
import { mountI18n, tr, setLanguage, setLens, language, languages, learningLens, onLanguageChange } from './i18n.js';
import { tonguesPage, tongueLine, wordsFor } from './tongues.js?v=midnight-20261221';
import { projectDoor } from './project-doors.js';
import { sigilIcon } from './project-sigils.js';
import { mountMotion } from './motion.js';
import { mountAmbient } from './ambient.js';
import { mountDepthSky, mountCosmosOrbit } from './spatial-motion.js';
import { chamberPage, chamberTrail, chamberLink, mountChamber } from './chamber.js?v=red-thread-1';
import { deepChamber, chamberOf, roomFor } from './chamber-model.js';
import { projectFor } from './workspace-model.js';
import { mountRedThread } from './red-thread.js?v=firefly-1';
import { mountJourney } from './journey.js';
import { loreReferences } from './lore-references.js';
import { encounterPage, mountEncounter } from './encounter.js';
import { councilPage, mountCouncil, arielaLight, nirvanaArrival } from './council.js';
import { expansionsPage } from './expansions.js';
import { openThreshold, enterCosmos } from './threshold.js?v=red-thread-1';
import { afterHours, nightDoors } from './after-hours.js';
import { dojoPage, mountDojo } from './dojo.js?v=red-thread-1';
import { dojoFor } from '../core/dojo.js?v=red-thread-1';
import { encounterFor } from '../core/encounters.js';
mountWorkspace();

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = s => String(s ?? '').replaceAll('_', ' ').toLowerCase();
const title = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
const href = recordHref;
const safeUrl = url => /^(https?:\/\/|docs\/)/.test(url || '') ? url : '#';
const main = $('#main');
const journey = mountJourney(main);
const redThread = mountRedThread();
document.addEventListener('click', e => { if (e.target.closest('[data-threshold-open]')) { e.preventDefault(); openThreshold({ force: true }); } });
const motion = mountMotion(main);
const layers = new Set(['record', 'relation', 'interpretation', 'myth']);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// Let the browser schedule offscreen artwork. The portrait wheel owns its own decoder.
const lazyArt = '.author-dojo-door img, .fourth-portraits img, .dojo-influences img';
async function revealArt({ target }) {
  if (!(target instanceof HTMLImageElement) || !target.matches(lazyArt)) return;
  if (target.naturalWidth && target.decode) {
    try { await target.decode(); } catch { /* Leave the native fallback visible. */ }
  }
  target.dataset.revealed = '';
}
document.addEventListener('load', revealArt, true);
document.addEventListener('error', revealArt, true);
let heroClock, heroWheel;
let data, graph, current, strataView, systemsView, chamberFigure, ambientView, cosmosView, encounterView, councilView, dojoView, lastHash = '', still = reduced.matches;
try {
  still ||= localStorage.getItem('palace-still') === 'true';
  // Ben requested a quiet arrival. Apply the new default once; later choices remain theirs.
  if (localStorage.getItem('palace-dojo-calm-v1') !== 'yes') {
    still = true; localStorage.setItem('palace-dojo-calm-v1', 'yes');
  }
} catch { still = true; }

function syncStill() {
  const frozenHome = document.body.dataset.screen === 'cosmos';
  const effective = still || frozenHome;
  document.body.classList.toggle('still', effective);
  strataView?.setStill(effective || reduced.matches);
  document.dispatchEvent(new CustomEvent('palace-still-change', { detail: effective }));
  $('#still').disabled = frozenHome;
  $('#still').hidden = frozenHome;
  $('#still').setAttribute('aria-pressed', String(effective));
  $('#still').innerHTML = `${effective ? 'Stillness on' : 'Still'} <span lang="zh-Hant">無為</span>`;
}
function setStill(value) {
  still = value;
  syncStill();
  try { localStorage.setItem('palace-still', String(still)); } catch { /* Private browsing is supported. */ }
}
setStill(still);
reduced.addEventListener('change', event => { if (event.matches) setStill(true); else strataView?.setStill(still); });
$('#still').addEventListener('click', () => setStill(!still));
mountDepthSky($('#stars')); // Persistent spatial sky; navigation does not reset its clock.
let resizeFrame;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => { if ($('#realm-galaxy')) drawRealm($('#realm-galaxy'), $('#realm-galaxy').dataset.realm); });
});

function meta(n) {
  return `<div class="record-meta"><span>${esc(label(n.status))}</span><span>${n.verification === 'source' ? 'Source checked' : esc(label(n.verification))}</span>${n.drafted && !n.acceptedBy ? '<span title="Drafted by an AI collaborator; the author has not accepted it">† Awaiting acceptance</span>' : ''}</div>`;
}
function sourceLink(c) {
  const source = data.sources.find(s => s.key === c.source);
  if (!source) return `<span>${esc(c.source)}</span>`;
  if (!source.url) return `<span>${esc(source.title)} · no public URL recorded</span>`;
  return `<a href="${esc(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>`;
}
function citations(n) {
  return `<details class="citations" data-place="citation-${esc(n.id)}"><summary><span class="source-sigil" lang="zh-Hant">如實</span> Sources & provenance <span>${(n.cites || []).length} citation${(n.cites || []).length === 1 ? '' : 's'}</span></summary><div>${(n.cites || []).map(c => `<article>${sourceLink(c)}<p>${esc(c.locator)}</p>${c.checked ? `<small>Check recorded ${esc(c.checked.on)} by ${esc(c.checked.by)}${c.checked.edition ? ` · ${esc(c.checked.edition)}` : ''}</small>` : '<small>No source check recorded.</small>'}</article>`).join('') || '<p>No citations recorded for this entry.</p>'}${n.basis ? `<p>Recorded basis: ${esc(label(n.basis.type))} · ${sourceLink(n.basis)}</p>` : ''}${n.drafted ? `<p>Drafted by ${esc(graph.byId.get(n.drafted)?.title || n.drafted)}. ${n.acceptedBy ? `Accepted by ${esc(graph.byId.get(n.acceptedBy.who)?.title || n.acceptedBy.who)} on ${esc(n.acceptedBy.on)}.` : 'Author acceptance is not recorded.'}</p>` : ''}<p class="muted">Verification labels are inherited from the supplied records; they are not a new independent check.</p></div></details>`;
}
function workCard(n, i = 0) {
  const realm = realmFor(n.id), chamber = data.chambers.find(c => c.work === n.id);
  return `<a class="work-card" href="${href(n.id)}" style="--realm:${realm.color}"><div class="card-top"><span class="eyebrow">${String(i + 1).padStart(2, '0')} / ${esc(realm.title)}</span><span aria-hidden="true">↗</span></div><div class="card-art">${ornament(chamber?.grammar, realm.color)}</div><h3>${esc(title(n))}</h3><p>${esc(n.summary || 'Enter the record.')}</p><span class="card-bottom">Enter the chamber <span aria-hidden="true">⟶</span></span></a>`;
}
function realmLink(r) {
  const works = realmWorks(r, current);
  return `<a class="realm-star" data-realm="${r.id}" href="#/realm/${r.id}" style="--x:${r.x}%;--y:${r.y}%;--realm:${r.color}" aria-label="${r.title}, ${works.length} ${works.length === 1 ? 'work' : 'works'}"><span class="star-orb" aria-hidden="true"><span>${realmSymbol(r)}</span></span><span class="realm-title">${r.title}</span><span class="realm-caption">${r.subtitle}</span><span class="realm-count">${r.numeral} <i>·</i> ${r.id === 'ariela' && !r.works.length ? 'OPEN ROOM' : String(works.length).padStart(2, '0') + (works.length === 1 ? ' WORK' : ' WORKS')}</span></a>`;
}
function cosmos() {
  const works = current.nodes.filter(n => n.kind === 'work');
  main.innerHTML = `<section class="cosmos-page" aria-labelledby="cosmos-title"><div class="cosmos-intro"><button type="button" class="jump-atlas" data-map>Seven galaxies <span aria-hidden="true">↓</span></button>${authorNeon()}<p class="eyebrow"><span class="tiny-star">✦</span> THE CANON · AN EXPLORABLE UNIVERSE</p><h1 id="cosmos-title" tabindex="-1">Entire worlds. <em>No rush.</em></h1><p>A constellation of research, creation, and care.</p><a class="cosmos-doorway" href="#/" data-threshold-open>Open the portal <span aria-hidden="true">↗</span></a></div>${nightDoors(current)}<div class="cosmos-field ${layers.has('myth') ? '' : 'without-myth'}"><div class="cosmic-halo" aria-hidden="true"></div><canvas id="palace-canvas" aria-hidden="true"></canvas><a class="pole north invariant-sign" href="#/symbols" aria-label="≡ — explore the principles of the palace" title="≡ · What holds across every view">≡</a><a class="pole south" href="#/symbols" aria-label="∞ — an unfinished, open horizon">∞</a>${realms.map(realmLink).join('')}<a href="#/systems" class="sanctum" aria-label="Enter the palace, all chambers"><span class="sanctum-orbit" aria-hidden="true"></span><span class="sanctum-glyph" lang="zh-Hant">不二</span><span class="sanctum-name">DISTINCT · IN RELATION</span></a><span class="field-coordinate coordinate-left" aria-hidden="true">A T L A S<br>0 0 1 — ∞</span><span class="field-coordinate coordinate-right">${String(works.length).padStart(2, '0')} WORKS<br>${realms.length} DOORWAYS</span></div>${afterHours(current)}<div class="cosmos-caption"><span class="caption-line"></span><p>Each work a world. Each encounter, a possible beginning.</p><span class="caption-line"></span></div><p class="field-note">Choose a constellation to enter <span>·</span> <a href="#/about">Symbolic architecture</a> <span>·</span> <a href="#/expansions">Expansions X · XI</a> <span>·</span> <a href="#/node/motif-council-threshold">Play the Council ↗</a> <span>·</span> <a href="#/" data-threshold-open>How to enter</a></p></section>`;
  main.querySelector('[data-map]').addEventListener('click', enterCosmos);
  drawPalace($('#palace-canvas'));
}
function chambers() {
  const works = current.nodes.filter(n => n.kind === 'work');
  main.innerHTML = `<section class="page directory"><div class="page-heading"><p class="eyebrow">THE INNER ARCHITECTURE</p><h1>${works.length} doors.<br><em>Uncounted possibilities.</em></h1><p>Walk into a work. Follow what it holds.</p></div><div class="realm-filters" aria-label="Browse realms"><a class="active" href="#/chambers">All works <small>${works.length}</small></a>${realms.map(r => `<a href="#/realm/${r.id}">${r.title}</a>`).join('')}</div><div class="works-grid">${works.map(workCard).join('') || empty('No works in this view.', 'Turn on the Record layer to see the works.')}</div><p class="endnote">The seven realms are editorial doorways. Their arrangement is symbolic, not a claim about chronology or evidence.</p></section>`;
}
function realmPage(id) {
  const r = realms.find(r => r.id === id);
  if (!r) return missing();
  const works = realmWorks(r, current);
  const introduction = realmDedication(r) || `<p>${r.description}</p>`;
  // A hidden collection still needs the Record-layer hint. A carried light replaces the invitation.
  const vacant = () => r.id === 'ariela' && !r.works.length
    ? arielaLight() || '<figure class="ariela-invitation"><figcaption>Ariela is open.</figcaption></figure>'
    : empty('The doorway is quiet.', 'Turn on the Record layer to see its works.');
  const entries = works.map(n => {
    const chamber = deepChamber(data.chambers, n.id);
    const children = current.nodes.filter(child => child.parent === n.id).length;
    const count = children ? children + (children === 1 ? ' record' : ' records') + ' · ' : '';
    return `<div class="realm-work">
      <a class="realm-system-entry" href="${href(n.id)}"><span aria-hidden="true">${sigilIcon(n.id) || '⊙'}</span>
        <span><strong>${esc(title(n))}</strong><small>${count}Read the work</small></span><span aria-hidden="true">↗</span></a>
      ${chamber ? `<a class="realm-chamber-door" href="${chamberLink(n.id)}" aria-label="Walk the ${esc(title(n))} chamber">Walk the chamber <span>${chamber.rooms.length} rooms →</span></a>` : ''}
    </div>`;
  }).join('');
  main.innerHTML = `<section class="page realm-page" style="--realm:${r.color}" data-gallery="${r.id}">
    <a class="breadcrumb" href="#/">The cosmos <span>/</span> ${r.numeral} · ${r.title}</a>
    <div class="realm-heading"><div><p class="eyebrow">CONSTELLATION ${r.numeral} · ${works.length} ${works.length === 1 ? 'WORK' : 'WORKS'}</p>
      <h1>${r.title}<em>${r.subtitle}</em></h1>${introduction}</div>
      <div class="realm-emblem" aria-hidden="true"><canvas id="realm-galaxy" data-realm="${r.id}"></canvas><span>${realmSymbol(r)}</span></div>
    </div>
    <div class="realm-system-list">${entries || vacant()}</div>
    ${r.id === 'language' ? `<a class="button tongue-door" href="#/tongues"><span lang="zh-Hant" aria-hidden="true">言</span> Language · the tongues ↗</a>` : ''}
    ${works.length ? `<a class="realm-to-map" href="#/systems/${r.id}">Explore ${r.title} on the map <span aria-hidden="true">↗</span></a>` : ''}
    <nav class="realm-neighbors" aria-label="Other realms">${realms.filter(other => other !== r).map(other => `<a style="--neighbor:${other.color}" href="#/realm/${other.id}"><small>${other.numeral}</small> ${other.title} <span>↗</span></a>`).join('')}</nav>
  </section>`;
  drawRealm($('#realm-galaxy'), r.id);
}
function empty(heading, message) { return `<div class="empty"><h2>${esc(heading)}</h2><p>${esc(message)}</p></div>`; }
function missing() { main.innerHTML = `<section class="page">${empty('A thread out of sight.', 'This record does not exist, or is hidden by the current layers.')}<a class="button" href="#/reading">Return to the index ⟶</a></section>`; }
function recordBody(n) {
  return `${n.summary ? `<p class="record-summary">${esc(n.summary)}</p>` : ''}${n.scope ? `<div class="scope"><span class="eyebrow">DECLARED SCOPE</span><p>${esc(n.scope)}</p></div>` : ''}${n.note ? `<p>${esc(n.note)}</p>` : ''}${n.system ? `<p class="system">${n.as === 'ai' ? 'AI collaborator · ' : ''}${esc(n.system)}</p>` : ''}${citations(n)}`;
}
function relationCard(r) {
  const from = graph.byId.get(r.from), to = graph.byId.get(r.to);
  return `<article class="relation-card" id="${esc(r.id)}">${registerChip(relationRegister(r))}<p class="eyebrow">${esc(label(r.family))} <span>·</span> ${esc(relTier(r))}</p><h3><a href="${href(from.id)}">${esc(title(from))}</a> <span aria-label="to">→</span> <a href="${href(to.id)}">${esc(title(to))}</a></h3><p>${esc(r.note || label(r.subtype))}</p>${r.caveat ? `<div class="scope"><span class="eyebrow">CAVEAT</span><p>${esc(r.caveat)}</p></div>` : ''}${meta(r)}${citations(r)}</article>`;
}
function nodePage(id) {
  const n = current.nodes.find(n => n.id === id);
  if (!n) return missing();
  if (dojoFor(current, id)) {
    main.innerHTML = `<article class="dojo-page" data-node="${esc(n.id)}">${dojoPage(current,id)}<details class="dojo-record"><summary>Record · status & provenance</summary>${meta(n)}${recordBody(n)}</details></article>`;
    return;
  }
  const parent = n.parent ? graph.byId.get(n.parent) : null;
  const r = realmFor(projectFor(current, id)?.id || parent?.id || id), chamber = data.chambers.find(c => c.work === id);
  const children = current.nodes.filter(x => x.parent === id);
  const relations = current.relations.filter(x => x.from === id || x.to === id);
  const date = nodeDate(graph, id);
  const deep = chamberOf(current, data.chambers, id);
  const displayDate = date ? date.date.slice(0, date.precision === 'year' ? 4 : date.precision === 'month' ? 7 : 10) : null;
  main.innerHTML = `<article class="page chamber-page" data-node="${esc(n.id)}" style="--realm:${r.color}"><a class="breadcrumb" href="${parent ? href(parent.id) : '#/chambers'}">${parent ? esc(title(parent)) : 'The chambers'} <span>/</span> ${esc(label(n.kind))}</a><div class="chamber-heading"><div><p class="eyebrow">${n.kind === 'motif' ? 'IV · MYTH · LORE OF THE GROVES' : `${esc(r.title)} ${chamber ? `· ${esc(chamber.grammar)} CHAMBER` : ''}`}</p><h1>${n.glyph ? `<span class="lore-glyph" lang="zh-Hant" title="${esc(n.glyph.gloss)}">${esc(n.glyph.text)}</span> ` : ''}${esc(title(n))}</h1>${meta(n)}<p class="date-note">${date ? `${esc(displayDate)}${date.derived ? ' · derived from earliest dated child' : ` · ${esc(date.precision)} precision`}` : 'Date not established'}</p></div><div class="chamber-seal">${ornament(chamber?.grammar, r.color)}</div></div>${deep ? chamberTrail(current, deep, n.id) : ''}${projectDoor(current, n.id)}${n.epigraph ? `<blockquote>${esc(n.epigraph.text)}<cite>${sourceLink(n.epigraph)} · ${esc(n.epigraph.locator)}</cite></blockquote>` : ''}${n.kind === 'motif' && n.council ? councilPage(current, n.id) : ''}${n.kind === 'motif' ? (n.encounter ? `${encounterPage(current, n.id)}<details class="encounter-notes" data-place="encounter-notes"><summary>Reading room · influences & original verse</summary>${lorePanel(n)}</details>` : lorePanel(n)) : ''}<div class="chamber-content"><section class="primary-record" aria-label="Work record">${recordBody(n)}</section><aside class="chamber-note"><span class="eyebrow">WITHIN THIS CHAMBER</span><p>${children.length} records<br>${relations.length} direct ${relations.length === 1 ? 'thread' : 'threads'}</p><span class="little-rule"></span><p>${n.kind === 'motif' ? 'A piece of lore. It hangs on the myth plane, above the groves it echoes.' : chamber?.depth === 'deep' ? 'A grove you can walk through: its rooms, clearings and paths are gathered in the chamber.' : chamber?.depth === 'planned' ? 'A doorway into the existing records. The deeper chamber remains planned.' : 'A place in the palace; the original work remains its own world.'}</p></aside></div>${children.length ? `<section class="chamber-records ${esc(chamber?.grammar || '')}"><div class="section-heading"><p class="eyebrow">EXPLORE WITHIN</p><h2>${chamber?.grammar === 'triad' ? 'Record. Register. Tale.' : chamber?.grammar === 'nested' ? 'Within the question.' : 'The collected threads.'}</h2></div><div class="child-grid">${children.map((child, i) => `<article class="child-record"><p class="eyebrow">${esc(child.role || child.kind)} · ${String(i + 1).padStart(2, '0')}</p><h3><a href="${href(child.id)}">${esc(child.title)} ↗</a></h3>${meta(child)}${recordBody(child)}</article>`).join('')}</div></section>` : ''}${relations.length ? `<section class="threads"><div class="section-heading"><p class="eyebrow">FOLLOW A THREAD</p><h2>Held in relation.</h2><p>A connection is an invitation to read, never a proof.</p></div>${relations.map(relationCard).join('')}</section>` : ''}<div class="endnote">${deep ? `<a href="${chamberLink(deep.work, roomFor(current, deep, id)?.id)}">← Return to the chamber</a> · ` : ''}<a href="#/chambers">Back to the chambers</a></div></article>`;
  if (encounterFor(current, id)) {
    const article = main.querySelector('.chamber-page');
    const heading = article.querySelector('.chamber-heading');
    const oldTitle = heading.querySelector('h1');
    const recordTitle = document.createElement('h2');
    recordTitle.append(...oldTitle.childNodes); oldTitle.replaceWith(recordTitle);
    const details = document.createElement('details');
    details.className = 'sanctum-record'; details.dataset.place = 'sanctum-record';
    const summary = document.createElement('summary');
    summary.textContent = 'Record · status & provenance'; details.append(summary);
    article.querySelector('.encounter-notes').before(details);
    details.append(heading, article.querySelector('.chamber-content'));
  }
}
function chamberView(id) {
  const deep = deepChamber(data.chambers, id);
  const html = deep && chamberPage(current, deep, { glossary: data.i18n?.glossary, sources: data.sources });
  if (!html) {
    if (deep) { main.innerHTML = `<section class="page">${empty('The chamber is dark in these layers.', 'Turn on the Record layer to walk through its rooms.')}<a class="button" href="${href(id)}">Return to the record ⟶</a></section>`; return; }
    return missing();
  }
  main.innerHTML = html;
}
function glyphReadings(g) {
  if (!g?.readings) return '';
  return `<p class="glyph-readings" translate="no">${g.readings['zh-Hans'] ? `<span lang="zh-Hans">${esc(g.readings['zh-Hans'])}</span>` : ''}${g.readings.ja ? `<span lang="ja">${esc(g.readings.ja)}</span>` : ''}</p>`;
}
function otherTongues(n) {
  const words = wordsFor(data.i18n?.glossary, n.id);
  if (!words.length) return '';
  return `<div class="lore-tongues"><h3>In other tongues</h3><ul>${words.map(w => `<li><span lang="en" translate="no">${esc(w.en.text)}</span><span class="tongue-forms" translate="no">${tongueLine(w)}</span></li>`).join('')}</ul><a href="#/tongues">Learn with the tongues ↗</a></div>`;
}
function lorePanel(n) {
  return `<section class="lore-panel" aria-label="Lore">${registerChip('imagined')}${glyphReadings(n.glyph)}${Array.isArray(n.lore) ? `<div class="lore-verse">${n.lore.map(line => `<p>${esc(line)}</p>`).join('')}</div>` : ''}<p class="lore-note">Lore belongs to the myth plane. It echoes the records below without supporting them.${n.glyph ? ` Its character, ${esc(n.glyph.text)}, means “${esc(n.glyph.gloss)}”.` : ''}</p>${standingNote(n, graph.byId)}${otherTongues(n)}${loreGroves(n)}${loreReferences(current, n.id, data.sources)}<a class="button" href="#/strata/${encodeURIComponent(n.id)}">See its echoes on the planes ↗</a></section>`;
}
// Lore hangs above groves; where a grove is a deep chamber, the echo leads into its room.
function loreGroves(n) {
  const doors = new Map();
  for (const relation of current.relations.filter(r => r.family === 'MOTIF' && (r.from === n.id || r.to === n.id))) {
    const record = relation.from === n.id ? relation.to : relation.from;
    const deep = chamberOf(current, data.chambers, record);
    if (!deep) continue;
    const room = roomFor(current, deep, record);
    doors.set(`${deep.id}/${room?.id || ''}`, `<a href="${chamberLink(deep.work, room?.id)}">${esc(graph.byId.get(deep.work).title)}${room ? ` · ${esc(room.label)}` : ''} ↗</a>`);
  }
  return doors.size ? `<div class="lore-groves"><h3>Walk into the grove it echoes</h3><p>${[...doors.values()].join('')}</p><p class="muted">The lore stays above; the records below do not rest on it.</p></div>` : '';
}
function matches(n, q) { return searchKey(`${n.title || ''} ${n.title ? tr(n.title) : ''} ${n.summary ? tr(n.summary) : ''} ${n.summary || ''} ${n.kind || ''} ${n.system || ''} ${n.scope || ''} ${n.note || ''} ${(n.lore || []).join(' ')} ${n.glyph?.text || ''} ${n.glyph?.gloss || ''} ${n.id}`).includes(q); }
function about() {
  main.innerHTML = `<article class="page about-page">
    <p class="eyebrow">BEN.MD · 如實 · 道 · 愛 · 不二</p>
    <h1>A palace of attention.<br><em>A practice of care.</em></h1>
    <p class="lead">An authored home for Ben Amuwo’s work, built to be explored, questioned and carried forward. Research, art and play share a sky. Each keeps its own voice.</p>
    <div class="philosophy-grid">
      <section><span class="philosophy-glyph" lang="zh-Hant">如實</span><h2>As it really is.</h2><p>Beauty is not evidence. A record carries its sources; an interpretation carries its caveats. Editorial acceptance and source verification remain separate.</p></section>
      <section><span class="philosophy-glyph" lang="zh-Hant">道</span><h2>A way through.</h2><p>Enter anywhere. Every work is reachable in the reading index, and every original work keeps its own home. Exploration is an invitation, never an obligation.</p></section>
      <section><span class="philosophy-glyph" lang="zh-Hant">愛</span><h2>Honour the hands.</h2><p>Works have authors, communities and predecessors. AI collaborators are named as AI. Specific contributions are recorded only where documented.</p></section>
      <section><span class="philosophy-glyph" lang="zh-Hant">不二</span><h2>Relation, without erasure.</h2><p>The seven realms hold distinct works together. Follow their connections, keep their differences. A path opens a conversation; its sources tell you what it supports.</p></section>
    </div>
    <section class="about-practice" aria-labelledby="about-practice-title" lang="en" translate="no">
      <p class="eyebrow">THE VISION, IN PRACTICE</p><h2 id="about-practice-title">Make. Practise. Pass it on.</h2>
      <div class="about-practice-grid">
        <section><p class="eyebrow">01 / CREATE WITH CARE</p><h3>AI, practiced ethically.</h3><p>Make useful things together. Name the people and AI systems that helped. Keep sources visible, respect privacy, and leave room for correction. Care lives in the work.</p><a href="#about-contributors">Meet the collaborators ↓</a></section>
        <section><p class="eyebrow">02 / TRAIN WITH RESPECT</p><h3>Combat as sport.</h3><p>The dojo is a game of timing, discipline and play. Choose your terms, read your sparring partner, and practise at your own pace. Pause, reset or leave whenever you choose.</p>${current.nodes.some(n => n.id === 'motif-stillpoint-dojo') ? '<a href="#/node/motif-stillpoint-dojo">Step onto the training floor ↗</a>' : '<p class="muted">The dojo is on the Myth plane. Enable Myth in Layers to enter.</p>'}</section>
        <section><p class="eyebrow">03 / CARRY IT FORWARD</p><h3>Knowledge wants a future.</h3><p>Read freely. Keep a copy of the records, with their sources and credits. A lasting digital home takes copies, corrections and people willing to care for it.</p><a href="./data.json" download="maitradvaita-records.json">Take a copy of the records ↓</a><a href="./docs/LICENSING.md">Read the reuse terms ↗</a></section>
      </div>
    </section>
    <section class="about-record"><h2>A home that can travel.</h2><p>The palace is a portable, static site. Reading needs no account or subscription. Silence is the default; music begins with your choice. Stillness rests the decoration while the rooms remain open.</p><p>The supplied temple drawing guides the original six realms and the central 不二. Ariela is an open room for art. <a href="https://maitrism.com/" target="_blank" rel="noopener noreferrer">Maitrism · 如實 Rushi ↗</a> informs the cosmic atmosphere and care with claims.</p><p>Records retain their sources, dates and acceptance states. The proposed CANON and the correction history remain available to read. Original works and third-party materials keep their own authorship and reuse terms.</p><div class="about-links"><a href="#/reading">Browse the reading room ↗</a><a href="#/symbols">Explore the living principles ↗</a><a href="./docs/CANON.md">Read the proposed CANON ↗</a><a href="./docs/CORRECTIONS.md">Read the correction history ↗</a><a href="./docs/SUCCESSION.md">How to keep the palace alive ↗</a><a href="./public/artwork/temple-reference.svg">View the supplied drawing ↗</a></div></section>
    <section class="credits" id="about-contributors"><p class="eyebrow">THE AUTHOR & THE COLLABORATORS</p><h2>Honour all who came before.</h2><p class="about-author"><a href="https://benamuwo.com" target="_blank" rel="noopener noreferrer">Ben Amuwo · BEN.MD ↗</a></p>${current.nodes.filter(n => n.kind === 'contributor').map(n => `<a href="${href(n.id)}"><span>${esc(n.title)}</span><small>${esc(n.as === 'ai' ? `AI · ${n.system}` : label(n.as))}</small></a>`).join('') || '<p>Turn on Record to see contributor entries.</p>'}</section>
  </article>`;
  main.querySelector('a[href="#about-contributors"]').addEventListener('click', event => {
    event.preventDefault();
    const heading = main.querySelector('#about-contributors h2');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    heading.scrollIntoView({ block: 'start', behavior: 'instant' });
  });
}
function symbols() {
  const signs = [
    ['如實', 'Let the record speak.', 'CANON I · evidence', 'A beautiful sky cannot verify a claim. Sources, scopes, uncertainty and acceptance remain distinct in every reading. The mark appears at the point where a record opens into its provenance.', '#/reading', 'Open the record'],
    ['無為', 'Depth without friction.', 'CANON VII · interaction', 'Nothing must move for the palace to be complete. Still mode rests the decoration; reading stays available. Sound begins only with your choice. Here, restraint is part of the architecture.', 'still', 'Enter stillness'],
    ['≡', 'What holds across every view.', 'A proposed house mark · invariant', 'Three strokes, one commitment: the same record survives every change of view. Here ≡ marks continuity of the underlying record. This is an editorial use of the sign, not a mathematical identity between traditions or a claim of ancient symbolism.', './docs/CANON.md', 'Read the proposed CANON'],
    ['不二', 'Relation without erasure.', 'CANON III · connection', 'The central sanctuary holds distinct worlds together without making their claims interchangeable. A path between works does not establish a new proposition. Differences and caveats survive the journey.', '#/chambers', 'Enter the many worlds'],
    ['愛', 'Care has a provenance.', 'CANON IV · credit', 'Care is expressed through accurate credit, the preservation of each work’s own home, and attention to the people who made it possible. AI collaborators are identified as AI; no contribution is invented to make the pattern prettier.', '#/about', 'Meet the contributors'],
    ['道', 'A way, not a compulsory route.', 'Editorial navigation · informed by CANON VII', 'Seven doors offer different beginnings. None is a rank or a test. Move between a work, its sources and its relationships, or go directly to the complete index.', '#/', 'Return to the cosmos'],
    ['∞', 'Leave the horizon open.', 'Editorial motif · unfinishedness', 'The palace can grow while its earlier records remain legible. This sign marks an open horizon, not infinite knowledge, an eternal biography or a date assigned to the unknown.', './docs/CORRECTIONS.md', 'Read the correction record'],
    ['ἀλήθεια', 'Keep truth answerable.', 'The author’s stated emphasis', 'Here the word returns us to a practical commitment: distinguish evidence, doubt and creation. It accompanies 如實 without asserting that their linguistic or philosophical histories are identical.', '#/reading', 'Return to the evidence'],
  ];
  main.innerHTML = `<article class="page signs-page"><a class="breadcrumb" href="#/">The cosmos <span>/</span> Living principles</a><div class="page-heading"><p class="eyebrow">≡ · SIGNS THAT DO SOMETHING</p><h1>The form carries<br><em>the commitment.</em></h1><p>These signs belong to the way the palace is read, inhabited and cared for. Their uses here are distinguished from historical or linguistic claims.</p></div><div class="signs-grid">${signs.map(([glyph, name, basis, text, url, action]) => `<section class="sign-card"><span class="principle-glyph ${glyph.length > 4 ? 'greek-sign' : ''}">${glyph}</span><p class="eyebrow">${basis}</p><h2>${name}</h2><p>${text}</p>${url === 'still' ? `<button class="principle-action" data-still-action>${still ? 'Stillness is on' : action} <span>◌</span></button>` : `<a class="principle-action" href="${url}">${action} <span>↗</span></a>`}</section>`).join('')}</div><p class="endnote">The galaxy-like light is an artistic treatment of a Lorenz attractor and procedural stellar clusters. It is neither a telescope image nor evidence for a cosmological or spiritual claim.</p></article>`;
}
main.addEventListener('click', event => {
  const button = event.target.closest('[data-still-action]');
  if (button) { setStill(true); button.innerHTML = 'Stillness is on <span>◌</span>'; $('#announcement').textContent = 'Stillness is on. Decorative motion has stopped.'; }
});
function render({ focus = false } = {}) {
  heroClock?.destroy(); heroClock = null;
  heroWheel?.destroy(); heroWheel = null;
  if (!graph) return;
  journey.capture();
  encounterView?.destroy(); encounterView = null;
  councilView?.destroy(); councilView = null;
  dojoView?.destroy(); dojoView = null;
  const previousSystems = systemsView?.capture();
  cosmosView?.destroy(); cosmosView = null;
  ambientView?.destroy(); ambientView = null;
  strataView?.destroy(); strataView = null;
  systemsView?.destroy(); systemsView = null;
  chamberFigure?.destroy(); chamberFigure = null;
  current = view(graph, { layers });
  document.body.classList.toggle('hide-myth', !layers.has('myth'));
  document.body.classList.toggle('hide-relation', !layers.has('relation'));
  const parts = resolveRoomRoute(location.hash).slice(2).split('/');
  const screen = parts[0] || 'cosmos';
  const withinSystems = previousSystems && ['systems', 'chambers'].includes(screen);
  let id; try { id = decodeURIComponent(parts[1] || ''); } catch { id = ''; }
  document.body.dataset.screen = screen;
  syncStill();
  document.body.classList.toggle('encounter-active', screen === 'node' && !!encounterFor(current, id));
  document.body.classList.toggle('dojo-active', screen === 'node' && !!dojoFor(current, id));
  if (screen === 'cosmos') cosmos(); else if (screen === 'chambers' || screen === 'systems') main.innerHTML = systemsPage(current, id, { containment: layers.has('relation'), chambers: data.chambers }); else if (screen === 'realm') realmPage(id); else if (screen === 'node') nodePage(id); else if (screen === 'chamber') chamberView(id); else if (screen === 'reading') main.innerHTML = readingPage(); else if (screen === 'about') about(); else if (screen === 'expansions') main.innerHTML = expansionsPage(current, { href, title }); else if (screen === 'symbols') symbols(); else if (screen === 'strata') main.innerHTML = strataPage(current, layers, { sources: data.sources }); else if (screen === 'tongues') main.innerHTML = tonguesPage(data.i18n?.glossary, current, languages(), { lens: learningLens(), current: language().code, chambers: data.chambers }); else missing();
  syncStill(); // Synchronize newly rendered controls without changing the saved motion preference.
  if (language().code !== 'en') main.insertAdjacentHTML('afterbegin', draftNote());
  syncWorkspace(current, screen, id, { containment: layers.has('relation'), chambers: data.chambers });
  if (['systems', 'chambers'].includes(screen)) systemsView = mountSystems({ previous: previousSystems });
  if (screen === 'reading') mountReading(current, { relationCard, chambers: data.chambers });
  const room = screen === 'chamber' ? (() => { try { return decodeURIComponent(parts[2] || ''); } catch { return ''; } })() : '';
  if (screen === 'strata') strataView = mountStrata(current, layers, { still:still || reduced.matches, go: h => { location.hash = h; }, focus: id, chambers: data.chambers });
  document.querySelectorAll('[data-view]').forEach(a => {
    const active = a.dataset.view === (['node', 'realm', 'systems', 'chamber'].includes(screen) ? 'chambers' : screen);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.title = `${main.querySelector('h1')?.innerText.replace(/\s+/g, ' ') || 'The mind palace'} · Maitrādvaita`;
  if (focus) {
    if (withinSystems) {
      const link = [...main.querySelectorAll('.system-selector a, .realm-ribbon a')].find(a => a.getAttribute('href') === previousSystems.focus);
      (link || main).focus({ preventScroll:true });
    } else if (!room) { main.focus({ preventScroll: true }); scrollTo(0, 0); }
  }
  if (screen === 'chamber') chamberFigure = mountChamber(room);
  if (screen === 'node') encounterView = mountEncounter(current, id);
  if (screen === 'node') councilView = mountCouncil(current, id);
  if (screen === 'node') dojoView = mountDojo(current, id);
  if (screen === 'node' && id === 'motif-nirvana') main.querySelector('.chamber-page > .breadcrumb')?.insertAdjacentHTML('afterend', nirvanaArrival());
  redThread(current, data.chambers, screen);
  journey.restore(current, screen, id, layers);
  if (screen === 'reading' && id === 'fourth-sight') {
    const plate = main.querySelector('#fourth-sight');
    if (plate) { plate.focus({ preventScroll: true }); plate.scrollIntoView({ block: 'center', behavior: 'instant' }); }
  }
  $('#announcement').textContent = `${main.querySelector('h1')?.innerText.replace(/\s+/g, ' ').trim().replace(/[.。]$/, '') || 'Palace view'}.`;
  motion.enter({ animate:!withinSystems });
  heroClock = mountNenoclock(main.querySelector('[data-nenoclock]'));
  heroWheel = mountConstellationWheel(main.querySelector('.author-wheel'));
  ambientView = mountAmbient(main);
  cosmosView = mountCosmosOrbit(main);
  if (screen === 'cosmos') openThreshold();
}
// Every translated view says what it is: a draft, with the English one choice away.
function draftNote() {
  const l = language();
  return `<aside class="i18n-note" role="note"><details><summary><strong>This page is a draft translation.</strong></summary><p><span>Drafted by Baracus and not yet reviewed by a native speaker. English stays the record.</span>${l.review === 'priority' ? ' <span>Yorùbá is first in line for native review.</span>' : ''} <span>Record titles, summaries and quotations stay in their original language.</span></p><a href="#/tongues">Learn with the tongues</a></details><button type="button" class="text-button" data-lang="en">Read in English</button></aside>`;
}
function mountLanguages() {
  const list = languages(), select = $('#lang-select'), lens = $('#lens-select');
  if (list.length < 2) return;
  select.innerHTML = list.map(l => `<option value="${esc(l.code)}" lang="${esc(l.lang)}">${esc(l.name)}${l.status === 'draft' ? ' †' : ''}</option>`).join('');
  $('.lang-controls').hidden = false;
  const sync = () => {
    select.value = language().code; lens.value = learningLens();
    lens.hidden = language().code === 'en';
    document.querySelectorAll('.tongue-lenses [data-lens]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lens === learningLens())));
  };
  let shown = language().code;
  onLanguageChange(l => { sync(); if (l.code !== shown) { shown = l.code; render(); } });
  select.addEventListener('change', () => setLanguage(select.value));
  lens.addEventListener('change', () => setLens(lens.value));
  document.addEventListener('click', e => {
    const languageButton = e.target.closest('.tongue-languages [data-language]');
    if (languageButton) {
      const code = languageButton.dataset.language;
      setLanguage(code);
      document.querySelector(`.tongue-languages [data-language="${code}"]`)?.focus({ preventScroll: true });
    }
    const lensButton = e.target.closest('.tongue-lenses [data-lens]');
    if (lensButton) setLens(lensButton.dataset.lens);
    const langButton = e.target.closest('.i18n-note [data-lang]');
    if (langButton) { setLanguage(langButton.dataset.lang); select.focus(); }
  });
  sync();
  // The translated dock can wrap. Reserve its measured height on every route.
  const dock = $('.wayfinder');
  new ResizeObserver(() => document.documentElement.style.setProperty('--dock-height', `${dock.getBoundingClientRect().height}px`)).observe(dock);

}
function closeLayers() { $('#layers-panel').hidden = true; $('#layers-open').setAttribute('aria-expanded', 'false'); }
$('#layers-open').addEventListener('click', () => { const open = $('#layers-panel').hidden; $('#layers-panel').hidden = !open; $('#layers-open').setAttribute('aria-expanded', String(open)); });
$('#layers-close').addEventListener('click', () => { closeLayers(); $('#layers-open').focus(); });
$('#layers-panel').addEventListener('change', event => {
  const input = event.target;
  if (input.checked) layers.add(input.value); else layers.delete(input.value);
  render();
});
document.addEventListener('click', event => { if (!event.target.closest('#layers-panel, #layers-open')) closeLayers(); });
const dialog = $('#search-dialog');
function searchResults() {
  if (!current) return;
  const q = searchKey($('#search-input').value);
  $('#search-results').scrollTop = 0;
  const nodes = current.nodes.filter(n => matches(n, q));
  if (q) {
    const rank = n => searchKey(title(n)).startsWith(q) ? 0 : searchKey(title(n)).includes(q) ? 1 : 2;
    nodes.sort((a, b) => rank(a) - rank(b));
  }
  $('#search-count').textContent = `${nodes.length} ${nodes.length === 1 ? 'thread' : 'threads'} ${q ? 'found' : 'to explore'}`;
  $('#search-results').innerHTML = nodes.map(n => `<a class="search-result" href="${href(n.id)}"><span><small>${esc(label(n.kind))}</small>${esc(title(n))}</span><span aria-hidden="true">↗</span></a>`).join('') || '<p class="empty">No matching threads in the current layers.</p>';
}
function openSearch() { closeLayers(); searchResults(); if (!dialog.open) dialog.showModal(); $('#search-input').select(); $('#search-input').focus(); }
$('#search-open').addEventListener('click', openSearch);
$('#search-close').addEventListener('click', () => dialog.close());
$('#search-input').addEventListener('input', searchResults);
dialog.addEventListener('keydown', event => {
  if (event.isComposing || event.altKey || event.metaKey || event.ctrlKey) return;
  const input = $('#search-input');
  const results = [...dialog.querySelectorAll('.search-result')];
  if (!results.length) return;
  if (event.key === 'Enter' && event.target === input && input.value.trim()) {
    event.preventDefault();
    results[0].click();
    return;
  }
  const index = results.indexOf(event.target);
  if (index < 0 && event.target !== input) return;
  if (!['ArrowDown','ArrowUp'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'ArrowDown' ? index + 1 : index === -1 ? results.length - 1 : index - 1;
  (results[next] || input).focus();
});
$('#search-results').addEventListener('click', e => { if (e.target.closest('a')) dialog.close(); });
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
document.addEventListener('keydown', e => {
  // A native search input may consume Escape just to clear its value. Close the
  // palace dialog deterministically, including when a query has been entered.
  if (e.key === 'Escape' && dialog.open) { e.preventDefault(); dialog.close(); $('#search-open').focus(); return; }
  if (e.key === '/' && !document.querySelector('.threshold, dialog[open]') && !e.metaKey && !e.ctrlKey && !e.altKey && !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape' && !$('#layers-panel').hidden) { closeLayers(); $('#layers-open').focus(); }
});
window.addEventListener('hashchange', () => { const changed = lastHash !== location.hash; lastHash = location.hash; closeLayers(); render({ focus: changed }); });
try {
  const response = await fetch(new URL('../../data.json', import.meta.url));
  if (!response.ok) throw new Error('The records could not be loaded.');
  data = await response.json(); mountSoundtrack(data.music || { tracks: [] }); graph = buildGraph(data); lastHash = location.hash;
  // First-visit effects must only run once, with the full language registry ready.
  mountI18n(data.i18n); mountLanguages(); render();
} catch (error) {
  main.innerHTML = `<section class="page">${empty('The palace is not ready to open.', 'Run npm run build, then npm run preview to serve the complete local site.')}<p>${esc(error.message)}</p><a href="./docs/CANON.md">Read the CANON document ↗</a></section>`;
}
