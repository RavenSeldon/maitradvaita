import { buildGraph, view, nodeDate, relTier } from '../core/graph.js';
import { realms, realmWorks, realmFor } from './realms.js';
import { drawStars, drawPalace, drawRealm, ornament } from './sky.js';
import { mountSoundtrack } from './soundtrack.js';
import { mountWorkspace, syncWorkspace, projectSystems } from './workspace.js';
import { strataPage, mountStrata } from './strata.js';
mountWorkspace();

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = s => String(s ?? '').replaceAll('_', ' ').toLowerCase();
const title = n => n.id === 'maitradvaita' ? 'The mind palace' : n.title;
const href = id => `#/node/${encodeURIComponent(id)}`;
const safeUrl = url => /^(https?:\/\/|docs\/)/.test(url || '') ? url : '#';
const main = $('#main');
const layers = new Set(['record', 'relation', 'interpretation', 'myth']);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let data, graph, current, query = '', lastHash = '', still = reduced.matches;
try { still ||= localStorage.getItem('palace-still') === 'true'; } catch { /* Storage is optional. */ }

function setStill(value) {
  still = value; document.body.classList.toggle('still', still);
  $('#still').setAttribute('aria-pressed', String(still));
  $('#still').innerHTML = `${still ? 'Stillness on' : 'Still'} <span lang="zh-Hant">無為</span>`;
  try { localStorage.setItem('palace-still', String(still)); } catch { /* Private browsing is supported. */ }
}
setStill(still);
reduced.addEventListener('change', event => { if (event.matches) setStill(true); });
$('#still').addEventListener('click', () => setStill(!still));
drawStars($('#stars'));
let resizeFrame;
window.addEventListener('resize', () => {
  cancelAnimationFrame(resizeFrame);
  resizeFrame = requestAnimationFrame(() => { drawStars($('#stars')); if ($('#palace-canvas')) drawPalace($('#palace-canvas')); if ($('#realm-galaxy')) drawRealm($('#realm-galaxy'), $('#realm-galaxy').dataset.realm); });
});

function meta(n) {
  return `<div class="record-meta"><span>${esc(label(n.status))}</span><span>${n.verification === 'source' ? 'Source checked' : esc(label(n.verification))}</span>${n.drafted && !n.acceptedBy ? '<span>Awaiting acceptance</span>' : ''}</div>`;
}
function sourceLink(c) {
  const source = data.sources.find(s => s.key === c.source);
  if (!source) return `<span>${esc(c.source)}</span>`;
  if (!source.url) return `<span>${esc(source.title)} · no public URL recorded</span>`;
  return `<a href="${esc(safeUrl(source.url))}" target="_blank" rel="noopener noreferrer">${esc(source.title)} ↗</a>`;
}
function citations(n) {
  return `<details class="citations"><summary><span class="source-sigil" lang="zh-Hant">如實</span> Sources & provenance <span>${(n.cites || []).length} citation${(n.cites || []).length === 1 ? '' : 's'}</span></summary><div>${(n.cites || []).map(c => `<article>${sourceLink(c)}<p>${esc(c.locator)}</p>${c.checked ? `<small>Check recorded ${esc(c.checked.on)} by ${esc(c.checked.by)}${c.checked.edition ? ` · ${esc(c.checked.edition)}` : ''}</small>` : '<small>No source check recorded.</small>'}</article>`).join('') || '<p>No citations recorded for this entry.</p>'}${n.basis ? `<p>Recorded basis: ${esc(label(n.basis.type))} · ${sourceLink(n.basis)}</p>` : ''}${n.drafted ? `<p>Drafted by ${esc(graph.byId.get(n.drafted)?.title || n.drafted)}. ${n.acceptedBy ? `Accepted by ${esc(n.acceptedBy)}.` : 'Author acceptance is not recorded.'}</p>` : ''}<p class="muted">Verification labels are inherited from the supplied records; they are not a new independent check.</p></div></details>`;
}
function workCard(n, i = 0) {
  const realm = realmFor(n.id), chamber = data.chambers.find(c => c.work === n.id);
  return `<a class="work-card" href="${href(n.id)}" style="--realm:${realm.color}"><div class="card-top"><span class="eyebrow">${String(i + 1).padStart(2, '0')} / ${esc(realm.title)}</span><span aria-hidden="true">↗</span></div><div class="card-art">${ornament(chamber?.grammar, realm.color)}</div><h3>${esc(title(n))}</h3><p>${esc(n.summary || 'Enter the record.')}</p><span class="card-bottom">Enter the chamber <span aria-hidden="true">⟶</span></span></a>`;
}
function realmLink(r) {
  const works = realmWorks(r, current);
  return `<a class="realm-star" data-realm="${r.id}" href="#/realm/${r.id}" style="--x:${r.x}%;--y:${r.y}%;--realm:${r.color}" aria-label="${r.title}, ${works.length} ${works.length === 1 ? 'work' : 'works'}"><span class="star-orb" aria-hidden="true"><span>${r.symbol}</span></span><span class="realm-title">${r.title}</span><span class="realm-caption">${r.subtitle}</span><span class="realm-count">${r.numeral} <i>·</i> ${String(works.length).padStart(2, '0')} ${works.length === 1 ? 'WORK' : 'WORKS'}${r.id === 'ariela' ? ' · OPEN ROOM' : ''}</span></a>`;
}
function cosmos() {
  const works = current.nodes.filter(n => n.kind === 'work');
  main.innerHTML = `<section class="cosmos-page" aria-labelledby="cosmos-title"><div class="cosmos-intro"><p class="eyebrow"><span class="tiny-star">✦</span> THE CANON · AN EXPLORABLE UNIVERSE</p><h1 id="cosmos-title">Many worlds. <em>One unfolding.</em></h1><p>A constellation of research, creation, and care.</p></div><div class="cosmos-field ${layers.has('myth') ? '' : 'without-myth'}"><div class="cosmic-halo" aria-hidden="true"></div><canvas id="palace-canvas" aria-hidden="true"></canvas><a class="pole north invariant-sign" href="#/symbols" aria-label="≡ — explore the principles of the palace" title="≡ · What holds across every view">≡</a><a class="pole south" href="#/symbols" aria-label="∞ — an unfinished, open horizon">∞</a>${realms.map(realmLink).join('')}<a href="#/systems" class="sanctum" aria-label="Enter the palace, all chambers"><span class="sanctum-orbit" aria-hidden="true"></span><span class="sanctum-glyph" lang="zh-Hant">不二</span><span class="sanctum-name">DISTINCT · IN RELATION</span><span class="sanctum-enter">Enter the palace <span aria-hidden="true">↗</span></span></a><span class="field-coordinate coordinate-left" aria-hidden="true">A T L A S<br>0 0 1 — ∞</span><span class="field-coordinate coordinate-right">${String(works.length).padStart(2, '0')} WORKS<br>${realms.length} DOORWAYS</span></div><div class="cosmos-caption"><span class="caption-line"></span><p>Each work a world. Each encounter, a possible beginning.</p><span class="caption-line"></span></div><p class="field-note">Choose a constellation to enter <span>·</span> <a href="#/about">Symbolic architecture</a></p></section>`;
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
  main.innerHTML = `<section class="page realm-page" style="--realm:${r.color}"><a class="breadcrumb" href="#/">The cosmos <span>/</span> ${r.numeral} · ${r.title}</a><div class="realm-heading"><div><p class="eyebrow">CONSTELLATION ${r.numeral} · ${works.length} ${works.length === 1 ? 'WORK' : 'WORKS'}</p><h1>${r.title}<em>${r.subtitle}</em></h1><p>${r.description}</p></div><div class="realm-emblem" aria-hidden="true"><canvas id="realm-galaxy" data-realm="${r.id}"></canvas><span>${r.symbol}</span></div></div><div class="realm-system-list">${works.map(n => `<a class="realm-system-entry" href="${href(n.id)}"><span aria-hidden="true">⊙</span><span><strong>${esc(title(n))}</strong><small>${current.nodes.filter(child => child.parent === n.id).length} contained records · enter system</small></span><span aria-hidden="true">↗</span></a>`).join('') || (r.id === 'ariela' ? empty('Ariela is open.', 'No works yet. A place for art of all kinds, waiting to be filled.') : empty('The doorway is quiet.', 'Turn on the Record layer to see its works.'))}</div><nav class="realm-neighbors" aria-label="Other realms">${realms.filter(other => other !== r).map(other => `<a href="#/realm/${other.id}"><small>${other.numeral}</small> ${other.title} <span>↗</span></a>`).join('')}</nav></section>`;
  drawRealm($('#realm-galaxy'), r.id);
}
function empty(heading, message) { return `<div class="empty"><h2>${esc(heading)}</h2><p>${esc(message)}</p></div>`; }
function missing() { main.innerHTML = `<section class="page">${empty('A thread out of sight.', 'This record does not exist, or is hidden by the current layers.')}<a class="button" href="#/reading">Return to the index ⟶</a></section>`; }
function recordBody(n) {
  return `${n.summary ? `<p class="record-summary">${esc(n.summary)}</p>` : ''}${n.scope ? `<div class="scope"><span class="eyebrow">DECLARED SCOPE</span><p>${esc(n.scope)}</p></div>` : ''}${n.note ? `<p>${esc(n.note)}</p>` : ''}${n.system ? `<p class="system">${n.as === 'ai' ? 'AI collaborator · ' : ''}${esc(n.system)}</p>` : ''}${citations(n)}`;
}
function relationCard(r) {
  const from = graph.byId.get(r.from), to = graph.byId.get(r.to);
  return `<article class="relation-card" id="${esc(r.id)}"><p class="eyebrow">${esc(label(r.family))} <span>·</span> ${esc(relTier(r))}</p><h3><a href="${href(from.id)}">${esc(title(from))}</a> <span aria-hidden="true">⟷</span> <a href="${href(to.id)}">${esc(title(to))}</a></h3><p>${esc(r.note || label(r.subtype))}</p>${r.caveat ? `<div class="scope"><span class="eyebrow">CAVEAT</span><p>${esc(r.caveat)}</p></div>` : ''}${meta(r)}${citations(r)}</article>`;
}
function nodePage(id) {
  const n = current.nodes.find(n => n.id === id);
  if (!n) return missing();
  const parent = n.parent ? graph.byId.get(n.parent) : null;
  const r = realmFor(parent?.id || id), chamber = data.chambers.find(c => c.work === id);
  const children = current.nodes.filter(x => x.parent === id);
  const relations = current.relations.filter(x => x.from === id || x.to === id);
  const date = nodeDate(graph, id);
  const displayDate = date ? date.date.slice(0, date.precision === 'year' ? 4 : date.precision === 'month' ? 7 : 10) : null;
  main.innerHTML = `<article class="page chamber-page" style="--realm:${r.color}"><a class="breadcrumb" href="${parent ? href(parent.id) : '#/chambers'}">${parent ? esc(title(parent)) : 'The chambers'} <span>/</span> ${esc(label(n.kind))}</a><div class="chamber-heading"><div><p class="eyebrow">${esc(r.title)} ${chamber ? `· ${esc(chamber.grammar)} CHAMBER` : ''}</p><h1>${esc(title(n))}</h1>${meta(n)}<p class="date-note">${date ? `${esc(displayDate)}${date.derived ? ' · derived from earliest dated child' : ` · ${esc(date.precision)} precision`}` : 'Date not established'}</p></div><div class="chamber-seal">${ornament(chamber?.grammar, r.color)}</div></div>${n.epigraph ? `<blockquote>${esc(n.epigraph.text)}<cite>${sourceLink(n.epigraph)} · ${esc(n.epigraph.locator)}</cite></blockquote>` : ''}<div class="chamber-content"><section class="primary-record" aria-label="Work record">${recordBody(n)}${n.canonicalUrl ? `<a class="button" href="${esc(safeUrl(n.canonicalUrl))}" target="_blank" rel="noopener noreferrer">Visit the original work <span>↗</span></a>` : ''}</section><aside class="chamber-note"><span class="eyebrow">WITHIN THIS CHAMBER</span><p>${children.length} records<br>${relations.length} direct ${relations.length === 1 ? 'thread' : 'threads'}</p><span class="little-rule"></span><p>${chamber?.depth === 'planned' ? 'A doorway into the existing records. The deeper chamber remains planned.' : 'A place in the palace; the original work remains its own world.'}</p></aside></div>${children.length ? `<section class="chamber-records ${esc(chamber?.grammar || '')}"><div class="section-heading"><p class="eyebrow">EXPLORE WITHIN</p><h2>${chamber?.grammar === 'triad' ? 'Record. Register. Tale.' : chamber?.grammar === 'nested' ? 'Within the question.' : 'The collected threads.'}</h2></div><div class="child-grid">${children.map((child, i) => `<article class="child-record"><p class="eyebrow">${esc(child.role || child.kind)} · ${String(i + 1).padStart(2, '0')}</p><h3><a href="${href(child.id)}">${esc(child.title)} ↗</a></h3>${meta(child)}${recordBody(child)}</article>`).join('')}</div></section>` : ''}${relations.length ? `<section class="threads"><div class="section-heading"><p class="eyebrow">FOLLOW A THREAD</p><h2>Held in relation.</h2><p>A connection is an invitation to read, never a proof.</p></div>${relations.map(relationCard).join('')}</section>` : ''}<div class="endnote"><a href="#/chambers">← Back to the chambers</a></div></article>`;
}
function reading() {
  main.innerHTML = `<section class="page reading-page"><div class="page-heading"><p class="eyebrow"><span lang="zh-Hant">如實</span> · THE RECORD, IN THE OPEN</p><h1>Every thread,<br><em>in the open.</em></h1><p>The same palace, in words. Every visible record and relationship is here.</p></div><div class="reading-toolbar"><label class="sr-only" for="index-query">Filter the index</label><input id="index-query" type="search" placeholder="Filter works, ideas, people, relations…" value="${esc(query)}"><span id="index-count" class="eyebrow" role="status"></span></div><div id="reading-entries"></div></section>`;
  $('#index-query').addEventListener('input', e => { query = e.target.value; renderIndex(); });
  renderIndex();
}
function matches(n, q) { return `${n.title || ''} ${n.summary || ''} ${n.kind || ''} ${n.system || ''} ${n.scope || ''} ${n.note || ''} ${n.id}`.toLowerCase().includes(q); }
function renderIndex() {
  const q = query.toLowerCase().trim();
  const nodes = current.nodes.filter(n => matches(n, q));
  const relations = current.relations.filter(r => !q || `${r.family} ${r.note} ${r.caveat} ${graph.byId.get(r.from).title} ${graph.byId.get(r.to).title}`.toLowerCase().includes(q));
  $('#index-count').textContent = `${nodes.length} records · ${relations.length} relations`;
  const kinds = [['work', 'Works'], ['artifact', 'Artifacts'], ['finding', 'Findings'], ['method', 'Methods'], ['concept', 'Concepts'], ['question', 'Open questions'], ['contributor', 'People & collaborators'], ['motif', 'Symbols & motifs']];
  $('#reading-entries').innerHTML = kinds.map(([kind, heading]) => {
    const group = nodes.filter(n => n.kind === kind);
    return group.length ? `<section class="index-section"><h2>${heading}<small>${group.length}</small></h2>${group.map(n => `<a class="index-row" href="${href(n.id)}" data-node-id="${esc(n.id)}"><span><strong>${esc(title(n))}</strong><small>${esc(n.system || n.summary || n.scope || label(n.kind))}</small></span><span class="index-status">${esc(label(n.verification))} <span aria-hidden="true">↗</span></span></a>`).join('')}</section>` : '';
  }).join('') + (relations.length ? `<section class="index-section"><h2>Relationships<small>${relations.length}</small></h2>${relations.map(relationCard).join('')}</section>` : '') + (!nodes.length && !relations.length ? empty('No threads found.', 'Try a different word or turn on more layers.') : '');
}
function about() {
  main.innerHTML = `<article class="page about-page"><p class="eyebrow">如實 · 道 · 愛 · 不二</p><h1>A palace of attention.<br><em>A practice of care.</em></h1><p class="lead">An enduring, authored home for Ben Amuwo’s body of work: a cosmos to explore, a record to question, a place to return.</p><div class="philosophy-grid"><section><span class="philosophy-glyph" lang="zh-Hant">如實</span><h2>As it really is.</h2><p>Beauty is not evidence. A record carries its sources; an interpretation carries its caveats. Editorial acceptance and source verification remain separate.</p></section><section><span class="philosophy-glyph" lang="zh-Hant">道</span><h2>A way through.</h2><p>Enter anywhere. Every work is reachable in the reading index, and every original work keeps its own home. Exploration is an invitation, never an obligation.</p></section><section><span class="philosophy-glyph" lang="zh-Hant">愛</span><h2>Honour the hands.</h2><p>Works have authors, communities and predecessors. AI collaborators are named as AI. Specific contributions are recorded only where documented.</p></section><section><span class="philosophy-glyph" lang="zh-Hant">不二</span><h2>Relation, without erasure.</h2><p>The seven realms and the woven sanctuary are an artistic map. Proximity, rings and light imply neither a historical sequence nor an evidential relationship.</p></section></div><section class="about-record"><h2>About this expression</h2><p>The supplied temple drawing guides the original six realms, their colors and the central 不二. Ariela was added at the author’s request as an empty room for art. <a href="https://maitrism.com/" target="_blank" rel="noopener noreferrer">Maitrism · 如實 Rushi ↗</a> inspires the quiet cosmic atmosphere and care with claims.</p><p>The records are inherited from the project’s foundation. Their recorded checks, dates and acceptance states have been preserved, including entries dated 6 December 2026. This design pass does not independently verify those claims. “Maitrādvaita” is used as the working title; the final name and licensing remain the author’s decisions.</p><p>Silence is the default. Still mode stops decorative animation. The palace is self-contained and makes no third-party requests while you explore. The listening room carries the existing Rushi playlist across every chamber, only when you choose to play it.</p><div class="about-links"><a href="#/symbols">≡ Explore the living principles ↗</a><a href="./docs/CANON.md">Read the proposed CANON ↗</a><a href="./data.json" download="maitradvaita-records.json">Download the records ↓</a><a href="./public/artwork/temple-reference.svg">View the supplied drawing ↗</a></div></section><section class="credits"><p class="eyebrow">THE AUTHOR & THE COLLABORATORS</p><h2>Honour all who came before.</h2>${current.nodes.filter(n => n.kind === 'contributor').map(n => `<a href="${href(n.id)}"><span>${esc(n.title)}</span><small>${esc(n.as === 'ai' ? `AI · ${n.system}` : label(n.as))}</small></a>`).join('') || '<p>Turn on Record to see contributor entries.</p>'}</section></article>`;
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
  if (!graph) return;
  current = view(graph, { layers });
  document.body.classList.toggle('hide-myth', !layers.has('myth'));
  const parts = location.hash.slice(2).split('/');
  const screen = parts[0] || 'cosmos';
  let id; try { id = decodeURIComponent(parts[1] || ''); } catch { id = ''; }
  document.body.dataset.screen = screen;
  if (screen === 'cosmos') cosmos(); else if (screen === 'chambers' || screen === 'systems') main.innerHTML = projectSystems(current); else if (screen === 'realm') realmPage(id); else if (screen === 'node') nodePage(id); else if (screen === 'reading') reading(); else if (screen === 'about') about(); else if (screen === 'symbols') symbols(); else if (screen === 'strata') { main.innerHTML = strataPage(current, layers); mountStrata(current, layers, { still, go: h => { location.hash = h; }, focus: id }); } else missing();
  syncWorkspace(current, screen, id, { containment: layers.has('relation') });
  document.querySelectorAll('[data-view]').forEach(a => {
    const active = a.dataset.view === (['node', 'realm', 'systems'].includes(screen) ? 'chambers' : screen);
    if (active) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
  document.title = `${main.querySelector('h1')?.innerText.replace(/\s+/g, ' ') || 'The mind palace'} · Maitrādvaita`;
  if (focus) { main.focus({ preventScroll: true }); scrollTo(0, 0); }
  $('#announcement').textContent = `${main.querySelector('h1')?.innerText.replace(/\s+/g, ' ') || 'Palace view'}.`;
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
  const q = $('#search-input').value.toLowerCase().trim();
  const nodes = current.nodes.filter(n => matches(n, q));
  $('#search-count').textContent = `${nodes.length} ${nodes.length === 1 ? 'thread' : 'threads'} ${q ? 'found' : 'to explore'}`;
  $('#search-results').innerHTML = nodes.map(n => `<a class="search-result" href="${href(n.id)}"><span><small>${esc(label(n.kind))}</small>${esc(title(n))}</span><span aria-hidden="true">↗</span></a>`).join('') || '<p class="empty">No matching threads in the current layers.</p>';
}
function openSearch() { closeLayers(); searchResults(); if (!dialog.open) dialog.showModal(); $('#search-input').focus(); }
$('#search-open').addEventListener('click', openSearch);
$('#search-close').addEventListener('click', () => dialog.close());
$('#search-input').addEventListener('input', searchResults);
$('#search-results').addEventListener('click', e => { if (e.target.closest('a')) dialog.close(); });
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !['INPUT', 'TEXTAREA'].includes(e.target.tagName) && !e.target.isContentEditable) { e.preventDefault(); openSearch(); }
  if (e.key === 'Escape' && !$('#layers-panel').hidden) { closeLayers(); $('#layers-open').focus(); }
});
window.addEventListener('hashchange', () => { const changed = lastHash !== location.hash; lastHash = location.hash; closeLayers(); render({ focus: changed }); });
try {
  const response = await fetch(new URL('../../data.json', import.meta.url));
  if (!response.ok) throw new Error('The records could not be loaded.');
  data = await response.json(); mountSoundtrack(data.music || { tracks: [] }); graph = buildGraph(data); lastHash = location.hash; render();
} catch (error) {
  main.innerHTML = `<section class="page">${empty('The palace is not ready to open.', 'Run npm run build, then npm run preview to serve the complete local site.')}<p>${esc(error.message)}</p><a href="./docs/CANON.md">Read the CANON document ↗</a></section>`;
}
