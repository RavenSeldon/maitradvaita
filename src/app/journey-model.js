import { resolveRoomRoute } from '../core/room-routes.js';
// Personal navigation state. It never changes the authored graph.
const validId = id => typeof id === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(id);
export function createSavedPlaces(storage) {
  const key = 'palace-saved-places-v1';
  let ids = [], persistent = true, beforeRemoval = null;
  try {
    const stored = JSON.parse(storage?.getItem(key) || '[]');
    if (Array.isArray(stored)) ids = [...new Set(stored.filter(validId))].slice(0, 100);
    persistent = !!storage;
  } catch { persistent = false; }
  const save = () => {
    try { if (!storage) throw new Error('Storage unavailable'); storage.setItem(key, JSON.stringify(ids)); persistent = true; }
    catch { persistent = false; }
  };
  return {
    has: id => ids.includes(id),
    visible: view => ids.map(id => view.nodes.find(n => n.id === id)).filter(Boolean),
    toggle(id, view) {
      if (!validId(id) || !view.nodes.some(n => n.id === id)) return false;
      if (ids.includes(id)) { beforeRemoval = [...ids]; ids = ids.filter(saved => saved !== id); }
      else { if (ids.length >= 100) return false; beforeRemoval = null; ids.push(id); }
      save(); return true;
    },
    clear() { if (ids.length) { beforeRemoval = [...ids]; ids = []; save(); } },
    undo() {
      if (!beforeRemoval) return false;
      ids = beforeRemoval; beforeRemoval = null; save(); return true;
    },
    get canUndo() { return beforeRemoval !== null; },
    get size() { return ids.length; },
    get persistent() { return persistent; },
  };
}

// Keep filter variants apart: a hidden record cannot replace its readable place.
export function placeKey(hash, layers) {
  hash = resolveRoomRoute(hash);
  return /^#\/(node\/[^/]+|chamber\/[^/]+(?:\/[^/]+)?|reading(?:\/[a-z0-9][a-z0-9-]*\/[a-z0-9][a-z0-9-]*\/(?:documented|all))?)$/.test(hash)
    ? `${hash}|${[...layers].sort().join(',')}` : null;
}
export function createReadingPlaces(storage) {
  const key = 'palace-reading-places-v1';
  let places = new Map();
  const clean = value => ({
    y: Number.isFinite(value?.y) ? Math.max(0, Math.min(value.y, 1e7)) : 0,
    details: Array.isArray(value?.details) ? value.details.slice(0, 500).filter(pair => Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'boolean') : [],
  });
  try {
    const stored = JSON.parse(storage?.getItem(key) || '[]');
    if (Array.isArray(stored)) places = new Map(stored.filter(pair => Array.isArray(pair) && typeof pair[0] === 'string').slice(-100).map(([id, value]) => [id, clean(value)]));
  } catch { /* A fresh session is usable without storage. */ }
  return {
    get: id => places.get(id),
    put(id, value) {
      if (!id) return;
      places.delete(id); places.set(id, clean(value));
      if (places.size > 100) places.delete(places.keys().next().value);
      try { storage?.setItem(key, JSON.stringify([...places])); } catch { /* Retain in memory. */ }
    },
  };
}
