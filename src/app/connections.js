import { threadRecordFromHref } from './thread-return.js';
import { createSavedThreads } from './connection-saves.js';
import { connectionPath, connectionStarts, nearbyQuestions, connectionHash, connectionNeighbours, connectionDestinations, sharedConnectionIdeas, connectionBreakdown } from './connection-model.js';
import { esc, recordName, recordLink } from './constellation.js';
import { registerChip, relationRegister, standingNote } from './register.js';

const human = s => String(s || '').replaceAll('_', ' ');
const decode = s => { try { return decodeURIComponent(s || ''); } catch { return ''; } };
const checked = n => n.verification === 'source' ? 'Source checked' : n.verification === 'partial' ? 'Partially checked' : 'Unchecked';

let savedThreads;
const localStore = () => { try { return window.localStorage; } catch { return null; } };

// A pair of actual passages belongs only to a direct, visible symbolic echo.
function echoReading(path) {
  const edge = path?.steps.length === 1 && path.steps[0].relation;
  if (edge?.family !== 'MOTIF' || edge.subtype !== 'symbolic_echo' ||
      !path.nodes.every(n => n.kind === 'motif' && n.lore?.length)) return '';
  const passage = n => {
    const line = n.id === 'motif-honest-mirror' && n.lore[1] ? n.lore[1] : n.lore[0];
    return `<figure><figcaption><a href="${recordLink(n.id)}">${n.glyph ? `<span aria-hidden="true" lang="zh-Hant">${esc(n.glyph.text)}</span>` : ''}${esc(recordName(n))} ↗</a></figcaption>
      <blockquote lang="en" translate="no">${esc(line)}</blockquote></figure>`;
  };
  return `<div class="echo-reading"><h2 id="connection-title">Symbolic echo <small>Myth</small></h2>
    <div>${path.nodes.map(passage).join('')}</div>
    ${edge.note ? `<details data-place="echo-${esc(edge.id)}"><summary>Why these two?</summary><p lang="en" translate="no">${esc(edge.note)}</p></details>` : ''}</div>`;
}

export function mountConnections(host, visible, { relationCard }) {
  if (!host) return;
  savedThreads ||= createSavedThreads(localStore());
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const records = visible.nodes.filter(n => n.kind !== 'contributor').sort((a, b) => recordName(a).localeCompare(recordName(b)));
  const starts = connectionStarts(visible).slice(0, 3);
  const parts = location.hash.split('/');
  const requested = parts.length > 2 && parts[2] !== 'connections';
  let from = requested ? decode(parts[2]) : starts[0]?.node.id || records[0]?.id || '';
  let mode = parts[4] === 'all' ? 'all' : 'documented';
  let to = parts[3] ? decode(parts[3]) : '';
  if (!parts[3] && from) {
    // A bare motif shortcut can follow its own visible lore. Never widen an explicit pair.
    if (requested && byId.get(from)?.kind === 'motif' && !parts[4]) {
      const neighbours = connectionNeighbours(visible, from, {mode:'all'});
      const partner = from === 'motif-manjushri' ? 'motif-honest-mirror'
        : from === 'motif-honest-mirror' ? 'motif-manjushri' : null;
      const echo = neighbours.find(({node}) => node.id === partner)
        || neighbours.find(({node}) => node.kind === 'motif') || neighbours[0];
      if (echo) { mode = 'all'; to = echo.node.id; }
    }
    to ||= starts.find(s => s.node.id === from)?.works[0]?.id
      || connectionNeighbours(visible, from, {mode})[0]?.node.id || '';
  }
  const unavailableFrom = Boolean(requested && !records.some(n => n.id === from));
  const unavailableTo = Boolean(parts[3] && !records.some(n => n.id === to));
  if (!records.some(n => n.id === from)) from = '';
  if (!records.some(n => n.id === to)) to = '';
  if ((parts[2] === 'connections' || (requested && !parts[3])) && from && to) { try { history.replaceState(history.state, '', connectionHash(from, to, mode)); } catch { /* Direct links still work. */ } }
  const option = n => `<option value="${esc(n.id)}">${esc(recordName(n))} · ${esc(n.kind)}</option>`;
  const options = [['work','Works'],['concept','Concepts'],['method','Methods'],['artifact','Artifacts'],['finding','Findings'],['question','Open questions'],['motif','Symbols & motifs']].map(([kind,label]) => {
    const group = records.filter(n=>n.kind===kind); return group.length ? `<optgroup label="${label} (${group.length})">${group.map(option).join('')}</optgroup>` : '';
  }).join('');
  host.innerHTML = `<section class="connection-lens" aria-labelledby="connection-title">
    <header class="connection-heading"><div><p class="eyebrow">READ BETWEEN THE WORLDS</p><h2 id="connection-title">Follow <em>a thread.</em></h2><p>Choose two records to see the links between them.</p></div><div class="connection-orbit" aria-hidden="true"><i></i><i></i><i></i><span>✧</span></div></header>
    ${starts.length ? `<details class="connection-suggestions" data-place="connection-suggestions"><summary>Choose a starting point <span aria-hidden="true">＋</span></summary><div class="connection-starts" aria-label="Suggested starting points">${starts.map((s, i) => `<button type="button" data-connection-start="${esc(s.node.id)}"><small>0${i + 1} / ${esc(s.node.kind)}</small><strong>${esc(recordName(s.node))}</strong><span>${s.works.length} connected ${s.works.length === 1 ? 'work' : 'works'} <b aria-hidden="true">↗</b></span></button>`).join('')}</div></details>` : ''}
    <form class="connection-controls" aria-label="Trace a connection"><label>Start with<select id="connection-from"><option value="">Choose a visible record…</option>${options}</select></label><button type="button" class="connection-swap" aria-label="Swap start and destination">⇄</button><label>Find a way to<select id="connection-to"><option value="">Choose a visible record…</option>${options}</select></label><label class="connection-mode">Relationships<select id="connection-mode"><option value="documented">Documented only</option><option value="all">All visible relationships</option></select></label></form>
    <details class="connection-shelf" data-place="saved-threads"><summary>Saved threads <span data-thread-count></span></summary><div data-thread-shelf></div></details><p class="connection-save-status" role="status" aria-live="polite"></p>
    <p class="connection-status" role="status" aria-live="polite"></p><div class="connection-result"></div>
    <footer class="connection-footnote">A path invites further reading. It establishes no new claim between its endpoints. Authorship is never used as a shortcut.</footer></section>`;
  const heading = host.querySelector('.connection-heading');
  const intro = heading.innerHTML;
  heading.addEventListener('click', event => {
    const summary = event.target.closest('.echo-reading summary');
    if (!summary) return;
    // Let the native disclosure open first. Leave restored reading positions alone.
    requestAnimationFrame(() => {
      const note = summary.parentElement;
      if (note?.open) note.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  });
  const suggestions = host.querySelector('.connection-suggestions');
  if (suggestions) host.querySelector('.connection-controls').after(suggestions);
  const source = host.querySelector('#connection-from'), target = host.querySelector('#connection-to'), modeSelect = host.querySelector('#connection-mode');
  source.value = from; target.value = to; modeSelect.value = mode;
  const record = (n, i) => `<a class="connection-record" href="${recordLink(n.id)}"><span class="connection-number" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span><small>${esc(n.kind)} · ${checked(n)}</small><strong>${esc(recordName(n))}</strong>${standingNote(n, byId)}</span><span aria-hidden="true">↗</span></a>`;
  const selection = () => ({from, to, mode});
  function shelf() {
    const items = savedThreads.visible(visible);
    host.querySelector('[data-thread-count]').textContent = String(items.length);
    host.querySelector('[data-thread-shelf]').innerHTML = `<p>${savedThreads.persistent ? 'Kept in this browser. Only threads available in your current layers appear here.' : 'Browser storage is unavailable. Saved threads last while this page stays open.'}</p><ul>${items.map(item => `<li><a href="${esc(connectionHash(item.from, item.to, item.mode))}"><strong>${esc(recordName(byId.get(item.from)))} <span aria-hidden="true">→</span> ${esc(recordName(byId.get(item.to)))}</strong><small>${item.mode === 'all' ? 'All visible relationships' : 'Documented only'}</small></a><button type="button" data-thread-remove="${esc(connectionHash(item.from, item.to, item.mode))}" aria-label="Remove thread from ${esc(recordName(byId.get(item.from)))} to ${esc(recordName(byId.get(item.to)))}">×</button></li>`).join('')}</ul>${items.length ? '' : '<p>No saved threads in these layers. Trace a path and choose “Save thread”.</p>'}${savedThreads.canUndo ? '<button type="button" data-thread-undo>Undo removal</button>' : ''}`;
    const button = host.querySelector('[data-thread-save]');
    if (button) { const saved = savedThreads.has(selection()); button.textContent = saved ? 'Saved thread ✓' : 'Save thread'; button.setAttribute('aria-pressed', String(saved)); }
  }
  function render(commit = false) {
    target.innerHTML = '<option value="">Choose a visible record…</option>' + connectionDestinations(visible, from, {mode}).map(group => `<optgroup label="${esc(group.label)} (${group.records.length})">${group.records.map(({node})=>option(node)).join('')}</optgroup>`).join('');
    target.value = to;
    const path = connectionPath(visible, from, to, { mode });
    const reading = echoReading(path);
    if (reading || heading.querySelector('.echo-reading')) heading.innerHTML = reading || intro;
    const unavailable = (unavailableFrom && !from) || (unavailableTo && !to);
    if (commit && from && to) {
      host.dispatchEvent(new Event('palace-thread-changing', {bubbles:true}));
      try { history.replaceState(history.state, '', connectionHash(from, to, mode)); } catch { /* Explicit thread links remain usable. */ }
    }
    const finish = () => { shelf(); if (commit && from && to) host.dispatchEvent(new Event('palace-thread-changed', {bubbles:true})); };
    const result = host.querySelector('.connection-result');
    host.querySelector('.connection-status').textContent = unavailable ? 'Part of this link is unavailable in the current view.' : !from || !to ? 'Choose two visible records to trace a thread.' : !path ? 'No path in this selection.' : path.steps.length ? `${path.steps.length} ${path.steps.length === 1 ? 'connection' : 'connections'} · ${path.tier === 'documented' ? 'Documented links and containment' : `Includes ${path.tier} relationships`}` : 'One record selected. Choose a different destination to explore its connections.';
    if (!path) {
      result.innerHTML = `<div class="connection-empty"><span aria-hidden="true">◇</span><h3>${unavailable ? 'A thread to pick up again.' : from && to ? 'An open space between ideas.' : 'Where would you like to begin?'}</h3><p>${unavailable ? 'This link includes a record that is not available in this view. It may be hidden by your layers, or the link may be out of date. Check your layers or choose another record above.' : from && to ? 'These records have no connecting path under the current relationship and layer settings. An absent link is not a contradiction.' : 'Only records in your visible layers are available here.'}</p>${unavailable || (from && to) ? '<button type="button" data-connection-layers>Check visible layers</button>' : ''}${from && to && mode !== 'all' && connectionPath(visible, from, to, { mode: 'all' }) ? '<button type="button" data-connection-widen>Explore interpretation & lore</button>' : ''}</div>`;
      result.querySelector('[data-connection-layers]')?.addEventListener('click', event => {
        event.stopPropagation();
        const opener = document.querySelector('#layers-open');
        if (opener?.getAttribute('aria-expanded') !== 'true') opener?.click();
        document.querySelector('#layers-panel input:not(:disabled)')?.focus();
      });
      result.querySelector('[data-connection-widen]')?.addEventListener('click', () => { mode = 'all'; modeSelect.value = mode; render(true); });
      finish(); return;
    }
    const breakdown=connectionBreakdown(path);
    const classes=[['documented','Documented'],['containment','Archive containment'],['comparative','Comparative'],['proposed','Proposed'],['mythic','Mythic']];
    const documentaryAlternative=mode==='all' && path.tier!=='documented' ? connectionPath(visible,from,to,{mode:'documented'}) : null;
    const provenance = path.steps.length ? `<section class="connection-provenance" aria-label="Types of relationships in this path"><p>Relationship types <span>Paths use the fewest steps. Ties favour documented links.</span></p><ul>${classes.filter(([key])=>breakdown[key]).map(([key,label])=>`<li data-tier="${key}"><strong>${breakdown[key]}</strong> ${label}</li>`).join('')}</ul>${documentaryAlternative ? `<div class="connection-alt"><span>A documented-only path is also available · ${documentaryAlternative.steps.length} ${documentaryAlternative.steps.length===1?'hop':'hops'}.</span><button type="button" data-connection-documentary>Use documented-only path</button></div>` : ''}</section>` : '';
    const questions = nearbyQuestions(visible, path);
    const questionCard = ({node, work}) => `<a href="${recordLink(node.id)}"><small>${esc(recordName(work))}</small><strong>${esc(recordName(node))} ↗</strong>${standingNote(node, byId)}</a>`;
    const sharedIdeas = sharedConnectionIdeas(visible, from, to, {mode});
    const shared = sharedIdeas.length ? `<details class="connection-shared" data-place="thread-shared-${esc(from)}-${esc(to)}-${mode}"><summary>Shared methods & concepts <span>${sharedIdeas.length}</span></summary><p>Explicit links within both works. A shared idea does not mean shared conclusions.</p><div class="connection-shared-grid">${sharedIdeas.map(({node,sides})=>`<article><p class="eyebrow">${esc(node.kind)}</p><h3>${esc(recordName(node))}</h3>${sides.map(({work,links})=>`<section><h4>${esc(recordName(work))}</h4><ul>${links.map(({node:entry,relation:r})=>`<li><a href="${esc(connectionHash(entry.id,node.id,mode))}"><strong>${esc(recordName(entry))} <span aria-hidden="true">↗</span></strong><small>${esc(human(r.subtype))} · ${relationRegister(r)==='known'?'documented':esc(relationRegister(r))}</small><span class="connection-shared-direction">${esc(recordName(byId.get(r.from)))} → ${esc(recordName(byId.get(r.to)))}</span></a></li>`).join('')}</ul></section>`).join('')}</article>`).join('')}</div></details>` : '';
    const neighbours = connectionNeighbours(visible, to, { mode, exclude: path.nodes.map(n => n.id) });
    const branchCard = ({ node, links }) => `<a class="connection-branch" href="${esc(connectionHash(to, node.id, mode))}" data-connection-branch="${esc(node.id)}"><small>${esc(node.kind)} · ${links.length} ${links.length === 1 ? 'relationship' : 'relationships'}</small><strong>${esc(recordName(node))}<span aria-hidden="true">↗</span></strong><span class="connection-branch-types">${[...new Set(links.map(({relation:r}) => r.implicit ? 'Archive containment' : `${human(r.subtype)} · ${relationRegister(r) === 'known' ? 'documented' : relationRegister(r)}`))].map(esc).join('<br>')}</span></a>`;
    const overview = `<nav class="connection-overview" aria-label="Path at a glance"><p>PATH AT A GLANCE <span>Select a record to jump to its detail</span></p><ol>${path.nodes.map((n, i) => `<li><button type="button" data-connection-jump="${i}"><span class="connection-map-dot" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span><small>${esc(n.kind)}</small><strong>${esc(recordName(n))}</strong></span></button>${path.steps[i] ? `<span class="connection-map-link ${esc(relationRegister(path.steps[i].relation))}">${path.steps[i].relation.implicit ? 'containment' : esc(human(path.steps[i].relation.subtype))}${path.steps[i].reversed ? ' · reverse' : ''} <span aria-hidden="true">↘</span></span>` : '<span class="connection-map-link">destination</span>'}</li>`).join('')}</ol></nav>`;
    const branches = neighbours.length ? `<section class="connection-branches" aria-labelledby="connection-branches-title"><p class="eyebrow">THE NEXT TURN</p><h3 id="connection-branches-title">Where this could lead.</h3><p>Adjacent records to <strong>${esc(recordName(byId.get(to)))}</strong>, beyond this path. Each opens a new thread from here.</p><div class="connection-branch-grid">${neighbours.slice(0, 3).map(branchCard).join('')}</div>${neighbours.length > 3 ? `<details class="connection-more-branches" data-place="thread-branches-${esc(to)}-${mode}"><summary>Explore ${neighbours.length - 3} more adjacent records</summary><div class="connection-branch-grid">${neighbours.slice(3).map(branchCard).join('')}</div></details>` : ''}</section>` : '';
    result.innerHTML = `<div class="connection-path-heading"><span>YOUR THREAD <small>Shortest available path · ${mode === 'all' ? 'all visible types' : 'documented'}</small></span>${path.steps.length ? `<button type="button" data-thread-save aria-pressed="false">Save thread</button>` : ''}<a data-connection-link href="${esc(connectionHash(from, to, mode))}">Link to this thread ↗</a></div>${provenance}${overview}${shared}<ol class="connection-path">${path.nodes.map((n, i) => {
      const step = path.steps[i], r = step?.relation;
      return `<li data-connection-step="${i}">${record(n, i)}${r ? `<div class="connection-edge ${esc(relationRegister(r))}">${r.implicit ? '<span class="connection-containment">◇ Containment · archive structure</span>' : registerChip(relationRegister(r))}<p class="connection-direction">${esc(recordName(byId.get(r.from)))} <span aria-label="to">→</span> ${esc(recordName(byId.get(r.to)))}</p><p class="connection-type">${esc(human(r.subtype))}${step.reversed ? ' · followed in reverse' : ''}</p>${r.implicit ? '<p class="connection-explanation">A parent record contains this entry. This is an organisational link, not evidence that one idea proves another.</p>' : `<details class="connection-evidence" data-place="thread-edge-${esc(r.id)}"><summary>Read the link & sources <span aria-hidden="true">＋</span></summary>${relationCard(r).replace(`id="${esc(r.id)}"`, `id="connection-${esc(r.id)}"`).replaceAll('data-place="', 'data-place="thread-')}</details>`}</div>` : ''}</li>`;
    }).join('')}</ol>${branches}${questions.length ? `<section class="connection-questions" aria-labelledby="connection-questions-title"><p class="eyebrow">KEEP THE INQUIRY OPEN</p><h3 id="connection-questions-title">Questions to carry forward.</h3><p>Existing questions within the works on this path.</p><div>${questions.slice(0, 4).map(questionCard).join('')}</div>${questions.length > 4 ? `<details class="connection-more-questions" data-place="thread-questions-${esc(from)}-${esc(to)}"><summary>Read ${questions.length - 4} more open questions</summary><div>${questions.slice(4).map(questionCard).join('')}</div></details>` : ''}</section>` : ''}`;
    result.querySelector('[data-connection-documentary]')?.addEventListener('click', () => {
      mode='documented';modeSelect.value=mode;render(true);modeSelect.focus({preventScroll:true});
    });
    finish();
  }
  host.addEventListener('click', event => {
    const anchor = event.target.closest('a[href]');
    const record = anchor && threadRecordFromHref(anchor.getAttribute('href'));
    if (record && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
      host.dispatchEvent(new CustomEvent('palace-follow-thread-record', {bubbles:true, detail:{from,to,mode,record}}));
    }
    const button = event.target.closest('[data-thread-save], [data-thread-remove], [data-thread-undo]');
    if (!button) return;
    let message;
    if (button.hasAttribute('data-thread-save')) {
      if (savedThreads.has(selection())) { savedThreads.remove(connectionHash(from,to,mode)); message = 'Thread removed. Undo is available in Saved threads.'; }
      else message = savedThreads.add(selection(), visible) ? 'Thread saved.' : 'Saved threads is full. Remove a thread before adding another.';
    } else if (button.hasAttribute('data-thread-remove')) { savedThreads.remove(button.dataset.threadRemove); message = 'Thread removed. You can undo this.'; }
    else { savedThreads.undo(); message = 'Thread restored.'; }
    shelf();
    host.querySelector('.connection-save-status').textContent = `${message} ${savedThreads.persistent ? 'Kept in this browser.' : 'For this page only; browser storage is unavailable.'}`;
    if (!button.hasAttribute('data-thread-save')) host.querySelector('.connection-shelf > summary').focus({preventScroll:true});
  });
  host.querySelector('.connection-result').addEventListener('click', event => {
    const button = event.target.closest('[data-connection-jump]');
    if (!button) return;
    const index = Number(button.dataset.connectionJump);
    const step = host.querySelector(`[data-connection-step="${index}"]`);
    if (!step) return;
    step.scrollIntoView({ block: 'start', behavior: 'instant' });
    step.querySelector('.connection-record')?.focus({ preventScroll: true });
  });
  host.querySelector('form').addEventListener('submit', e => e.preventDefault());
  source.addEventListener('change', () => { from = source.value; render(true); });
  target.addEventListener('change', () => { to = target.value; render(true); });
  modeSelect.addEventListener('change', () => { mode = modeSelect.value; render(true); });
  host.querySelector('.connection-swap').addEventListener('click', () => { [from, to] = [to, from]; source.value = from; target.value = to; render(true); });
  host.querySelectorAll('[data-connection-start]').forEach(button => button.addEventListener('click', () => {
    const start = starts.find(s => s.node.id === button.dataset.connectionStart);
    from = start.node.id; to = start.works[0]?.id || ''; mode = 'documented';
    source.value = from; target.value = to; modeSelect.value = mode; render(true);
  }));
  render();
}
