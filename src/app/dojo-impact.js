// Localized graphic accents from the authoritative exchange ledger, not an inferred hit.
// Shared by both renderers; no particles, new timer, postprocessing or simulation change.
const STYLES=Object.freeze({
  'strike-hit':{target:'enemy',color:'#b9e6ff',size:1},
  'counter-hit':{target:'enemy',color:'#ffe5a2',size:1.12},
  'release-hit':{target:'enemy',color:'#f7c4ff',size:1.22},
  perfect:{target:'player',color:'#9cfff0',size:1.15},
  early:{target:'player',color:'#c4e6ff',size:.8},
  caught:{target:'player',color:'#ff8db2',size:.9},
  'low-breath':{target:'player',color:'#ff8db2',size:.9},
  exposed:{target:'player',color:'#ff8db2',size:.9},
});
export const ACCENT_LIFETIME=.22;
// Twelve sharp, open-centred radial facets, deterministic and shared across views.
export const ACCENT_TRIANGLES=Object.freeze(Array.from({length:12},(_,i)=>{
  const a=i*Math.PI/6+Math.PI/12,inner=i%2?.54:.47,outer=i%3===0?1.24:.92;
  const point=(angle,r)=>[Math.cos(angle)*r,Math.sin(angle)*r];
  return Object.freeze([point(a-.032,inner),point(a+.032,inner),point(a,outer)].map(Object.freeze));
}));
export function contactAccents(s,quiet=false){
  if(s.phase!=='playing')return [];
  const chosen=new Set(),result=[];
  for(let i=(s.review?.events.length||0)-1;i>=0;i--){
    const event=s.review.events[i],style=STYLES[event.kind];
    if(event.round!==s.round||!style||chosen.has(style.target))continue;
    // Rendering trails the fixed-step simulation by at most one tick. A new
    // confirmed contact can appear immediately, but never carry over into a new round.
    const age=Math.max(0,s.time-event.time);
    if(age>=ACCENT_LIFETIME)continue;
    chosen.add(style.target);
    const progress=age/ACCENT_LIFETIME;
    const body=s[style.target];
    result.push({...style,x:body.x,y:body.y,kind:event.kind,
      scale:style.size*(quiet?.82:.74+progress*.5),opacity:quiet?.57:.79*(1-progress)});
  }
  return result;
}
