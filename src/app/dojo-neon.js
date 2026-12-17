// Original synth-lit architecture for the dojo. Static, scoped, no downloaded art.
export const NEON = Object.freeze({
  ink:'#070919', cyan:'#38e7ff', magenta:'#f74bb9', gold:'#f9e779',
  pale:'#eaffff', dusk:'#211338',
});

// A narrow, asymmetric district sign made of original angular circuits.
// Coordinates are normalized to the texture and shared by both lighting colours.
export const PANEL_TRACES = Object.freeze([
  [[.12,.14],[.38,.14],[.55,.23],[.88,.23]],
  [[.12,.28],[.29,.28],[.46,.38],[.69,.38]],
  [[.10,.76],[.35,.76],[.54,.65],[.88,.65]],
  [[.48,.84],[.66,.94],[.88,.94]],
  [[.88,.10],[.88,.17]], [[.12,.83],[.12,.91]],
]);

export function makeNeonPanel(document, accent, alternate) {
  const canvas=document.createElement('canvas');canvas.width=192;canvas.height=384;
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.fillStyle=NEON.ink;c.fillRect(0,0,w,h);
  const glow=c.createLinearGradient(0,0,w,h);glow.addColorStop(0,accent+'24');glow.addColorStop(.5,'#00000000');glow.addColorStop(1,alternate+'14');c.fillStyle=glow;c.fillRect(0,0,w,h);
  function trace(points,color,width,blur=0) {
    c.beginPath();c.moveTo(points[0][0]*w,points[0][1]*h);
    for(const [x,y] of points.slice(1))c.lineTo(x*w,y*h);
    c.strokeStyle=color;c.lineWidth=width;c.lineJoin='bevel';c.lineCap='square';
    c.shadowColor=color;c.shadowBlur=blur;c.stroke();c.shadowBlur=0;
  }
  trace([[.07,.07],[.91,.07],[.91,.92],[.78,.97],[.07,.97],[.07,.07]],accent,2,9);
  PANEL_TRACES.forEach((points,i)=>trace(points,i%3===0?alternate:accent,i%3===0?3:2,7));
  // An original split diamond on a quiet dark center: no third-party insignia.
  trace([[.5,.41],[.72,.52],[.5,.63],[.28,.52],[.5,.41]],alternate,5,11);
  trace([[.5,.46],[.62,.52],[.5,.58],[.38,.52],[.5,.46]],NEON.pale,2,4);
  for(let i=0;i<7;i++){c.fillStyle=i<2?alternate:accent;c.fillRect(w*(.13+i*.07),h*.09,w*.032,h*.007);}
  return canvas;
}
