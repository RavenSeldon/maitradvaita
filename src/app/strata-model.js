// The planes: one record, seen in depth. Pure functions over the active view.
// Height encodes the KIND of a claim (its CANON layer), never its truth or importance.
import { LAYERS, NODE_KINDS, RELATIONS } from '../core/vocab.js';
import { projectFor } from './workspace-model.js';

export const PLANE_GAP = 1;
export const planeZ = layer => LAYERS.indexOf(layer) * PLANE_GAP;
export const PLANE_TEXT = {
  record: 'record · works, findings, people',
  relation: 'relation · documented links',
  interpretation: 'interpretation · readings & analogies',
  myth: 'myth · symbol & echo',
};

const relLayer = r => RELATIONS[r.family]?.layer;

// Deterministic placement. Works sit on the record floor, grouped by editorial realm.
// The author stands at the floor's centre and is reached only by authorship threads.
export function strataModel(visible, realms, layers) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const points = new Map();
  const realmOf = id => realms.find(r => r.works.includes(id));
  const works = visible.nodes.filter(n => n.kind === 'work');
  const order = works.slice().sort((a, b) => {
    const ra = realms.indexOf(realmOf(a.id) ?? realms[3]), rb = realms.indexOf(realmOf(b.id) ?? realms[3]);
    return ra - rb || a.id.localeCompare(b.id);
  });
  order.forEach((n, i) => {
    const a = i / Math.max(1, order.length) * Math.PI * 2;
    points.set(n.id, { x: Math.cos(a) * 1.55, y: Math.sin(a) * 1.55, z: 0 });
  });
  // Children orbit their parent, outward from the centre.
  const placeChildren = parentId => {
    const kids = visible.nodes.filter(n => n.parent === parentId);
    const p = points.get(parentId); if (!p) return;
    const base = Math.atan2(p.y, p.x);
    kids.forEach((k, j) => {
      const a = base + (j - (kids.length - 1) / 2) * 0.5;
      points.set(k.id, { x: p.x + Math.cos(a) * 0.42, y: p.y + Math.sin(a) * 0.42, z: planeZ(NODE_KINDS[k.kind]) });
      placeChildren(k.id);
    });
  };
  order.forEach(n => placeChildren(n.id));
  // Shared methods and concepts: an inner ring, between the works they serve.
  const shared = visible.nodes.filter(n => !points.has(n.id) && ['method', 'concept', 'question'].includes(n.kind));
  shared.forEach((n, i) => {
    const a = (i + 0.5) / Math.max(1, shared.length) * Math.PI * 2 + 0.3;
    points.set(n.id, { x: Math.cos(a) * 0.78, y: Math.sin(a) * 0.78, z: 0 });
  });
  const people = visible.nodes.filter(n => n.kind === 'contributor');
  const author = people.find(n => n.as === 'author');
  if (author) points.set(author.id, { x: 0, y: 0, z: 0 });
  const others = people.filter(n => n !== author);
  others.forEach((n, i) => {
    const a = (i + 0.5) / Math.max(1, others.length) * Math.PI * 2 + Math.PI / 7;
    points.set(n.id, { x: Math.cos(a) * 2.45, y: Math.sin(a) * 2.45, z: 0 });
  });
  // Motifs hang on the myth plane in the direction of what they echo, then are
  // spread apart deterministically so no two lanterns share one point of sky.
  placeMotifs(visible, points);
  // Anything else (unknown kinds) floats on its own plane above what it touches.
  for (const n of visible.nodes) {
    if (points.has(n.id)) continue;
    const linked = visible.relations.filter(r => r.from === n.id || r.to === n.id).map(r => points.get(r.from === n.id ? r.to : r.from)).filter(Boolean);
    const x = linked.length ? linked.reduce((s, p) => s + p.x, 0) / linked.length : 0;
    const y = linked.length ? linked.reduce((s, p) => s + p.y, 0) / linked.length : 0;
    points.set(n.id, { x, y, z: planeZ(NODE_KINDS[n.kind] || 'record') });
  }
  const threads = [];
  for (const r of visible.relations) {
    const layer = relLayer(r);
    const kind = r.family === 'CONTRIBUTION' ? 'authorship' : layer;
    // Authorship stays on the floor. Every semantic thread rises to the plane of its claim.
    threads.push({ id: r.id, from: r.from, to: r.to, family: r.family, subtype: r.subtype, kind, apex: kind === 'authorship' ? 0 : planeZ(layer) });
  }
  if (layers.has('relation')) for (const n of visible.nodes) if (n.parent && byId.has(n.parent)) {
    threads.push({ id: `contains:${n.parent}>${n.id}`, from: n.parent, to: n.id, family: 'CONTAINS', subtype: 'contains', kind: 'containment', apex: 0 });
  }
  const planes = LAYERS.filter(l => layers.has(l)).map(layer => ({
    layer, z: planeZ(layer), label: PLANE_TEXT[layer],
    nodes: visible.nodes.filter(n => (NODE_KINDS[n.kind] || 'record') === layer).map(n => n.id),
    threads: threads.filter(t => t.kind !== 'authorship' && t.kind !== 'containment' && (relLayerOf(t) === layer)).map(t => t.id),
  }));
  return { points, threads, planes, author: author?.id || null };
}
function relLayerOf(t) { return RELATIONS[t.family]?.layer; }

export const MOTIF_RING = [1.05, 1.5];
function placeMotifs(visible, points) {
  const motifs = visible.nodes.filter(n => !points.has(n.id) && n.kind === 'motif');
  if (!motifs.length) return;
  const TAU = Math.PI * 2, gap = TAU / Math.max(motifs.length, 1) * .7;
  const wanted = motifs.map((n, i) => {
    const linked = visible.relations.filter(r => r.from === n.id || r.to === n.id)
      .map(r => points.get(r.from === n.id ? r.to : r.from)).filter(Boolean);
    const x = linked.reduce((s, p) => s + p.x, 0), y = linked.reduce((s, p) => s + p.y, 0);
    const a = linked.length && Math.hypot(x, y) > 1e-6 ? Math.atan2(y, x) : i / motifs.length * TAU;
    return { n, a: (a + TAU) % TAU };
  }).sort((p, q) => p.a - q.a || p.n.id.localeCompare(q.n.id));
  // Forward pass enforces the gap; if that pushes the last past the first
  // (around the circle), fall back to an even spread in the same order.
  for (let i = 1; i < wanted.length; i++) wanted[i].a = Math.max(wanted[i].a, wanted[i - 1].a + gap);
  if (wanted.length > 1 && wanted[wanted.length - 1].a - wanted[0].a > TAU - gap)
    wanted.forEach((w, i) => { w.a = wanted[0].a + i / wanted.length * TAU; });
  wanted.forEach(({ n, a }, i) => {
    const r = MOTIF_RING[i % 2];
    points.set(n.id, { x: Math.cos(a) * r, y: Math.sin(a) * r, z: planeZ('myth') });
  });
}
export { relLayerOf };

// A child keeps its containing system in view. Shared records keep their own
// direct neighborhood; contribution links never expand the semantic focus.
export function strataFocus(visible, id) {
  const selected = visible.nodes.find(n => n.id === id);
  if (!selected) return { root: null, members: new Set(), relations: [], contributions: [] };
  const root = projectFor(visible, id) || selected;
  const members = new Set([root.id]);
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of visible.nodes) if (members.has(n.parent) && !members.has(n.id)) {
      members.add(n.id); changed = true;
    }
  }
  const touching = visible.relations.filter(r => members.has(r.from) || members.has(r.to));
  return { root, members, relations: touching.filter(r => r.family !== 'CONTRIBUTION'), contributions: touching.filter(r => r.family === 'CONTRIBUTION') };
}

// Meet the plane with a horizontal tangent. Unlike a single quadratic with
// unequal endpoint heights, this cannot overshoot the layer it represents.
export function threadHeight(a, b, apex, u) {
  return u <= .5 ? apex - (apex - a) * (1 - 2 * u) ** 2 : apex - (apex - b) * (2 * u - 1) ** 2;
}
