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
// Shared neighbours sit in their own upper rows; position does not imply a new edge.
// Room to breathe is the rule (Ben's vow): rows sit at least ROOM.row apart, a row
// holds only as many stars as their labels allow, and each label's width (in
// characters) comes from the space its star is given, so no label meets another.
export const ROOM = Object.freeze({ left: 40, right: 720, top: 44, bottom: 300, root: 404, row: 84, maxRow: 124, minChars: 11, maxChars: 24, char: 6.8, gap: 20 });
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
  const descendants = system.nodes.filter(n => system.memberIds.has(n.id) && n.id !== root.id);
  const neighbors = system.nodes.filter(n => !system.memberIds.has(n.id));
  points.set(root.id, { x: 380, y: descendants.length || system.nodes.length > 1 ? (root.kind === 'work' ? ROOM.root : ROOM.root + 14) : 270, w: 25 });
  // Prefer rows roomy enough for ~16-character labels; fall back to the tightest
  // legal rows only when the stage cannot hold that many.
  const fit = chars => Math.max(1, Math.floor((ROOM.right - ROOM.left) / (chars * ROOM.char + ROOM.gap)));
  const levels = Math.max(0, ...descendants.map(depth));
  const plan = capacity => {
    const split = list => { const rows = Math.ceil(list.length / capacity), per = Math.ceil(list.length / rows) || 1; return Array.from({ length: rows }, (_, i) => list.slice(i * per, (i + 1) * per)); };
    const bands = [];
    for (let level = 1; level <= levels; level++) bands.push(...split(descendants.filter(n => depth(n) === level)));
    return { bands, split, count: bands.length + (neighbors.length ? split(neighbors).length : 0) };
  };
  const maxBands = Math.floor((ROOM.bottom - ROOM.top) / ROOM.row) + 1;
  const roomy = plan(fit(16)), { bands, split, count } = roomy.count <= maxBands ? roomy : plan(fit(ROOM.minChars));
  if (!count) return points;
  const gap = count > 1 ? Math.min(ROOM.maxRow, (ROOM.bottom - ROOM.top) / (count - 1)) : 0;
  const yOf = i => Math.round(count === 1 ? Math.max(ROOM.top, ROOM.bottom - 30) : ROOM.bottom - i * gap);
  const place = (row, y, sag = 0) => {
    const cell = (ROOM.right - ROOM.left) / row.length;
    const w = Math.max(ROOM.minChars - 2, Math.min(ROOM.maxChars, Math.floor((cell - ROOM.gap) / ROOM.char)));
    row.forEach((n, i) => {
      const x = ROOM.left + cell * (i + .5), t = (x - 380) / ((ROOM.right - ROOM.left) / 2);
      points.set(n.id, { x: Math.round(x), y: Math.round(y - sag * (1 - t * t)), w });
    });
  };
  // The row nearest the work arches like a canopy, so the trunk's branches fan
  // out beneath it instead of running through its labels.
  const canopy = count === 1 ? 50 : Math.max(0, Math.min(40, gap - 110));
  bands.forEach((row, i) => place(row, yOf(i), i === 0 ? canopy : 0));
  // Neighbours stand above whatever they connect to, so their branches rise
  // instead of crossing the tree.
  const anchor = n => { const xs = system.edges.filter(e => e.from === n.id || e.to === n.id).map(e => points.get(e.from === n.id ? e.to : e.from)?.x).filter(x => x !== undefined); return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 380; };
  const ordered = [...neighbors].sort((a, b) => anchor(a) - anchor(b));
  split(ordered).forEach((row, i) => place(row, yOf(bands.length + i)));
  return points;
}

// Match common unaccented input while preserving the recorded spelling on screen.
export const searchKey = text => text.toLowerCase().normalize('NFD').replace(/(\p{Script=Latin})\p{M}+/gu, '$1').replace(/[’‘]/g, "'").trim();

export function readingCollection(visible, { query = '', kind = 'all' } = {}) {
  const q = searchKey(query);
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const matches = n => searchKey([n.id, n.title, n.summary, n.kind, n.system, n.scope, n.note, ...(Array.isArray(n.lore) ? n.lore : []), n.glyph?.text, n.glyph?.gloss].join(' ')).includes(q);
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
    return searchKey([r.id, r.family, r.subtype, r.note, r.caveat, byId.get(r.from)?.title, byId.get(r.to)?.title].join(' ').replaceAll('_', ' ')).includes(q.replaceAll('_', ' '));
  });
  return { nodes, grouped, shared, relations };
}
