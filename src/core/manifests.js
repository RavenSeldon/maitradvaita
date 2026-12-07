// Manifests: how the temple grows without touching the engine (Article VII).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRAMMARS, ID } from './vocab.js';
import { safeProjectUrl } from './destinations.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'manifests');
export const readManifest = (name) => JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));

// A deep chamber's rooms are records inside its own work, never nested in one
// another; passages are navigation (titled HTTPS doors with a registered source).
function validateRooms(c, { nodes = [], sources = [] }) {
  const errors = [], byId = new Map(nodes.map(n => [n.id, n])), registry = new Set(sources.map(s => s.key));
  const workOf = id => { const seen = new Set(); let n = byId.get(id); while (n && n.kind !== 'work' && !seen.has(n.id)) { seen.add(n.id); n = byId.get(n.parent); } return n?.kind === 'work' ? n.id : null; };
  if (!Array.isArray(c.rooms) || !c.rooms.length) return [`chamber ${c.id}: a deep chamber names its rooms`];
  if (c.grammar === 'triad' && c.rooms.length !== 3) errors.push(`chamber ${c.id}: a triad has exactly three rooms`);
  const ids = new Set(), roomNodes = new Set(c.rooms.map(r => r.node));
  for (const r of c.rooms) {
    const at = `chamber ${c.id} room ${r.id ?? '?'}`;
    if (!ID.test(r.id ?? '') || ids.has(r.id)) errors.push(`${at}: needs a unique stable id`); ids.add(r.id);
    if (!r.label) errors.push(`${at}: needs a label`);
    const node = byId.get(r.node);
    if (!node || node.kind === 'work' || workOf(r.node) !== c.work) { errors.push(`${at}: node "${r.node}" must be a record inside ${c.work}`); continue; }
    for (let p = byId.get(node.parent), seen = new Set(); p && !seen.has(p.id); seen.add(p.id), p = byId.get(p.parent))
      if (roomNodes.has(p.id)) errors.push(`${at}: rooms do not nest inside other rooms`);
    if (r.passages !== undefined) {
      const p = r.passages;
      if (!registry.has(p?.source) || !p.locator || !Array.isArray(p.items) || !p.items.length) errors.push(`${at}: passages need a registered source, a locator and items`);
      const urls = new Set();
      for (const item of p?.items || []) {
        const url = safeProjectUrl(item?.url);
        if (!url || !item.title) errors.push(`${at}: each passage needs a title and a safe HTTPS URL`);
        if (urls.has(url)) errors.push(`${at}: duplicate passage ${url}`); urls.add(url);
      }
    }
  }
  return errors;
}

export function validateManifests(data, { chambers = readManifest('chambers'), music = readManifest('music') } = {}) {
  const errors = [];
  const works = new Set(data.nodes.filter((n) => n.kind === 'work').map((n) => n.id));
  const seen = new Set();
  for (const c of chambers.chambers) {
    if (seen.has(c.id)) errors.push(`chamber ${c.id}: duplicate`); seen.add(c.id);
    if (!works.has(c.work)) errors.push(`chamber ${c.id}: work "${c.work}" does not exist`);
    if (!GRAMMARS.includes(c.grammar)) errors.push(`chamber ${c.id}: unknown grammar "${c.grammar}"`);
    if (!['landmark', 'planned', 'deep'].includes(c.depth)) errors.push(`chamber ${c.id}: depth is landmark | planned | deep`);
    if (c.grammar === 'custom' && !c.module) errors.push(`chamber ${c.id}: a custom grammar names its module`);
    if (!c.reason) errors.push(`chamber ${c.id}: record why this grammar fits the work (reason)`);
    if (c.depth === 'deep') errors.push(...validateRooms(c, data));
    else if (c.rooms !== undefined) errors.push(`chamber ${c.id}: only a deep chamber has rooms`);
  }
  for (const w of works) if (!seen.has(w)) errors.push(`work ${w}: has no chamber entry (add one with depth "landmark")`);
  const ids = new Set();
  for (const t of music.tracks) {
    if (ids.has(t.id)) errors.push(`track ${t.id}: duplicate`); ids.add(t.id);
    for (const f of ['id', 'title', 'artist', 'src', 'licence']) if (!t[f]) errors.push(`track ${t.id ?? '?'}: ${f} is required`);
    if (t.src && /^https?:/.test(t.src)) errors.push(`track ${t.id}: host audio with the site (public/audio), not remotely`);
    if (t.gain != null && !(t.gain >= 0 && t.gain <= 1)) errors.push(`track ${t.id}: gain is 0–1`);
    for (const r of t.regions ?? []) if (r !== 'field' && !seen.has(r)) errors.push(`track ${t.id}: region "${r}" is not a chamber`);
  }
  if (music.defaults?.autoplay) errors.push('music: autoplay must be false (silence is the default)');
  return { errors };
}
