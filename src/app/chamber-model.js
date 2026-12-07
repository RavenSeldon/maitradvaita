// Chamber primitives. A deep chamber is a grove (one work) arranged as rooms
// (records the manifest names), each holding clearings (the records beneath it),
// joined by paths (typed relations) to each other, to shared ideas, and to other
// groves. Pure functions over the active view: a hidden layer or record never
// reappears through a side door, and authorship is credit, never a path.
import { RELATIONS, NODE_KINDS } from '../core/vocab.js';
import { projectFor } from './workspace-model.js';

const layerOf = r => RELATIONS[r?.family]?.layer;
export const CLEARING_ORDER = ['artifact', 'finding', 'question', 'method', 'concept'];

export function deepChamber(chambers, workId) {
  return (chambers || []).find(c => c.work === workId && c.depth === 'deep' && Array.isArray(c.rooms)) || null;
}

// The deep chamber that holds a record, if any (the record itself may be the work).
export function chamberOf(visible, chambers, id) {
  const work = projectFor(visible, id);
  return work ? deepChamber(chambers, work.id) : null;
}

function descendants(visible, rootId) {
  const ids = new Set([rootId]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of visible.nodes) if (ids.has(n.parent) && !ids.has(n.id)) { ids.add(n.id); changed = true; }
  }
  return ids;
}

// The room a record stands in: its nearest ancestor (or itself) that the manifest names.
export function roomFor(visible, chamber, id) {
  if (!chamber) return null;
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const rooms = new Map(chamber.rooms.map(r => [r.node, r]));
  const seen = new Set();
  let n = byId.get(id);
  while (n && !seen.has(n.id)) {
    if (rooms.has(n.id)) return rooms.get(n.id);
    seen.add(n.id); n = byId.get(n.parent);
  }
  return null;
}

const byKind = (a, b) => {
  const ka = CLEARING_ORDER.indexOf(a.kind), kb = CLEARING_ORDER.indexOf(b.kind);
  return (ka < 0 ? 99 : ka) - (kb < 0 ? 99 : kb);
};

export function chamberModel(visible, chamber) {
  if (!chamber) return null;
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const work = byId.get(chamber.work);
  if (!work) return null;
  const grove = descendants(visible, work.id);
  const visibleIds = new Set(byId.keys());
  const closed = r => visibleIds.has(r.from) && visibleIds.has(r.to);
  const semantic = visible.relations.filter(r => closed(r) && r.family !== 'CONTRIBUTION' &&
    byId.get(r.from).kind !== 'contributor' && byId.get(r.to).kind !== 'contributor');
  const roomIdOf = id => roomFor(visible, chamber, id)?.id || null;

  const rooms = chamber.rooms.map((room, index) => {
    const node = byId.get(room.node);
    if (!node || !grove.has(node.id)) return null;
    const members = descendants(visible, node.id);
    // Data order within a kind is stable; kinds read artifact → finding → question.
    const clearings = visible.nodes.filter(n => members.has(n.id) && n.id !== node.id).sort(byKind);
    const touching = semantic.filter(r => members.has(r.from) || members.has(r.to));
    const other = r => members.has(r.from) && members.has(r.to) ? null : members.has(r.from) ? r.to : r.from;
    const paths = { within: [], rooms: [], shared: [], groves: [], echoes: [] };
    for (const r of touching) {
      const end = other(r);
      if (layerOf(r) === 'myth') paths.echoes.push(r);
      else if (end === null) paths.within.push(r);
      else if (grove.has(end)) paths.rooms.push(r);
      else if (!projectFor(visible, end)) paths.shared.push(r);
      else paths.groves.push(r);
    }
    return { ...room, index, node, members, clearings, paths };
  }).filter(Boolean);

  // Records in the grove that no room holds (besides the work itself).
  const placed = new Set([work.id, ...rooms.flatMap(r => [...r.members])]);
  const unplaced = visible.nodes.filter(n => grove.has(n.id) && !placed.has(n.id));

  // Paths between rooms, aggregated for the chamber map; each keeps its relations.
  const between = new Map();
  for (const r of semantic) {
    if (layerOf(r) === 'myth') continue;
    const a = roomIdOf(r.from), b = roomIdOf(r.to);
    if (!a || !b || a === b || !grove.has(r.from) || !grove.has(r.to)) continue;
    const key = `${a}>${b}`;
    if (!between.has(key)) between.set(key, { from: a, to: b, relations: [] });
    between.get(key).relations.push(r);
  }

  // Shared ideas the grove walks, and which other groves walk them too.
  const sharedIds = new Set();
  for (const r of semantic) {
    if (layerOf(r) === 'myth') continue;
    for (const [here, there] of [[r.from, r.to], [r.to, r.from]])
      if (grove.has(here) && !grove.has(there) && !projectFor(visible, there) && NODE_KINDS[byId.get(there).kind] === 'record') sharedIds.add(there);
  }
  const shared = [...sharedIds].map(id => {
    const node = byId.get(id);
    const relations = semantic.filter(r => (r.from === id && grove.has(r.to)) || (r.to === id && grove.has(r.from)));
    const also = new Map();
    for (const r of semantic) {
      if (r.from !== id && r.to !== id) continue;
      const w = projectFor(visible, r.from === id ? r.to : r.from);
      if (w && w.id !== work.id) also.set(w.id, w);
    }
    return { node, relations, alsoWalkedBy: [...also.values()] };
  });

  // Paths straight to another grove (documented or interpreted), never via a person.
  const groves = semantic.filter(r => layerOf(r) !== 'myth' && grove.has(r.from) !== grove.has(r.to) &&
    projectFor(visible, grove.has(r.from) ? r.to : r.from)).map(r => {
    const there = grove.has(r.from) ? r.to : r.from;
    return { relation: r, record: byId.get(there), grove: projectFor(visible, there) };
  });

  const echoes = semantic.filter(r => layerOf(r) === 'myth' && (grove.has(r.from) || grove.has(r.to)))
    .map(r => ({ relation: r, motif: byId.get(grove.has(r.from) ? r.to : r.from), record: byId.get(grove.has(r.from) ? r.from : r.to) }))
    .filter(e => NODE_KINDS[e.motif?.kind] === 'myth');

  // Credit, kept on its own: who made the grove. Never used for routing.
  const hands = visible.relations.filter(r => r.family === 'CONTRIBUTION' && closed(r) && grove.has(r.to))
    .map(r => ({ relation: r, contributor: byId.get(r.from), record: byId.get(r.to) }));

  return { chamber, work, grove, rooms, unplaced, between: [...between.values()], shared, groves, echoes, hands };
}

// A walk through one room: the room itself, then its clearings in reading order.
export function walk(model, id) {
  const room = model?.rooms.find(r => r.members.has(id));
  if (!room) return null;
  const order = [room.node, ...room.clearings];
  const i = order.findIndex(n => n.id === id);
  return { room, position: i + 1, total: order.length, previous: i > 0 ? order[i - 1] : null, next: i < order.length - 1 ? order[i + 1] : null };
}

// Fixed geometry for a chamber map. Grammar chooses the arrangement; no simulation.
export const CHAMBER_VIEW = Object.freeze({ width: 760, height: 520 });
export function chamberGeometry(grammar, count) {
  // The same stage as a project system: the work's sigil low and centred, its
  // rooms branching above it, so every chamber reads like the Systems page.
  const center = { x: CHAMBER_VIEW.width / 2, y: 404 };
  const arc = (i, n, rx, top, sag) => {
    const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
    return { x: Math.round(center.x + t * rx), y: Math.round(top + sag * t * t) };
  };
  let points;
  if (grammar === 'triad' && count === 3) points = [0, 1, 2].map(i => arc(i, 3, 230, 120, 110));
  else if (grammar === 'nested') points = Array.from({ length: count }, (_, i) => ({ x: center.x + (i % 2 ? 80 : -80), y: Math.round(300 - i * (190 / Math.max(1, count - 1))) }));
  else points = Array.from({ length: count }, (_, i) => arc(i, count, 290, 110, 170));
  return { center, points };
}
