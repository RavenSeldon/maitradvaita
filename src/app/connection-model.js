// Read-only paths over the same filtered graph as every other palace surface.
import { RELATIONS } from '../core/vocab.js';
import { weakestTier } from '../core/graph.js';

export function connectionEdges(visible, mode = 'documented') {
  const nodes = new Map(visible.nodes.filter(n => n.kind !== 'contributor').map(n => [n.id, n]));
  const edges = visible.relations.filter(r => nodes.has(r.from) && nodes.has(r.to) &&
    r.family !== 'CONTRIBUTION' && RELATIONS[r.family] &&
    (!visible.layers || visible.layers.has(RELATIONS[r.family].layer)) &&
    (mode === 'all' || RELATIONS[r.family].tier === 'documented'));
  const contains = new Set(edges.filter(r => r.family === 'DOCUMENTARY' && r.subtype === 'contains').map(r => `${r.from}>${r.to}`));
  if (visible.layers?.has('relation') ?? true) for (const n of nodes.values()) {
    if (nodes.has(n.parent) && !contains.has(`${n.parent}>${n.id}`)) edges.push({
      id: `contains:${n.parent}>${n.id}`, from: n.parent, to: n.id,
      family: 'DOCUMENTARY', subtype: 'contains', implicit: true,
    });
  }
  return edges.sort((a, b) => a.id.localeCompare(b.id));
}

export function connectionPath(visible, from, to, { mode = 'documented' } = {}) {
  const byId = new Map(visible.nodes.filter(n => n.kind !== 'contributor').map(n => [n.id, n]));
  if (!byId.has(from) || !byId.has(to)) return null;
  const adjacency = new Map();
  for (const relation of connectionEdges(visible, mode)) {
    for (const [a, b] of [[relation.from, relation.to], [relation.to, relation.from]]) {
      if (!adjacency.has(a)) adjacency.set(a, []);
      adjacency.get(a).push({ from: a, to: b, relation, reversed: a !== relation.from });
    }
  }
  // Breadth first preserves shortest distance. All predecessors of a given
  // distance are processed before their children, so equal-hop paths can be
  // improved without enumerating routes. Lexicographic counts prefer fewer
  // weak relationship tiers, then fewer implicit archive-containment edges.
  const previous = new Map([[from, null]]), distance = new Map([[from,0]]);
  const quality = new Map([[from,[0,0,0,0]]]), queue = [from];
  const better = (a,b) => {
    for (let j=0;j<a.length;j++) if (a[j] !== b[j]) return a[j] < b[j];
    return false;
  };
  for (let i=0;i<queue.length;i++) {
    const current=queue[i], nextDistance=distance.get(current)+1;
    if (distance.has(to) && nextDistance>distance.get(to)) break;
    for (const step of adjacency.get(current) || []) {
      const known=distance.get(step.to);
      if (known !== undefined && known !== nextDistance) continue;
      const q=quality.get(current).slice();
      const tier=RELATIONS[step.relation.family].tier;
      if (tier==='mythic') q[0]++;
      else if (tier==='proposed') q[1]++;
      else if (tier==='comparative') q[2]++;
      if (step.relation.implicit) q[3]++;
      if (known===undefined || better(q,quality.get(step.to))) {
        if (known===undefined) { distance.set(step.to,nextDistance);queue.push(step.to); }
        quality.set(step.to,q);previous.set(step.to,step);
      }
    }
  }
  if (!previous.has(to)) return null;
  const steps = [];
  for (let id = to; previous.get(id); id = previous.get(id).from) steps.unshift(previous.get(id));
  return { nodes: [byId.get(from), ...steps.map(s => byId.get(s.to))], steps,
    tier: weakestTier(steps.map(s => RELATIONS[s.relation.family].tier)), establishes: null };
}

function containingWork(byId, id) {
  const seen = new Set();
  while (byId.has(id) && !seen.has(id)) {
    seen.add(id); const n = byId.get(id);
    if (n.kind === 'work') return n;
    id = n.parent;
  }
  return null;
}

export function connectionStarts(visible) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const edges = connectionEdges(visible);
  return visible.nodes.filter(n => ['concept', 'method'].includes(n.kind)).map(node => {
    const neighbours = new Set(edges.filter(r => r.from === node.id || r.to === node.id).map(r => r.from === node.id ? r.to : r.from));
    const works = [...new Set([...neighbours].map(id => containingWork(byId, id)?.id).filter(Boolean))].map(id => byId.get(id));
    return { node, works, degree: neighbours.size };
  }).filter(s => s.degree).sort((a, b) => b.works.length - a.works.length || b.degree - a.degree || a.node.id.localeCompare(b.node.id));
}

export function nearbyQuestions(visible, path) {
  if (!path || !(visible.layers?.has('relation') ?? true)) return [];
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const works = new Set(path.nodes.map(n => containingWork(byId, n.id)?.id).filter(Boolean));
  const selected = new Set(path.nodes.map(n => n.id));
  return visible.nodes.filter(n => n.kind === 'question' && !selected.has(n.id) && works.has(containingWork(byId, n.id)?.id))
    .map(node => ({ node, work: containingWork(byId, node.id) }));
}

export function connectionHash(from, to, mode = 'documented') {
  return `#/reading/${encodeURIComponent(from)}/${encodeURIComponent(to)}/${mode === 'all' ? 'all' : 'documented'}`;
}

// Neighbours are real, visible links. Multiple relationships to the same record
// stay grouped, retaining their own direction and provenance rather than votes.
export function connectionNeighbours(visible, id, { mode = 'documented', exclude = [] } = {}) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const excluded = new Set([id, ...exclude]), grouped = new Map();
  for (const relation of connectionEdges(visible, mode)) {
    if (relation.from !== id && relation.to !== id) continue;
    const other = relation.from === id ? relation.to : relation.from;
    if (excluded.has(other)) continue;
    if (!grouped.has(other)) grouped.set(other, { node: byId.get(other), links: [] });
    grouped.get(other).links.push({ relation, reversed: relation.to === id });
  }
  return [...grouped.values()].sort((a, b) =>
    Number(a.links.every(l => l.relation.implicit)) - Number(b.links.every(l => l.relation.implicit)) ||
    a.node.title.localeCompare(b.node.title) || a.node.id.localeCompare(b.node.id));
}

// One breadth-first traversal groups selectable destinations by actual reachability.
// Unconnected records remain selectable, so absence of a link stays inspectable.
export function connectionDestinations(visible, from, {mode = 'documented'} = {}) {
  const records = visible.nodes.filter(n => n.kind !== 'contributor');
  const adjacency = new Map();
  for (const r of connectionEdges(visible, mode)) for (const [a,b] of [[r.from,r.to],[r.to,r.from]]) {
    if (!adjacency.has(a)) adjacency.set(a, []); adjacency.get(a).push(b);
  }
  const distance = new Map(), queue = [];
  if (records.some(n => n.id === from)) { distance.set(from,0); queue.push(from); }
  for (let i=0;i<queue.length;i++) for (const next of adjacency.get(queue[i]) || []) {
    if (!distance.has(next)) { distance.set(next,distance.get(queue[i])+1); queue.push(next); }
  }
  const group = (id,label,filter) => ({id,label,records:records.filter(filter).map(node=>({node,distance:distance.get(node.id) ?? null})).sort((a,b)=>(a.distance ?? Infinity)-(b.distance ?? Infinity)||a.node.title.localeCompare(b.node.title)||a.node.id.localeCompare(b.node.id))});
  if (!queue.length) return [group('visible','Visible records',()=>true)].filter(g=>g.records.length);
  return [
    group('direct','Directly connected',n=>distance.get(n.id)===1),
    group('further','Further along the network',n=>distance.get(n.id)>1),
    group('unconnected','No path in this view',n=>!distance.has(n.id)),
    group('same','Starting record',n=>n.id===from),
  ].filter(g=>g.records.length);
}

// Shared ideas are explicit links from two distinct works (or their entries),
// never an inference that the works agree. Containment only identifies the work.
export function sharedConnectionIdeas(visible, from, to, {mode = 'documented'} = {}) {
  if (!(visible.layers?.has('relation') ?? true)) return [];
  const byId = new Map(visible.nodes.map(n => [n.id,n]));
  const left = containingWork(byId,from), right = containingWork(byId,to);
  if (!left || !right || left.id === right.id) return [];
  const edges = connectionEdges(visible,mode).filter(r=>!r.implicit);
  return visible.nodes.filter(n=>['method','concept'].includes(n.kind)).map(node=>{
    const links = edges.filter(r=>r.from===node.id || r.to===node.id).map(relation=>{
      const other = byId.get(relation.from===node.id ? relation.to : relation.from);
      return {node:other,relation,work:containingWork(byId,other.id)};
    });
    const sides = [left,right].map(work=>({work,links:links.filter(link=>link.work?.id===work.id)}));
    return {node,sides};
  }).filter(item=>item.sides.every(side=>side.links.length))
    .sort((a,b)=>a.node.title.localeCompare(b.node.title)||a.node.id.localeCompare(b.node.id));
}

// The path's relationships are classified, never scored as truth or proof.
export function connectionBreakdown(path) {
  const counts={documented:0,containment:0,comparative:0,proposed:0,mythic:0};
  for (const {relation:r} of path.steps) {
    const key=r.implicit?'containment':RELATIONS[r.family].tier;
    counts[key]++;
  }
  return counts;
}
