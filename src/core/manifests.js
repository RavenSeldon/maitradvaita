// Manifests: how the temple grows without touching the engine (Article VII).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GRAMMARS } from './vocab.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'manifests');
export const readManifest = (name) => JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));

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
