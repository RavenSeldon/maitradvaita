// Moments (Baracus, Dec 13): the handshake with Astra. A tiny shared channel so any scene can join a big
// moment by listening, without touching the file that made it. Ours: 'midnight', 'dawn', 'tides',
// 'not-two', 'oracle'. Anyone may emit their own; we listen too. Also mirrored as a DOM CustomEvent
// ('ilu:moment', detail { name, ...data }) so pages that don't import this module can hear it.
export const MOMENTS = Object.freeze(['midnight', 'dawn', 'tides', 'not-two', 'oracle']);
const subs = new Map();
export function on(name, fn) { if (!subs.has(name)) subs.set(name, new Set()); subs.get(name).add(fn); return () => subs.get(name).delete(fn); }
export function emit(name, data = {}) {
  for (const fn of subs.get(name) || []) { try { fn(data); } catch (e) { console.error(e); } }
  try { globalThis.dispatchEvent?.(new CustomEvent('ilu:moment', { detail: { name, ...data } })); } catch {}
}
