import { realmSymbol } from './nav-glyphs.js?v=midnight-20261221';
import { fourthSight } from './fourth-sight.js?v=midnight-20261221';
import { mountConnections } from './connections.js?v=red-thread-1';
import { innerSculpture } from './inner-sculpture.js';
import { nenoclock } from './nenoclock.js';
import { projectDoor } from './project-doors.js';
import { sigilIcon } from './project-sigils.js';
import { readingCollection } from './atlas-model.js?v=red-thread-1';
import { esc, recordName, recordLink } from './constellation.js';
import { deepChamber } from './chamber-model.js';
import { chamberLink } from './chamber.js';

const kinds = [['work', 'Works'], ['artifact', 'Artifacts'], ['finding', 'Findings'], ['method', 'Methods'], ['concept', 'Concepts'], ['question', 'Open questions'], ['contributor', 'People & collaborators'], ['motif', 'Symbols & motifs']];
let returnRecord;
let query = '', kind = 'all', mode = 'realms';
const verification = n => n.verification === 'source' ? 'Source checked' : n.verification === 'partial' ? 'Partially checked' : 'Unchecked';

export function readingPage() {
  if (/^#\/reading\/.+/.test(location.hash) && !/^#\/reading\/fourth-sight\/?$/.test(location.hash)) return `<section class="archive-page archive-thread-page" aria-labelledby="archive-title"><header class="atlas-heading thread-heading"><a href="#/reading" class="thread-back">← Collection</a><div><p class="eyebrow">THE READING ROOM / CONNECTIONS</p><h1 id="archive-title">Between ideas.</h1></div><span class="thread-room-mark" aria-hidden="true">◇ / 02</span></header><div data-connection-explorer></div></section>`;
  return `<section class="archive-page" aria-labelledby="archive-title"><header class="atlas-heading inner-heading"><div class="inner-heading-copy"><p class="eyebrow">如實 · THE LIVING ARCHIVE</p><h1 id="archive-title">Many branches. <br><em>One open record.</em></h1><p>Read across the realms, or follow a work down to its roots.</p><div class="archive-actions"><button type="button" class="inner-enter" data-archive-enter>Explore the collection <span aria-hidden="true">↘</span></button><button type="button" data-archive-search>Find a record <span aria-hidden="true">⌕</span></button></div></div></header><div class="inner-time">${nenoclock({compact:true,interior:true})}${fourthSight()}</div>
    <a class="archive-connect-entry" href="#/reading/connections">${innerSculpture()}<span><small>CONNECTION EXPLORER</small><strong>Find the thread between ideas.</strong><span>Trace a path, read its sources, and keep it for later.</span></span><b aria-hidden="true">↗</b></a>
    <div class="archive-tools"><div class="archive-search"><label for="index-query">Find a record</label><input id="index-query" type="search" enterkeyhint="next" placeholder="A work, an idea, a name…" value="${esc(query)}" autocomplete="off"></div><div class="archive-kind"><label for="index-kind">Show</label><select id="index-kind"><option value="all">All records</option>${kinds.map(([id, label]) => `<option value="${id}" ${kind === id ? 'selected' : ''}>${label}</option>`).join('')}</select></div><div class="archive-view" role="group" aria-label="Archive arrangement"><button data-arrangement="realms" aria-pressed="${mode === 'realms'}">≣ Realms</button><button data-arrangement="index" aria-pressed="${mode === 'index'}">≡ Index</button></div></div>
    <div class="archive-summary"><p id="index-count" role="status"></p><button id="index-reset" type="button">Clear filters</button><a href="#/systems">Explore the systems ↗</a><a href="./reading/index.html">Plain HTML archive ↗</a><a href="https://benamuwo.com/" target="_blank" rel="noopener noreferrer" translate="no">benamuwo.com ↗</a></div><label class="archive-jump">Go directly to <select id="archive-jump"><option value="">Choose a section…</option></select></label><div id="reading-entries" tabindex="-1"></div><p class="atlas-footnote">Realms are editorial groupings. Branches show the records a work contains.<br>Source checks and author acceptance remain separate; neither is a measure of worth.</p></section>`;
}

export function mountReading(visible, { relationCard, chambers = [] }) {
  const host = document.querySelector('.archive-page');
  if (host.classList.contains('archive-thread-page')) { mountConnections(host.querySelector('[data-connection-explorer]'), visible, { relationCard }); return; }
  host.querySelector('[data-archive-search]').addEventListener('click', () => {
    const input = host.querySelector('#index-query');
    input.focus({preventScroll:true});
    host.querySelector('.archive-tools').scrollIntoView({block:'start', behavior:'instant'});
  });
  host.querySelector('#index-query').addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.isComposing) return;
    const first = host.querySelector('#reading-entries .archive-record:not(.is-context), #archive-relations > summary');
    if (!first) return;
    event.preventDefault();
    first.focus({preventScroll:true});
    first.scrollIntoView({block:'center',behavior:'instant'});
  });
  host.querySelector('#reading-entries').addEventListener('click', event => {
    const record = event.target.closest('.archive-record');
    if (record && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && !event.button)
      returnRecord = record.dataset.nodeId;
  });
  host.querySelector('[data-archive-enter]').addEventListener('click', e => {
    e.preventDefault(); const entries=host.querySelector('#reading-entries');
    entries.scrollIntoView({block:'start',behavior:'instant'}); entries.focus({preventScroll:true});
  });
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const node = (n, context = false) => `<a class="archive-record ${context ? 'is-context' : ''}" href="${recordLink(n.id)}" data-node-id="${esc(n.id)}"><span class="archive-node" aria-hidden="true">${n.kind === 'work' ? sigilIcon(n.id) || '◇' : '·'}</span><span><strong>${esc(recordName(n))}</strong><small>${context ? 'Containing record · context' : `${n.kind === 'motif' ? `${n.glyph ? `<span lang="zh-Hant">${esc(n.glyph.text)}</span> · ` : ''}✧ Imagined lore · asserts nothing` : `${esc(n.as === 'ai' ? `AI · ${n.system}` : n.kind)} · ${verification(n)}`}`}</small>${!context && n.acceptedBy ? '<small class="archive-acceptance">English accepted by author</small>' : !context && n.drafted ? '<small class="archive-acceptance">Awaiting acceptance</small>' : ''}</span><span class="archive-arrow" aria-hidden="true">↗</span></a>${!context && n.kind === 'work' && deepChamber(chambers, n.id) ? `<a class="archive-chamber" href="${chamberLink(n.id)}">Walk the chamber · ${deepChamber(chambers, n.id).rooms.map(r => esc(r.label)).join(', ')}</a>` : ''}${!context && n.kind === 'work' ? projectDoor(visible, n.id, { compact: true }) : ''}`;
  const tree = branch => {
    const matched = new Set(branch.children.map(n => n.id));
    if (branch.matched) matched.add(branch.work.id);
    const included = new Set(matched);
    for (const id of matched) {
      let n = byId.get(id); const seen = new Set();
      while (n?.parent && !seen.has(n.parent)) { seen.add(n.parent); included.add(n.parent); n = byId.get(n.parent); }
    }
    const walk = (n, seen = new Set()) => {
      if (seen.has(n.id)) return ''; seen = new Set([...seen, n.id]);
      const children = visible.nodes.filter(child => child.parent === n.id && included.has(child.id));
      return `<li>${node(n, !matched.has(n.id))}${children.length ? `<ul class="archive-branches">${children.map(child => walk(child, seen)).join('')}</ul>` : ''}</li>`;
    };
    return walk(branch.work);
  };
  function render() {
    const collection = readingCollection(visible, { query, kind });
    host.querySelector('#index-count').textContent = `${collection.nodes.length} ${collection.nodes.length === 1 ? 'record' : 'records'} · ${collection.relations.length} ${collection.relations.length === 1 ? 'relationship' : 'relationships'}`;
    host.querySelector('#index-reset').disabled = !query && kind === 'all';
    const searching = !!query.trim() || kind !== 'all';
    let records;
    if (mode === 'realms') {
      const groups = collection.grouped.filter(g => g.count || !searching);
      records = `<div class="archive-realms">${groups.map(({ realm, branches, count }) => `<section class="archive-realm" style="--realm:${realm.color}" aria-labelledby="archive-${realm.id}"><div class="archive-banner"><span class="archive-numeral">${realm.numeral}</span><span class="archive-emblem" aria-hidden="true">${realmSymbol(realm)}</span><h2 tabindex="-1" id="archive-${realm.id}">${realm.title}</h2><p>${realm.subtitle}</p><small>${String(count).padStart(2, '0')} ${count === 1 ? 'RECORD' : 'RECORDS'}</small></div><ul class="archive-tree">${branches.map(tree).join('')}</ul>${!branches.length ? `<p class="archive-empty">${realm.id === 'ariela' ? 'An open room.<br>Art yet to arrive.' : 'No records in these layers.'}</p>` : ''}<a class="archive-realm-door" href="#/systems/${realm.id}">${realm.id === 'ariela' ? 'Enter Ariela' : 'Explore systems'} ↗</a></section>`).join('')}</div>`;
      if (collection.shared.length) records += `<section class="archive-shared" id="archive-shared" tabindex="-1"><div class="archive-section-heading"><p class="eyebrow">HELD ACROSS THE REALMS</p><h2>Methods, meanings <em>& the hands behind them.</em></h2></div><div class="archive-shared-grid">${kinds.map(([id, label]) => {
        const group = collection.shared.filter(n => n.kind === id);
        return group.length ? `<section><h3>${label}<small>${group.length}</small></h3><ul>${group.map(n => `<li>${node(n)}</li>`).join('')}</ul></section>` : '';
      }).join('')}</div></section>`;
    } else {
      records = `<div class="archive-index">${kinds.map(([id, label]) => {
        const group = collection.nodes.filter(n => n.kind === id);
        return group.length ? `<section aria-labelledby="archive-kind-${id}"><h2 id="archive-kind-${id}" tabindex="-1" data-jump-label="${esc(label)}">${label}<small>${group.length}</small></h2><ul>${group.map(n => `<li>${node(n)}${n.summary ? `<p>${esc(n.summary)}</p>` : ''}</li>`).join('')}</ul></section>` : '';
      }).join('')}</div>`;
    }
    host.querySelector('#reading-entries').innerHTML = `${records}${collection.relations.length ? `<details class="archive-relations" id="archive-relations" ${query.trim() ? 'open' : ''}><summary><span><small>BETWEEN THE RECORDS</small>Relationships</span><span>${collection.relations.length} <i aria-hidden="true">⌄</i></span></summary><p>Each connection retains its direction, sources and caveats.</p>${collection.relations.map(relationCard).join('')}</details>` : ''}${!collection.nodes.length && !collection.relations.length ? '<div class="archive-no-results"><h2>No threads found.</h2><p>Try another word, clear the filters, or turn on more layers.</p></div>' : ''}`;
    const destinations = [...host.querySelectorAll('.archive-banner h2, .archive-index h2')].map(h => [h.id, h.dataset.jumpLabel || h.textContent]);
    if (host.querySelector('#archive-shared')) destinations.push(['archive-shared', 'Shared records & contributors']);
    if (collection.relations.length) destinations.push(['archive-relations', 'Relationships']);
    host.querySelector('#archive-jump').innerHTML = '<option value="">Choose a section…</option>' + destinations.map(([id, title]) => `<option value="${id}">${esc(title)}</option>`).join('');
    host.querySelector('.archive-jump').hidden = !destinations.length;
    host.querySelectorAll('[data-arrangement]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.arrangement === mode)));
    host.classList.toggle('archive-filtered', searching);
    host.dispatchEvent(new Event('palace-reading-render'));
  }
  host.querySelector('#archive-jump').addEventListener('change', e => {
    const target = document.getElementById(e.target.value); if (!target) return;
    if (target.tagName === 'DETAILS') target.open = true;
    target.scrollIntoView({ block: 'start', behavior: 'instant' });
    (target.tagName === 'DETAILS' ? target.querySelector('summary') : target).focus({ preventScroll: true });
    e.target.value = ''; // The same section can be chosen again after reading on.
  });
  host.querySelector('#index-query').addEventListener('input', e => { query = e.target.value; render(); });
  host.querySelector('#index-kind').addEventListener('change', e => { kind = e.target.value; render(); });
  host.querySelector('#index-reset').addEventListener('click', () => { query = ''; kind = 'all'; host.querySelector('#index-query').value = ''; host.querySelector('#index-kind').value = 'all'; render(); host.querySelector('#index-query').focus(); });
  host.querySelector('.archive-view').addEventListener('click', e => { const button = e.target.closest('[data-arrangement]'); if (button) { mode = button.dataset.arrangement; render(); } });
  render();
  // Journey owns the scroll position. Restore keyboard context only if the record survived filtering.
  if (returnRecord) {
    const link = [...host.querySelectorAll('.archive-record')].find(el => el.dataset.nodeId === returnRecord);
    returnRecord = null;
    queueMicrotask(() => {
      if (link?.isConnected && document.activeElement === host.closest('main')) link.focus({preventScroll:true});
    });
  }
}
