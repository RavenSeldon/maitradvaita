// The upper planes as something to read: readings (III) and lore (IV).
// Pure functions over the active view, so a hidden layer or record never
// reappears here through a side door. Order is data order: deterministic.
import { RELATIONS, NODE_KINDS } from '../core/vocab.js';

const layerOf = r => RELATIONS[r.family]?.layer;

export function loreModel(visible) {
  const ids = new Set(visible.nodes.map(n => n.id));
  const closed = r => ids.has(r.from) && ids.has(r.to);
  const readings = visible.relations.filter(r => layerOf(r) === 'interpretation' && closed(r));
  const motifs = visible.nodes.filter(n => NODE_KINDS[n.kind] === 'myth').map(node => ({
    node,
    echoes: visible.relations.filter(r => layerOf(r) === 'myth' && closed(r) && (r.from === node.id || r.to === node.id)),
  }));
  return { readings, motifs };
}

// "Wander an echo": the next motif after the current one, cycling. Only motifs
// with at least one visible echo are stops, so a wander always lights something.
export function nextEcho(model, currentId = null) {
  const stops = model.motifs.filter(m => m.echoes.length).map(m => m.node.id);
  if (!stops.length) return null;
  const i = stops.indexOf(currentId);
  return stops[(i + 1) % stops.length];
}

// The lore that echoes one record (a grove or a clearing), for record pages.
export function echoesOf(visible, id) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  return visible.relations
    .filter(r => layerOf(r) === 'myth' && (r.from === id || r.to === id))
    .map(r => ({ relation: r, motif: byId.get(r.from === id ? r.to : r.from) }))
    .filter(e => e.motif && NODE_KINDS[e.motif.kind] === 'myth');
}
