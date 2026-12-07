import { realms, realmFor, realmWorks } from './realms.js';
import { localSystem, projectFor } from './workspace-model.js';

export function systemsSelection(visible, requested = 'research', containment = true) {
  const root = projectFor(visible, requested);
  const realm = realms.find(r => r.id === requested) || (root ? realmFor(root.id) : realms[0]);
  const works = realmWorks(realm, visible);
  const selected = root || works[0] || null;
  return { realm, works, selected, system: selected ? localSystem(visible, selected.id, { containment }) : null };
}

// A dense system folds before it is drawn: the project, its direct records, and
// the path down to the selected record stay; deeper records are counted, not
// drawn, and only neighbours of what is drawn remain. Signal over noise.
export const FOLD_AT = 8;
export function foldSystem(system, selected = null) {
  if (!system?.root) return system;
  const byId = new Map(system.nodes.map(n => [n.id, n]));
  const members = [...system.memberIds].filter(id => id !== system.root.id);
  if (members.length <= FOLD_AT) return system;
  const keep = new Set([system.root.id]);
  for (const id of members) if (byId.get(id)?.parent === system.root.id) keep.add(id);
  if (selected && system.memberIds.has(selected)) {
    let n = byId.get(selected); const seen = new Set();
    while (n && !seen.has(n.id)) { keep.add(n.id); seen.add(n.id); n = byId.get(n.parent); }
    const focus = byId.get(selected);
    // The selected record's own clearing: its siblings and children.
    for (const id of members) { const p = byId.get(id)?.parent; if (p === selected || (focus?.parent && focus.parent !== system.root.id && p === focus.parent)) keep.add(id); }
  }
  const folded = new Map();
  for (const id of members) {
    if (keep.has(id)) continue;
    let n = byId.get(byId.get(id)?.parent); const seen = new Set();
    while (n && !keep.has(n.id) && !seen.has(n.id)) { seen.add(n.id); n = byId.get(n.parent); }
    if (n) folded.set(n.id, (folded.get(n.id) || 0) + 1);
  }
  const memberIds = new Set([...system.memberIds].filter(id => keep.has(id)));
  // Focused on a record inside a room: only that clearing reaches outward.
  const focus = selected && selected !== system.root.id && system.memberIds.has(selected)
    ? new Set([...keep].filter(id => id === selected || byId.get(id)?.parent === selected || (byId.get(selected)?.parent !== system.root.id && byId.get(id)?.parent === byId.get(selected)?.parent)))
    : null;
  const outward = e => !system.memberIds.has(e.from) || !system.memberIds.has(e.to);
  const edges = system.edges.filter(e => (keep.has(e.from) || !system.memberIds.has(e.from)) && (keep.has(e.to) || !system.memberIds.has(e.to)) && (keep.has(e.from) || keep.has(e.to)) &&
    (!focus || !outward(e) || focus.has(e.from) || focus.has(e.to)));
  const ids = new Set(keep); for (const e of edges) { ids.add(e.from); ids.add(e.to); }
  return { ...system, nodes: system.nodes.filter(n => ids.has(n.id)), edges, memberIds, folded };
}

// A branching constellation, derived only from the active project's hierarchy.
// Shared neighbors have their own upper rows; position does not imply a new edge.
// Each point carries a label width (in characters) so labels never collide.
export function constellationLayout(system) {
  const points = new Map();
  if (!system?.root) return points;
  const root = system.root, byId = new Map(system.nodes.map(n => [n.id, n]));
  const depth = n => {
    let level = 0, cursor = n, seen = new Set();
    while (cursor && cursor.id !== root.id && !seen.has(cursor.id)) {
      seen.add(cursor.id); cursor = byId.get(cursor.parent); level++;
    }
    return level;
  };
  const chars = spacing => Math.max(10, Math.min(25, Math.floor(spacing / 7.2)));
  const descendants = system.nodes.filter(n => system.memberIds.has(n.id) && n.id !== root.id);
  const neighbors = system.nodes.filter(n => !system.memberIds.has(n.id));
  const levels = Math.max(1, ...descendants.map(depth));
  // Give project emblems and two-line titles a little space below the branches.
  points.set(root.id, { x: 380, y: descendants.length || system.nodes.length > 1 ? (root.kind === 'work' ? 338 : 352) : 235, w: 25 });
  // Neighbours: one row up to five, otherwise two (three past ten), staggered within a row.
  const rows = neighbors.length <= 5 ? 1 : neighbors.length <= 10 ? 2 : 3, perRow = Math.ceil(neighbors.length / rows) || 1;
  const gap = Math.min(66, 150 / rows);
  neighbors.forEach((n, i) => {
    const row = Math.floor(i / perRow), inRow = Math.min(perRow, neighbors.length - row * perRow), col = i % perRow;
    const spacing = 640 / (inRow + 1), stagger = inRow > 3;
    points.set(n.id, { x: Math.round(60 + (col + 1) * spacing), y: Math.round(48 + row * gap + (stagger && col % 2 ? gap * .36 : 0)), w: chars(spacing * (stagger ? 1.7 : 1)) });
  });
  const top = neighbors.length ? Math.round(48 + rows * gap + (perRow > 3 ? gap * .45 : 12)) : 70, bottom = 262;
  for (let level = 1; level <= levels; level++) {
    const row = descendants.filter(n => depth(n) === level);
    const spacing = 580 / (row.length + 1), stagger = row.length > 3;
    const y = levels === 1 ? Math.min(bottom - 6, Math.max(top, (top + bottom) / 2 + 20)) : bottom - (level - 1) / (levels - 0.5) * Math.max(70, bottom - top);
    row.forEach((n, i) => points.set(n.id, { x: Math.round(90 + (i + 1) * spacing), y: Math.round(y + (stagger ? (i % 2 ? -22 : 18) : 0)), w: chars(spacing * (stagger ? 1.7 : 1)) }));
  }
  return points;
}

export function readingCollection(visible, { query = '', kind = 'all' } = {}) {
  const q = query.toLocaleLowerCase().trim();
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const matches = n => [n.id, n.title, n.summary, n.kind, n.system, n.scope, n.note, ...(Array.isArray(n.lore) ? n.lore : []), n.glyph?.text, n.glyph?.gloss].join(' ').toLocaleLowerCase().includes(q);
  const nodes = visible.nodes.filter(n => (kind === 'all' || n.kind === kind) && matches(n));
  const ids = new Set(nodes.map(n => n.id));
  const grouped = realms.map(realm => {
    const works = realmWorks(realm, visible);
    const branches = works.map(work => {
      const children = nodes.filter(n => n.id !== work.id && projectFor(visible, n.id)?.id === work.id);
      return { work, matched: ids.has(work.id), children };
    }).filter(branch => branch.matched || branch.children.length);
    return { realm, branches, count: branches.reduce((sum, b) => sum + Number(b.matched) + b.children.length, 0) };
  });
  const shared = nodes.filter(n => !projectFor(visible, n.id));
  const relations = visible.relations.filter(r => {
    if (kind !== 'all' && !ids.has(r.from) && !ids.has(r.to)) return false;
    return [r.id, r.family, r.subtype, r.note, r.caveat, byId.get(r.from)?.title, byId.get(r.to)?.title].join(' ').replaceAll('_', ' ').toLocaleLowerCase().includes(q.replaceAll('_', ' '));
  });
  return { nodes, grouped, shared, relations };
}
