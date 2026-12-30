import { places } from './pixy-memory.js';
// Only an invitation lives in the reading tools. Load the puppet on request.
const key = 'palace-pixy';
let state = 'asleep', pending, guide, reading, generation=0;
try { state = sessionStorage.getItem(key) || state; } catch { /* in-memory only */ }

const awake=()=>state==='awake' || state==='together';
function remember(value) {
  state=value;
  try { sessionStorage.setItem(key,state); } catch { /* in-memory only */ }
}

export function callPixy(action) {
  const request=++generation;
  if (action==='rest') {
    remember('rest');
    return guide?.hide(true);
  }
  if (!awake()) remember('awake');
  pending ||= import('./pixy.js?v=kindred').then(async ({createGuide})=>{
    const style = document.createElement('link');
    style.rel='stylesheet';
    style.href=new URL('./pixy.css?v=kindred',import.meta.url);
    await new Promise(resolve=>{
      style.onload=style.onerror=resolve;
      document.head.append(style);
    });
    guide = createGuide(()=>callPixy('rest'),()=>remember('together'));
  });
  return pending.then(()=>{
    if (request===generation && awake() && document.body.dataset.screen!=='cosmos') guide.show(action,reading,state==='together');
  });
}

export function visitPixy(screen,book) {
  generation++;
  reading=book;
  guide?.hide(screen==='cosmos');
  if (screen==='cosmos') return;
  const url = new URL(location.href);
  const summon = url.searchParams.get('pixy');
  if (summon==='grove' || summon==='guide') {
    url.searchParams.delete('pixy');
    history.replaceState(history.state,'',url);
    callPixy(summon);
  } else if (awake() || (state!=='rest' && places.enabled())) callPixy('visit');
}

// The separate playable streets have no app router. Rejoin an existing trip.
if (awake() && location.pathname.includes("/xi/")) callPixy('visit');
