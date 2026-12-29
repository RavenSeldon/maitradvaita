import { moonWalk, moonPanel, mountMoon } from './dark-moon.js';
import { recordHref } from '../core/room-routes.js';
import { relTier } from '../core/graph.js';
import { projectFor } from './workspace-model.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const name = node => node.id === 'maitradvaita' ? 'The mind palace' : node.title;
const roomLabels = {systems:'Project systems',chambers:'Project systems',realm:'Realm',node:'Record',chamber:'Chamber',strata:'Four planes',reading:'Reading room',about:'The philosophy',expansions:'Expansions',symbols:'Living principles',tongues:'Tongues'};
const passages = [
  {id:'motif-nirvana', tone:'red', label:'Cyberhalla', note:'Enter the hall'},
  {id:'motif-still-point', tone:'still', label:'The still point', note:'Read the motif'},
  {id:'motif-manjushri', tone:'blade', label:'Mañjuśrī’s blade', note:'Read the motif'},
  {id:'motif-stillpoint-dojo', tone:'dojo', label:'Cyberwakanda · Stillpoint Dojo', note:'Practise in the dojo'}
];
const ranks = {documented:0, comparative:1, proposed:2, mythic:3};

// The active view is the ONLY source of records or relationships. An editorial
// passage is a navigation choice, never an asserted relationship.
export function interiorGuide(visible, screen, id = '') {
  if (!Object.hasOwn(roomLabels, screen)) return null;
  const byId = new Map(visible.nodes.map(n => [n.id,n]));
  const selected = byId.get(id);
  const root = selected && projectFor(visible,id);
  const links = [];
  const add = (link) => { if (!links.some(l => l.href === link.href)) links.push(link); };
  if (selected && root && root.id !== id) add({label:'Return to project', href:recordHref(root.id)});
  if (selected && selected.kind !== 'contributor' && screen !== 'strata') add({label:'View in the planes', href:'#/strata/'+encodeURIComponent(id)});
  if (selected && selected.kind !== 'contributor' && screen !== 'reading' && (visible.layers?.has('relation') ?? true)) add({label:'Trace connections', href:'#/reading/'+encodeURIComponent(id)});
  if (screen !== 'reading') add({label:'Reading room', href:'#/reading'});
  if (!['systems','chambers'].includes(screen)) add({label:'Project systems',href:'#/systems'});
  if (screen !== 'strata') add({label:'Four planes',href:'#/strata'});
  const related = [];
  const seen = new Set();
  // Prefer the stronger *recorded* links; do not manufacture a semantic edge.
  for (const rel of [...visible.relations].sort((a,b) => (ranks[relTier(a)] ?? 9)-(ranks[relTier(b)] ?? 9) || a.id.localeCompare(b.id))) {
    if (!selected || rel.family === 'CONTRIBUTION' || ![rel.from,rel.to].includes(id)) continue;
    const targetId = rel.from === id ? rel.to : rel.from;
    const target = byId.get(targetId);
    if (!target || targetId === id || seen.has(targetId) || target.kind === 'contributor') continue;
    seen.add(targetId);
    related.push({label:name(target),href:recordHref(targetId),tier:relTier(rel),relation:String(rel.subtype||rel.family).replaceAll('_',' ')});
    if (related.length === 4) break;
  }
  return {
    walk: moonWalk(byId,id),
    feature: byId.has('seventh-seat') && id !== 'seventh-seat'
      ? {label:name(byId.get('seventh-seat')),href:recordHref('seventh-seat')} : null,
    location: selected ? name(selected) : roomLabels[screen],
    compactLocation: selected && name(selected).length > 9 ? roomLabels[screen] : '',
    tone: passages.find(p=>p.id===selected?.id)?.tone || (selected?.id==='stillpoint' ? 'still' : 'red'),
    links: links.slice(0,3),
    related,
    passages: passages.filter(p=>byId.has(p.id) && p.id!==id).map(p=>({...p,href:recordHref(p.id)})),
  };
}

export function guideMarkup(guide) {
  if (!guide) return '';
  const link = l => `<a href="${esc(l.href)}">${esc(l.label)} <span aria-hidden="true">↗</span></a>`;
  return `<nav class="interior-guide interior-tone-${esc(guide.tone)}" aria-label="Interior wayfinder">
    <div class="guide-bar">
      <div class="guide-location">${guide.walk.length>1 ? '<button type="button" class="moon-trigger" aria-label="Explore under the Dark Moon" title="Explore under the Dark Moon" aria-controls="moon-explore"></button>' : '<span class="guide-red-light" aria-hidden="true"></span>'}<strong title="${esc(guide.location)}">${guide.compactLocation ? `<span class="guide-full-name">${esc(guide.location)}</span><span class="guide-short-name">${esc(guide.compactLocation)}</span>` : esc(guide.location)}</strong></div>
      <button class="guide-clock" type="button" lang="en" translate="no" title="NENOCLOCK · Switch time zone">
        <span>Local</span><time data-clock-mirror="0" aria-live="off">—:—:—</time><b aria-hidden="true">⇄</b>
      </button>
      <div class="guide-direct">${guide.links.map(link).join('')}</div>
      <div class="guide-quick"><button type="button" data-guide-read aria-label="Read this page">Read <span aria-hidden="true">↓</span></button></div>
    </div>
    <details id="moon-explore" class="guide-details" data-place="interior-guide"><summary>Explore</summary><div class="guide-content">
      ${guide.walk.length>1 ? moonPanel : ''}
      <div class="guide-shortcuts">${guide.links.map(link).join('')}</div>
      ${guide.feature ? `<a class="guide-feature" href="${esc(guide.feature.href)}"><span>Featured work</span><strong>${esc(guide.feature.label)} ↗</strong></a>` : ''}
      ${guide.related.length ? `<section aria-label="Recorded connections"><h2>Follow a recorded thread</h2><ul class="guide-related">${guide.related.map(l=>`<li><a href="${esc(l.href)}"><strong>${esc(l.label)}</strong><small>${esc(l.tier)} · ${esc(l.relation)}</small></a></li>`).join('')}</ul><p>Connections retain their recorded type; a path is not proof.</p></section>` : ''}
      ${guide.passages.length ? `<section aria-label="Atmosphere and practice"><h2>Passages of the palace</h2><div class="guide-passages">${guide.passages.map(p=>`<a class="guide-passage guide-${p.tone}" href="${esc(p.href)}"><span class="guide-symbol" aria-hidden="true"></span><span><strong>${esc(p.label)}</strong><small>${esc(p.note)}</small></span><span aria-hidden="true">↗</span></a>`).join('')}</div><p>Editorial doorways, not evidence of a relationship.</p></section>` : ''}
      <a class="guide-plain" href="./reading/index.html">Plain reading archive <span>Every record · no JavaScript required</span></a>
    </div></details>
  </nav>`;
}

export function mountInteriorGuide(main, visible, screen, id) {
  if (!main) return;
  main.querySelector('.interior-guide')?.remove();
  const guide = interiorGuide(visible,screen,id);
  const markup = guideMarkup(guide);
  if (!markup) return;
  // A focused connection workspace and live training floor keep their controls
  // in the first viewport. The guide is still reachable at the end.
  const focused = (screen==='reading' && !!id) || id==='motif-stillpoint-dojo';
  main.insertAdjacentHTML(focused?'beforeend':'afterbegin',markup);
  const partner = id === 'motif-manjushri' ? 'motif-honest-mirror'
    : id === 'motif-honest-mirror' ? 'motif-manjushri' : null;
  const verse = partner && main.querySelector('.lore-verse');
  if (verse && visible.nodes.some(n => n.id === partner) && visible.relations.some(r =>
    r.family === 'MOTIF' && r.subtype === 'symbolic_echo' &&
    ((r.from === id && r.to === partner) || (r.to === id && r.from === partner)))) {
    const other = visible.nodes.find(n => n.id === partner);
    verse.insertAdjacentHTML('afterend', `<a class="echo-door" href="#/reading/${id}/${partner}/all">
      <span aria-hidden="true" lang="zh-Hant">${esc(other.glyph?.text)}</span>
      <span><small>Read together · symbolic echo</small>${esc(name(other))}</span> <span aria-hidden="true">↗</span></a>`);
  }
  const nav = main.querySelector('.interior-guide');
  mountMoon(nav, guide.walk);
  // Reading already has a full clock. Other rooms supply just the compact display.
  const clock = nav.querySelector('.guide-clock');
  if (!main.querySelector('[data-nenoclock]')) clock.setAttribute('data-nenoclock', '');
  // The dojo breadcrumb disappears during a bout. Its clock sleeps offscreen.
  main.querySelector('.dojo-breadcrumb a')?.after(clock);
  nav.querySelector('[data-guide-read]').addEventListener('click',()=>{
    const target = main.querySelector('h1') || [...main.children].find(el=>el!==nav);
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.tabIndex=-1;
    target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
  });
}

// This is a best-effort escape hatch once the existing JS module starts. If
// scripts are blocked before bootstrap, the independent /reading/ URL still
// works directly. Keep the frozen home shell and initial home design unchanged.
export function mountInteriorLoadingFallback(main, hash) {
  if (!main || !hash || hash==='#/' || hash==='#' || !main.querySelector('.loading') || main.querySelector('.interior-loading-fallback')) return;
  main.insertAdjacentHTML('beforeend','<p class="interior-loading-fallback"><a href="./reading/index.html">Open the plain reading archive</a> if the interactive interior cannot load.</p>');
}
