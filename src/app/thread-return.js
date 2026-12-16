import { connectionPath } from './connection-model.js';
import { resolveRoomRoute } from '../core/room-routes.js';
const KEY = 'palace-thread-return-v1';
const id = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(value);
const valid = item => item && id(item.from) && id(item.to) && id(item.record) && ['documented','all'].includes(item.mode);
export function threadRecordFromHref(href) {
  if (typeof href !== 'string' || !href.startsWith('#/')) return null;
  const parts = resolveRoomRoute(href).split('/');
  if (parts.length !== 3 || parts[1] !== 'node') return null;
  try { const record = decodeURIComponent(parts[2]); return id(record) ? record : null; } catch { return null; }
}
export function createThreadReturn(storage) {
  let item = null;
  try { const raw = JSON.parse(storage?.getItem(KEY) || 'null'); if (valid(raw)) item = {from:raw.from,to:raw.to,record:raw.record,mode:raw.mode}; } catch { /* Optional session context. */ }
  return {
    remember(next, visible) {
      if (!valid(next) || !visible.nodes.some(n=>n.id===next.record) || !connectionPath(visible,next.from,next.to,{mode:next.mode})) return false;
      item = {from:next.from,to:next.to,record:next.record,mode:next.mode};
      try { storage?.setItem(KEY,JSON.stringify(item)); } catch { /* In-memory return remains usable. */ }
      return true;
    },
    forRecord(record, visible) {
      return item && item.record===record && visible.nodes.some(n=>n.id===record) && connectionPath(visible,item.from,item.to,{mode:item.mode}) ? {...item} : null;
    },
  };
}
