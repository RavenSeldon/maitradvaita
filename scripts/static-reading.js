import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ID, RELATIONS } from '../src/core/vocab.js';
import { recordHref } from '../src/core/room-routes.js';
import { safeProjectUrl } from '../src/core/destinations.js';

const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const human = value => String(value ?? '').replaceAll('_',' ').toLowerCase();
const labels = {work:'Works',artifact:'Artifacts',finding:'Findings',method:'Methods',concept:'Concepts',question:'Open questions',contributor:'People and collaborators',motif:'Symbols and imagined lore'};
const checked = value => value === 'source' ? 'Source checked' : value === 'partial' ? 'Partially checked' : 'Unchecked';
const standing = n => n.acceptedBy ? 'Author acceptance recorded' : n.drafted ? 'Awaiting author acceptance' : 'Author acceptance not recorded';
const recordFile = node => `${node.id}.html`;
const nodeLink = (n,prefix='') => `<a href="${prefix}${esc(recordFile(n))}">${esc(n.title)}</a>`;
const external = (title,url) => {
  const href = safeProjectUrl(url);
  return href ? `<a href="${esc(href)}" rel="noopener noreferrer">${esc(title)} ↗</a>` : esc(title);
};
const localDoc = value => typeof value==='string' && /^docs\/[a-zA-Z0-9._/-]+$/.test(value) && !value.split('/').includes('..') ? value : null;
function sourceLink(source, key, root) {
  if (!source) return esc(key);
  const doc = localDoc(source.url);
  return doc ? `<a href="${esc(root+doc)}">${esc(source.title)}</a>` : external(source.title,source.url);
}
function citationList(cites, sources, root) {
  if (!cites?.length) return '<p>No citations recorded.</p>';
  return `<ul class="plain-citations">${cites.map(c=>`<li><strong>${sourceLink(sources.get(c.source),c.source,root)}</strong>${c.locator ? `<p>${esc(c.locator)}</p>` : ''}<small>${c.checked ? `Check recorded ${esc(c.checked.on)} by ${esc(c.checked.by)}${c.checked.edition ? ' · '+esc(c.checked.edition):''}`:'No source check recorded.'}</small></li>`).join('')}</ul>`;
}
function page(title, body, root, {index=false}={}) {
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#08090e"><title>${esc(title)} · Maitrādvaita reading archive</title><link rel="stylesheet" href="${root}src/app/plain-reading.css"></head>
<body><a class="plain-skip" href="#content">Skip to content</a><header class="plain-header"><a href="${root}index.html#/">Maitrādvaita</a><nav aria-label="Archive navigation">${!index ? '<a href="../index.html">All records</a>' : ''}<a href="${root}index.html#/reading">Interactive Reading Room</a><a href="${root}docs/CANON.md">CANON</a></nav></header>
<main id="content">${body}</main><footer><p>Ben Amuwo · 如實 · 道 · 愛 · 不二</p><p>Static view of the published record. No JavaScript, animation, analytics or account required.</p></footer></body></html>`;
}

// Pure renderer for deterministic checks; does not change any source record.
export function staticReadingPages(data) {
  const byId = new Map(data.nodes.map(n=>[n.id,n]));
  const sources = new Map(data.sources.map(s=>[s.key,s]));
  if (byId.size!==data.nodes.length || data.nodes.some(n=>!ID.test(n.id))) throw new Error('Invalid record ID for static reading archive');
  const sections = Object.keys(labels).map(kind=>({kind,nodes:data.nodes.filter(n=>n.kind===kind)})).filter(s=>s.nodes.length);
  const pages = new Map();
  const indexBody = `<div class="plain-heading"><p class="plain-eyebrow">如實 · THE LIVING ARCHIVE</p><h1>Read the palace.</h1><p>A direct, accessible reading path through all ${data.nodes.length} published records. This view works if the interactive palace cannot initialize.</p><p>Record, interpretation and imagined lore remain distinct. Editorial acceptance does not certify evidence.</p><a href="../data.json" download>Download the public record JSON</a></div>
  <nav class="plain-index-jump" aria-label="Record sections">${sections.map(s=>`<a href="#kind-${s.kind}">${esc(labels[s.kind])} (${s.nodes.length})</a>`).join('')}</nav>
  ${sections.map(s=>`<section id="kind-${s.kind}" class="plain-section"><h2>${esc(labels[s.kind])}</h2><ul class="plain-record-list">${s.nodes.map(n=>`<li>${nodeLink(n,'records/')}<small>${esc(n.kind==='motif'?'Imagined lore · not evidence':checked(n.verification))} · ${esc(standing(n))}</small></li>`).join('')}</ul></section>`).join('')}`;
  pages.set('index.html',page('Read the palace',indexBody,'../',{index:true}));
  for (const n of data.nodes) {
    const parent=byId.get(n.parent), children=data.nodes.filter(child=>child.parent===n.id);
    const relationships=data.relations.filter(r=>r.from===n.id||r.to===n.id).filter(r=>byId.has(r.from)&&byId.has(r.to));
    const myth=n.kind==='motif';
    const meta = `<p class="plain-meta">${esc(labels[n.kind]||n.kind)} · ${esc(human(n.status))} · ${esc(checked(n.verification))} · ${esc(standing(n))}</p>`;
    const dates = n.time && n.time.datePrecision!=='unknown' ? `<p>Date: ${esc(n.time.publishedAt || n.time.createdAt || 'not recorded')} (${esc(n.time.datePrecision)})</p>` : '<p>Date not established.</p>';
    const canon= n.canonicalUrl && safeProjectUrl(n.canonicalUrl) ? `<p>${external('Open the original work',n.canonicalUrl)}</p>` : '';
    const body = `<article><div class="plain-heading">${parent?`<p>Contained in ${nodeLink(parent)}</p>`:''}<h1>${esc(n.title)}</h1>${meta}
      ${myth?'<p class="plain-notice">Imagined lore · symbolic, not evidence.</p>':''}
      ${n.kind==='contributor' && n.as==='ai'?'<p class="plain-notice">AI collaborator.</p>':''}
      ${n.summary?`<p class="plain-summary">${esc(n.summary)}</p>`:''}
      ${n.scope?`<h2>Scope and limitations</h2><p>${esc(n.scope)}</p>`:''}
      ${n.statusNote?`<p>${esc(n.statusNote)}</p>`:''}${dates}${canon}
      <p><a href="../../index.html${esc(recordHref(n.id))}">Open the interactive chamber ↗</a></p></div>
      ${myth && n.lore?.length?`<section class="plain-section"><h2>Imagined lore</h2>${n.lore.map(line=>`<p>${esc(line)}</p>`).join('')}${n.epigraph?`<blockquote><p>${esc(n.epigraph.text)}</p><cite>${sourceLink(sources.get(n.epigraph.source),n.epigraph.source,'../../')} · ${esc(n.epigraph.locator)}</cite></blockquote>`:''}</section>`:''}
      <section class="plain-section"><h2>Sources and provenance</h2>${citationList(n.cites,sources,'../../')}
      ${n.basis?`<p>Recorded basis: ${esc(human(n.basis.type))} · ${sourceLink(sources.get(n.basis.source),n.basis.source,'../../')}</p>`:''}
      ${n.drafted?`<p>Drafted by ${esc(byId.get(n.drafted)?.title||n.drafted)}. ${esc(standing(n))}.${n.acceptedBy?` Accepted by ${esc(byId.get(n.acceptedBy.who)?.title||n.acceptedBy.who)} on ${esc(n.acceptedBy.on)}.`:''}</p>`:''}
      <p>These verification labels are inherited from the published data, not newly certified.</p></section>
      ${n.resources?.length?`<section class="plain-section"><h2>Recorded resources</h2><ul class="plain-citations">${n.resources.map(r=>`<li>${external(r.title,r.url)}${r.group?`<small>${esc(r.group)}</small>`:''}${r.note?`<p>${esc(r.note)}</p>`:''}<small>Recorded source: ${sourceLink(sources.get(r.source),r.source,'../../')}</small></li>`).join('')}</ul></section>`:''}
      ${children.length?`<section class="plain-section"><h2>Contained records</h2><ul>${children.map(child=>`<li>${nodeLink(child)}</li>`).join('')}</ul></section>`:''}
      ${relationships.length?`<section class="plain-section"><h2>Recorded relationships</h2><p>A relationship retains its recorded type. A path is not proof. Contribution links describe provenance, not semantic affinity.</p><ul class="plain-relationships">${relationships.map(r=>{
        const other=byId.get(r.from===n.id?r.to:r.from);
        return `<li>${nodeLink(other)} <small>${esc(r.from===n.id?'Outgoing':'Incoming')} · ${esc(human(r.family))} · ${esc(human(r.subtype))} · ${esc(RELATIONS[r.family]?.tier||'unclassified')} · ${esc(checked(r.verification))} · ${esc(standing(r))}</small>${r.note?`<p>${esc(r.note)}</p>`:''}${r.caveat?`<p>Caveat: ${esc(r.caveat)}</p>`:''}<details><summary>Relationship provenance</summary>${citationList(r.cites,sources,'../../')}</details></li>`;
      }).join('')}</ul></section>`:''}
      <section class="plain-section"><h2>Continue reading</h2><p><a href="../index.html">Return to all records</a></p></section></article>`;
    pages.set(`records/${recordFile(n)}`,page(n.title,body,'../../'));
  }
  return pages;
}

export async function writeStaticReadingArchive(out,data) {
  const pages=staticReadingPages(data);
  const dir=join(out,'reading');
  await mkdir(join(dir,'records'),{recursive:true});
  for(const [path,html] of pages) await writeFile(join(dir,path),html);
  return pages.size;
}
