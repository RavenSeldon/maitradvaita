#!/usr/bin/env node
// Re-check the citations a deep chamber rests on against the live public editions.
// For every checked citation in a deep chamber's grove (its records, the relations
// touching them, and the shared ideas they walk), fetch the recorded edition and
// confirm the recorded note appears in it. Needs network; not part of npm test.
//   node scripts/check-chamber-citations.mjs [--chamber <work-id>]
// A pass confirms that the quoted text is present in the edition. It does not
// re-judge the claim, and it is not author acceptance.
import { loadData } from '../src/core/load.js';
import { readManifest } from '../src/core/manifests.js';
import { buildGraph, view } from '../src/core/graph.js';
import { chamberModel } from '../src/app/chamber-model.js';

const only = process.argv.includes('--chamber') ? process.argv[process.argv.indexOf('--chamber') + 1] : null;
const data = loadData();
const visible = view(buildGraph(data), { layers: new Set(['record', 'relation', 'interpretation', 'myth']) });
const chambers = readManifest('chambers').chambers.filter(c => c.depth === 'deep' && (!only || c.work === only));

const entities = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&#x27;': "'", '&rsquo;': "'", '&lsquo;': "'", '&ldquo;': '"', '&rdquo;': '"', '&nbsp;': ' ', '&mdash;': '—', '&ndash;': '–' };
export function normalise(text) {
  return String(text)
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/&[#a-z0-9]+;/gi, e => entities[e.toLowerCase()] ?? ' ')
    .replace(/[*_`]/g, '').replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ').replace(/ ([.,;:!?)])/g, '$1').trim().toLowerCase();
}
const rawUrl = url => url.replace(/^https:\/\/github\.com\/([^/]+\/[^/]+)\/blob\/(.+)$/, 'https://raw.githubusercontent.com/$1/$2');
const cache = new Map();
async function edition(url) {
  if (!cache.has(url)) cache.set(url, fetch(rawUrl(url), { redirect: 'follow' }).then(async r => r.ok ? normalise(await r.text()) : Promise.reject(new Error(`HTTP ${r.status}`))));
  return cache.get(url);
}

let failures = 0, checked = 0;
for (const chamber of chambers) {
  const model = chamberModel(visible, chamber);
  const claims = new Map();
  for (const n of visible.nodes) if (model.grove.has(n.id)) claims.set(n.id, n);
  for (const s of model.shared) claims.set(s.node.id, s.node);
  for (const r of visible.relations) if (model.grove.has(r.from) || model.grove.has(r.to)) claims.set(r.id, r);
  console.log(`\n${chamber.id} · ${claims.size} claims`);
  for (const c of claims.values()) for (const cite of c.cites || []) {
    if (!cite.checked || !/^https:\/\//.test(cite.checked.edition || '')) continue;
    checked++;
    try {
      const text = await edition(cite.checked.edition);
      if (text.includes(normalise(cite.checked.note))) continue;
      failures++; console.log(`  ✗ ${c.id} · ${cite.locator}: note not found verbatim in ${cite.checked.edition}\n      “${cite.checked.note}”`);
    } catch (error) { failures++; console.log(`  ✗ ${c.id}: ${cite.checked.edition} could not be read (${error.message})`); }
  }
}
console.log(`\n${checked - failures}/${checked} checked citations found verbatim in their recorded editions.`);
process.exit(failures ? 1 : 0);
