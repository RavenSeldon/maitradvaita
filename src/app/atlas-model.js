import { realms, realmFor, realmWorks } from './realms.js';
import { localSystem, projectFor } from './workspace-model.js';

export function systemsSelection(visible, requested = 'research', containment = true) {
  const root = projectFor(visible, requested);
  const realm = realms.find(r => r.id === requested) || (root ? realmFor(root.id) : realms[0]);
  const works = realmWorks(realm, visible);
  const selected = root || works[0] || null;
  return { realm, works, selected, system: selected ? localSystem(visible, selected.id, { containment }) : null };
}

// A branching constellation, derived only from the active project's hierarchy.
// Shared neighbors have their own upper row; position does not imply a new edge.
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
  const levels = Math.max(1, ...descendants.map(depth));
  // Give project emblems and two-line titles a little space below the branches.
  points.set(root.id, { x: 380, y: descendants.length || system.nodes.length > 1 ? (root.kind === 'work' ? 338 : 352) : 235 });
  for (let level = 1; level <= levels; level++) {
    const row = descendants.filter(n => depth(n) === level);
    row.forEach((n, i) => points.set(n.id, { x: 90 + (i + 1) / (row.length + 1) * 580, y: 310 - level / levels * 120 + (i % 2 ? -20 : 14) }));
  }
  const neighbors = system.nodes.filter(n => !system.memberIds.has(n.id));
  neighbors.forEach((n, i) => points.set(n.id, { x: 70 + (i + 1) / (neighbors.length + 1) * 620, y: 65 + (i % 2) * 35 }));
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
