import { connectionPath, connectionHash } from './connection-model.js';
const KEY = 'palace-saved-threads-v1';
const valid = item => item && typeof item.from === 'string' && typeof item.to === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(item.from) && /^[a-z0-9][a-z0-9-]*$/.test(item.to) && item.from !== item.to && ['all', 'documented'].includes(item.mode);
const keyOf = item => connectionHash(item.from, item.to, item.mode);
export function createSavedThreads(storage) {
  let items = [], persistent = !!storage, removed = null;
  try {
    const raw = JSON.parse(storage?.getItem(KEY) || '[]');
    if (Array.isArray(raw)) items = [...new Map(raw.filter(valid).map(i => [keyOf(i), { from:i.from, to:i.to, mode:i.mode }])).values()].slice(0, 24);
  } catch { persistent = false; }
  const save = () => {
    try { if (!storage) throw new Error('Unavailable'); storage.setItem(KEY, JSON.stringify(items)); persistent = true; }
    catch { persistent = false; }
  };
  return {
    has: item => valid(item) && items.some(i => keyOf(i) === keyOf(item)),
    visible: visible => items.filter(i => connectionPath(visible, i.from, i.to, { mode:i.mode })),
    add(item, visible) {
      if (!valid(item) || !connectionPath(visible, item.from, item.to, {mode:item.mode})) return false;
      if (items.some(i => keyOf(i) === keyOf(item))) return true;
      if (items.length >= 24) return false;
      items.push({from:item.from,to:item.to,mode:item.mode}); removed = null; save(); return true;
    },
    remove(key) {
      const index = items.findIndex(i => keyOf(i) === key); if (index < 0) return false;
      removed = {item:items[index], index}; items.splice(index, 1); save(); return true;
    },
    undo() { if (!removed) return false; items.splice(removed.index, 0, removed.item); removed = null; save(); return true; },
    get canUndo() { return !!removed; },
    get size() { return items.length; },
    get persistent() { return persistent; },
  };
}
