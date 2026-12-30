// Only an invitation lives in the reading tools. Load the puppet on request.
const key = 'palace-pixy';
let awake = false, pending, guide;
try { awake = sessionStorage.getItem(key)==='awake'; } catch { /* in-memory only */ }

export function callPixy(action) {
  awake = action !== 'rest';
  try { sessionStorage.setItem(key,awake?'awake':'rest'); } catch { /* optional */ }
  if (!awake) return guide?.hide();
  pending ||= import('./pixy.js').then(async ({createGuide})=>{
    const style = document.createElement('link');
    style.rel='stylesheet';
    style.href=new URL('./pixy.css',import.meta.url);
    await new Promise(resolve=>{
      style.onload=style.onerror=resolve;
      document.head.append(style);
    });
    guide = createGuide(()=>callPixy('rest'));
  });
  return pending.then(()=>{
    if (awake && document.body.dataset.screen!=='cosmos') guide.show(action);
  });
}

export function visitPixy(screen) {
  guide?.hide();
  if (screen==='cosmos') return;
  const url = new URL(location.href);
  const summon = url.searchParams.get('pixy');
  if (summon==='grove' || summon==='guide') {
    url.searchParams.delete('pixy');
    history.replaceState(history.state,'',url);
    callPixy(summon);
  } else if (awake) callPixy('visit');
}

// The separate playable streets have no app router. Rejoin an existing trip.
if (awake && location.pathname.includes("/xi/")) callPixy('visit');
