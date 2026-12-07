// The graph and the single view function every surface must use
// (field, chamber, reading panel, reading index, search, routes).
// One filter, everywhere: that is how layers and time stay consistent.

import { NODE_KINDS, RELATIONS, TIERS } from './vocab.js';

export function nodeLayer(n) { return NODE_KINDS[n.kind]; }
export function relLayer(r) { return RELATIONS[r.family]?.layer; }
export function relTier(r) { return RELATIONS[r.family]?.tier; }

export function buildGraph({ nodes, relations }) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const children = new Map();
  for (const n of nodes) if (n.parent) {
    if (!children.has(n.parent)) children.set(n.parent, []);
    children.get(n.parent).push(n.id);
  }
  return { nodes, relations, byId, children };
}

// Date of a node for the time lens: its own publishedAt/createdAt if known,
// otherwise the earliest known date among its descendants (marked derived).
const iso = (d) => (d.length === 4 ? `${d}-01-01` : d.length === 7 ? `${d}-01` : d);
export function nodeDate(g, id, seen = new Set()) {
  if (seen.has(id)) return null; seen.add(id);
  const n = g.byId.get(id); const t = n?.time;
  if (t && t.datePrecision !== 'unknown') {
    const d = t.publishedAt ?? t.createdAt;
    if (d) return { date: iso(d), precision: t.datePrecision, derived: false };
  }
  let best = null;
  for (const c of g.children.get(id) ?? []) {
    const cd = nodeDate(g, c, seen);
    if (cd && (!best || cd.date < best.date)) best = { ...cd, derived: true };
  }
  return best;
}

// view(g, { layers, date }) → { nodes, relations, undated }
// - layers: a Set of layer names to show (default: all)
// - date: 'YYYY-MM-DD' to see the CANON as it stood; undated nodes are returned
//   separately in `undated`, never placed on the timeline.
export function view(g, { layers = new Set(['record', 'relation', 'interpretation', 'myth']), date = null } = {}) {
  const undated = [];
  const visible = new Set();
  for (const n of g.nodes) {
    if (!layers.has(nodeLayer(n))) continue;
    if (date) {
      const d = nodeDate(g, n.id);
      if (!d) { undated.push(n.id); continue; }
      if (d.date > date) continue;
    }
    visible.add(n.id);
  }
  // A child is hidden when its parent is hidden.
  for (const id of [...visible]) {
    let p = g.byId.get(id).parent;
    const seen = new Set([id]);
    while (p) {
      if (seen.has(p) || (!visible.has(p) && !undated.includes(p))) { visible.delete(id); break; }
      seen.add(p); p = g.byId.get(p)?.parent;
    }
  }
  const relations = g.relations.filter((r) => layers.has(relLayer(r)) && visible.has(r.from) && visible.has(r.to));
  return { nodes: g.nodes.filter((n) => visible.has(n.id)), relations, undated, layers: new Set(layers) };
}

export function weakestTier(tiers) {
  return tiers.reduce((w, t) => (TIERS.indexOf(t) > TIERS.indexOf(w) ? t : w), 'documented');
}

// route(v, a, b): shortest path through *semantic* relations of a view.
// Returns the weakest tier and every family passed through.
// A route is a path through relationships. It never establishes a new
// proposition between its endpoints: `establishes` is always null.
export function route(v, a, b, { includeContribution = false } = {}) {
  const contributors = new Set(v.nodes.filter(n => n.kind === 'contributor').map(n => n.id));
  const rels = v.relations.filter((r) => includeContribution ||
    (r.family !== 'CONTRIBUTION' && !contributors.has(r.from) && !contributors.has(r.to)));
  // Containment (a work contains its artifacts and findings) is an implicit documentary edge.
  const ids = new Set(v.nodes.map((n) => n.id));
  if (!ids.has(a) || !ids.has(b)) return null;
  for (const n of v.nodes) if ((v.layers?.has('relation') ?? true) && n.parent && ids.has(n.parent) &&
    (includeContribution || (!contributors.has(n.id) && !contributors.has(n.parent))))
    rels.push({ id: `contains:${n.parent}>${n.id}`, family: 'DOCUMENTARY', subtype: 'contains', from: n.parent, to: n.id });
  const adj = new Map();
  for (const r of rels) {
    for (const [x, y] of [[r.from, r.to], [r.to, r.from]]) {
      if (!adj.has(x)) adj.set(x, []);
      adj.get(x).push([y, r]);
    }
  }
  const prev = new Map([[a, null]]); const q = [a];
  while (q.length) {
    const x = q.shift(); if (x === b) break;
    for (const [y, r] of adj.get(x) ?? []) if (!prev.has(y)) { prev.set(y, [x, r]); q.push(y); }
  }
  if (!prev.has(b)) return null;
  const steps = []; let x = b;
  while (prev.get(x)) { const [p, r] = prev.get(x); steps.unshift(r); x = p; }
  return {
    steps: steps.map((r) => r.id),
    tier: weakestTier(steps.map(relTier)),
    families: [...new Set(steps.map((r) => r.family))],
    establishes: null,
    note: 'A route through relationships, not a proof of any relationship between its endpoints.',
  };
}
