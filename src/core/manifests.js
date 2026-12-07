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

// A chamber theme is a few tokens borrowed from the work's own site, layered on
// the palace's look. It never recolours the line grammar or the registers.
export const THEME_TOKENS = ['accent', 'panel', 'line'], THEME_MOTIFS = ['title-dot', 'chapter-rule'];
const hex = v => /^#[0-9a-f]{6}$/i.test(v ?? '');
const luminance = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
export const PALACE_NIGHT = '#08090d';
function validateTheme(c, { sources = [] }) {
  const t = c.theme, at = `chamber ${c.id} theme`, errors = [];
  if (!sources.some(s => s.key === t?.source) || !t.locator) errors.push(`${at}: cite the work's own site (a registered source and a locator)`);
  for (const k of Object.keys(t || {})) if (![...THEME_TOKENS, 'source', 'locator', 'motifs', 'note'].includes(k)) errors.push(`${at}: unknown key "${k}"`);
  for (const k of THEME_TOKENS) if (t?.[k] !== undefined && !hex(t[k])) errors.push(`${at}: ${k} must be a #rrggbb colour`);
  for (const m of t?.motifs || []) if (!THEME_MOTIFS.includes(m)) errors.push(`${at}: unknown motif "${m}"`);
  // The accent carries text: WCAG AA (4.5:1) on the palace night and on its own panel.
  if (hex(t?.accent)) for (const bg of [PALACE_NIGHT, t.panel].filter(hex)) if (contrast(t.accent, bg) < 4.5) errors.push(`${at}: accent ${t.accent} is below 4.5:1 on ${bg}`);
  if (hex(t?.panel) && contrast(t.panel, PALACE_NIGHT) > 1.6) errors.push(`${at}: panel must stay a night tone (contrast with the night ≤ 1.6)`);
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
    if (c.theme !== undefined) errors.push(...validateTheme(c, data));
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
