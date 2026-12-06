// All input is the active graph view. Never reach behind a layer filter.
export function projectFor(visible, id) {
  const nodes = new Map(visible.nodes.map(n => [n.id, n]));
  const seen = new Set();
  let node = nodes.get(id);
  while (node && !seen.has(node.id)) {
    if (node.kind === 'work') return node;
    seen.add(node.id); node = nodes.get(node.parent);
  }
  return null;
}

export function localSystem(visible, selectedId, { containment = true } = {}) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const selected = byId.get(selectedId);
  if (!selected) return { root: null, nodes: [], edges: [] };
  const root = projectFor(visible, selectedId) || selected;
  const memberIds = new Set([root.id]);
  // Include descendants to arbitrary depth, without inventing extra records.
  let changed = true;
  while (changed) {
    changed = false;
    for (const n of visible.nodes) if (memberIds.has(n.parent) && !memberIds.has(n.id)) { memberIds.add(n.id); changed = true; }
  }
  const edges = visible.relations.filter(r => r.family !== 'CONTRIBUTION' && (memberIds.has(r.from) || memberIds.has(r.to)));
  const ids = new Set(memberIds);
  for (const r of edges) { ids.add(r.from); ids.add(r.to); }
  const nodes = visible.nodes.filter(n => ids.has(n.id));
  if (containment) for (const n of nodes) if (memberIds.has(n.id) && memberIds.has(n.parent)) {
    edges.push({ id: `contains:${n.parent}>${n.id}`, from: n.parent, to: n.id, family: 'CONTAINS', subtype: 'contains' });
  }
  return { root, nodes, edges, memberIds };
}

export function contextFor(visible, id) {
  return {
    incoming: visible.relations.filter(r => r.to === id),
    outgoing: visible.relations.filter(r => r.from === id),
    children: visible.nodes.filter(n => n.parent === id),
  };
}

export function systemLayout(system) {
  if (!system.root) return new Map();
  const points = new Map([[system.root.id, { x: 380, y: 205 }]]);
  const others = system.nodes.filter(n => n.id !== system.root.id);
  // Static layout is deliberately bounded; no force simulation at rest.
  others.forEach((n, i) => {
    const a = -Math.PI / 2 + i / Math.max(1, others.length) * Math.PI * 2;
    points.set(n.id, { x: 380 + Math.cos(a) * 275, y: 205 + Math.sin(a) * 145 });
  });
  return points;
}
