// One local city wallet, shared by the overhead, street and rooftop views.
// No identity, network, or authored CANON is stored here.
export const SAVE_KEY = 'xi.ilu.save.v1';
const charge = n => Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0;
const record = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
const ids = v => Array.isArray(v) ? [...new Set(v.filter(x => typeof x === 'string'))] : [];
export function createProgress(storage, events = null) {
  if (!storage) { try { storage = globalThis.localStorage; } catch {} }
  let memory = {};
  function read() { try { return record(JSON.parse(storage.getItem(SAVE_KEY) || '{}')); } catch { return memory; } }
  let data = read(), ase = charge(data.ase), dirty = false, timer = null;
  const threads = new Set(ids(data.threads)), listeners = new Set();
  const notify = () => listeners.forEach(fn => fn());
  function write(value) { try { storage.setItem(SAVE_KEY, JSON.stringify(value)); } catch {} data = value; memory = value; }
  function flush() {
    clearTimeout(timer); timer = null;
    if (!dirty) return;
    write({ ...read(), ase }); dirty = false;
  }
  function patch(value) {
    flush(); const cur = read();
    // Union collection progress: a stale route must never remove another route's thread.
    const next = { ...cur, ...value, threads: [...new Set([...ids(cur.threads), ...threads, ...ids(value.threads)])] };
    next.threads.forEach(id => threads.add(id)); write(next); notify();
  }
  function sync() {
    // A newer storage event wins; do not resurrect a reset from a suspended tab.
    clearTimeout(timer); timer = null; dirty = false; data = read(); ase = charge(data.ase);
    threads.clear(); ids(data.threads).forEach(id => threads.add(id)); notify();
  }
  const onStorage = e => { if (e.key === SAVE_KEY || e.key === null) sync(); };
  const onHidden = () => { if (globalThis.document?.hidden) flush(); };
  events?.addEventListener('storage', onStorage);
  events?.addEventListener('pagehide', flush);
  globalThis.document?.addEventListener('visibilitychange', onHidden);
  return {
    threads, snapshot: () => ({ ...data, threads: [...threads], ase }), patch, flush, sync,
    get ase() { return ase; },
    set ase(value) { const next = charge(value); if (next === ase) return; ase = next; dirty = true; if (!timer) timer = setTimeout(flush, 250); },
    reset() { clearTimeout(timer); timer = null; dirty = false; ase = 0; threads.clear(); write({ threads: [], jobs: [], ending: false, golden: false, rank: 0, ledger: {}, vow: 'none', seen: [], ase: 0 }); notify(); },
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    dispose() { flush(); events?.removeEventListener('storage', onStorage); events?.removeEventListener('pagehide', flush); globalThis.document?.removeEventListener('visibilitychange', onHidden); listeners.clear(); },
  };
}

export function paintAse(element, value, { flare = 0, bar = element.querySelector('b') } = {}) {
  const n = charge(value);
  element.setAttribute('aria-valuenow', String(Math.round(n)));
  element.setAttribute('aria-valuetext', `${Math.round(n)} Àṣẹ${flare > 0 ? ' · flare active' : ''}`);
  if (bar) bar.style.width = `${n}%`;
  element.classList.toggle('full', n >= 100 && flare <= 0);
}
