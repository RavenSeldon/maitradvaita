import { random, gaussian, attractorPoints, particleBudget } from './stellar-model.js';
import { realms } from './realms.js';
import { projectDepth, placeDepthDoors } from './depth-model.js';

// Cached point data, one render on layout/resize, no continuous draw loop.
function surface(canvas, width, height) {
  const dpr = Math.min(window.devicePixelRatio || 1, width < 650 ? 2 : 2.5);
  canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  return ctx;
}
const rgb = hex => hex.match(/[a-f\d]{2}/gi).map(n => parseInt(n, 16));
function glow(c, x, y, radius, color, alpha) {
  const g = c.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, `rgba(${color},${alpha})`);
  g.addColorStop(.12, `rgba(${color},${alpha * .4})`);
  g.addColorStop(.45, `rgba(${color},${alpha * .08})`);
  g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}
function star(c, x, y, size, color, flare = false) {
  if (size > .85) glow(c, x, y, size * 9, color, .38);
  c.fillStyle = `rgba(${color},.9)`;
  c.beginPath(); c.arc(x, y, Math.max(.3, size * .58), 0, Math.PI * 2); c.fill();
  if (!flare) return;
  c.save(); c.translate(x, y); c.rotate(.13);
  const length = size * 12;
  const g = c.createLinearGradient(-length, 0, length, 0);
  g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(.5, `rgba(${color},.8)`); g.addColorStop(1, `rgba(${color},0)`);
  c.fillStyle = g; c.fillRect(-length, -.28, length * 2, .56);
  c.rotate(Math.PI / 2); c.fillRect(-length, -.28, length * 2, .56);
  c.restore();
}
export function drawStars(canvas) {
  const w = innerWidth, h = innerHeight, c = surface(canvas, w, h), rand = random(108);
  const palette = ['173,199,238', '233,225,208', '255,207,151'];
  for (let i = 0; i < Math.min(2600, w * h / 580); i++) {
    const x = rand() * w, y = rand() * h, lum = rand();
    const color = palette[Math.floor(rand() * palette.length)];
    if (lum > .988) star(c, x, y, .8 + rand() * .65, color, lum > .995);
    else {
      const size = .2 + rand() * .65;
      c.globalAlpha = .1 + Math.pow(lum, 3) * .65;
      c.fillStyle = `rgb(${color})`; c.fillRect(x, y, size, size);
      c.globalAlpha = 1;
    }
  }
}
function galaxy(c, x, y, radius, color, seed, type) {
  const rand = random(seed), tint = rgb(color).join(',');
  c.save(); c.translate(x, y);
  const angle = { spiral: -.35, 'edge-on': -.6, globular: 0, irregular: -.3, shell: -.4, ring: .35, pinwheel: .15 }[type];
  c.rotate(angle);
  const squash = { spiral: .6, 'edge-on': .19, globular: .95, irregular: .82, shell: .48, ring: .72, pinwheel: .83 }[type];
  c.scale(1, squash);
  glow(c, 0, 0, radius * 1.5, tint, type === 'globular' ? .45 : .24);
  const count = type === 'globular' ? 5600 : 4200;
  for (let i = 0; i < count; i++) {
    let r, a, px, py;
    const u = rand();
    if (type === 'globular') {
      r = Math.min(radius * 1.15, Math.abs(gaussian(rand)) * radius * .4); a = rand() * Math.PI * 2;
    } else if (type === 'edge-on') {
      r = Math.pow(u, .75) * radius * 1.3; a = rand() * Math.PI * 2;
    } else if (type === 'ring') {
      r = radius * (.75 + gaussian(rand) * .065); a = rand() * Math.PI * 2;
    } else if (type === 'shell') {
      r = radius * ([.32, .59, .86][i % 3] + gaussian(rand) * .035); a = rand() * Math.PI * 1.65 + .15;
    } else if (type === 'irregular') {
      const knot = i % 4;
      px = ([-.55, -.05, .38, .65][knot] + gaussian(rand) * .21) * radius;
      py = ([.15, -.35, .12, -.22][knot] + gaussian(rand) * .2) * radius;
    } else {
      r = Math.pow(u, .65) * radius;
      const arms = type === 'pinwheel' ? 5 : 2;
      a = Math.floor(rand() * arms) * Math.PI * 2 / arms + r / radius * (type === 'pinwheel' ? 3.4 : 5) + gaussian(rand) * .23;
    }
    if (px === undefined) { px = Math.cos(a) * r; py = Math.sin(a) * r; }
    const distance = Math.hypot(px, py) / radius;
    const core = distance < .22 && type !== 'ring';
    const shade = core ? '255,236,205' : type === 'pinwheel' && i % 3 === 0 ? '145,194,255' : type === 'irregular' && i % 4 === 0 ? '233,147,191' : tint;
    c.fillStyle = `rgba(${shade},${.13 + Math.max(0, 1 - distance) * .35 + rand() * .25})`;
    const size = .3 + rand() * .65; c.fillRect(px, py, size, size);
  }
  if (type === 'edge-on') {
    c.fillStyle = '#000c'; c.fillRect(-radius * 1.3, 1, radius * 2.6, radius * .09);
  }
  if (type !== 'ring' && type !== 'shell') glow(c, 0, 0, radius * .3, '255,233,200', .65);
  c.restore();
  if (!['ring', 'shell', 'irregular'].includes(type)) star(c, x, y, .85, tint);
}
export function drawRealm(canvas, id) {
  const realm = realms.find(r => r.id === id);
  if (!realm) return;
  const { width, height } = canvas.getBoundingClientRect();
  if (!width || !height) return;
  const c = surface(canvas, width, height);
  galaxy(c, width / 2, height / 2, Math.min(width, height) * .4, realm.color, 130 + realms.indexOf(realm) * 42, realm.galaxy);
}
export function drawPalace(canvas) {
  const box = canvas.getBoundingClientRect(), { width: w, height: h } = box;
  if (!w || !h) return;
  const c = surface(canvas, w, h), rand = random(20261205), count = particleBudget(w);
  const points = attractorPoints(count), mobile = w < 650;
  const sx = mobile ? w * .5 : w * .32, sy = h * .45;
  const cx = w / 2, cy = h / 2;
  // A luminous, two-lobed stellar river. A slight perspective tilt makes depth
  // visible; clustered grain carries its shape rather than wireframe outlines.
  const project = (x, y, z) => [cx + (x + z * .13) * sx, cy - y * sy + x * h * .1];
  c.globalCompositeOperation = 'screen';
  const colors = ['158,191,232', '217,225,237', '220,190,146', '174,155,196'];
  for (let i = 0; i < count; i++) {
    const offset = i * 3;
    const x = points[offset], y = points[offset + 1], z = points[offset + 2];
    const scatter = i % 7 === 0 ? .045 : .008;
    const [px, py] = project(x + gaussian(rand) * scatter, y + gaussian(rand) * scatter, z);
    const color = colors[z > .4 ? 2 : x > .1 ? 0 : i % 9 === 0 ? 3 : 1];
    const depth = .24 + (z + 1) * .19;
    const size = .4 + Math.pow(rand(), 5) * 1.0;
    c.fillStyle = `rgba(${color},${depth})`; c.fillRect(px, py, size, size);
    if (i % 90 === 0) glow(c, px, py, 6 + rand() * 9, color, .035);
    if (i % 4100 === 0) star(c, px, py, .7 + rand() * .7, color, true);
  }
  c.globalCompositeOperation = 'source-over';
  // Local stellar nuclei sit beneath the actual DOM doors, so phone layouts
  // retain the same visual anchors without overlap or off-screen hit targets.
  document.querySelectorAll('.realm-star .star-orb').forEach((orb, i) => {
    const r = orb.getBoundingClientRect(), x = r.x + r.width / 2 - box.x, y = r.y + r.height / 2 - box.y;
    const realm = realms[i];
    galaxy(c, x, y, mobile ? 39 : 58, realm.color, 130 + i * 42, realm.galaxy);
  });
  canvas.dataset.particles = String(count + realms.length * 4200 + 1400);

}

// Rushi's orbit/projection design, adapted to the existing Canvas renderer.
// Cache grain and galaxy textures once; project both nuclei and their DOM doors.
export const orbitSeconds = 180;
// Signed period in seconds, apparent tilt, and number of tilts per turn.
const spins = {
  spiral:    [ 144, .05, 2],
  'edge-on': [-240, .12, 1],
  globular:  [ 195, .17, 2],
  irregular: [-165, .08, 3],
  shell:     [ 270, .09, 1],
  ring:      [-210, .18, 2],
  pinwheel:  [ 120, .04, 3],
};

export function createPalaceScene(canvas) {
  const orbit=canvas.parentElement.querySelector('.sanctum-orbit');
  const links=[...canvas.parentElement.querySelectorAll('.realm-star')];
  const textures=realms.map((realm,i)=>{
    const tile=document.createElement('canvas');tile.width=tile.height=192;
    galaxy(tile.getContext('2d'),96,96,56,realm.color,130+i*42,realm.galaxy);return tile;
  });
  let ctx,w,h,sx,sy,obstacle,cloud=[],anchors=[];
  function resize(){
    links.forEach(el=>{el.style.removeProperty('left');el.style.removeProperty('top');});
    const box=canvas.getBoundingClientRect();w=box.width;h=box.height;if(!w||!h)return;
    ctx=surface(canvas,w,h);sx=w<650?w*.5:w*.32;sy=h*.45;
    const hub=canvas.parentElement.querySelector('.sanctum').getBoundingClientRect();
    obstacle={x:w/2,y:h/2+10,w:hub.width+8,h:hub.height+36};
    const points=attractorPoints(w<650?7000:14000),rand=random(20261205);cloud=[];
    for(let i=0;i<points.length;i+=3){
      const z=points[i+2]*.65,scale=1+z/4;
      cloud.push({x:(points[i]+points[i+2]*.13+gaussian(rand)*.012)*scale,
        y:(-points[i+1]+points[i]*h*.1/sy+gaussian(rand)*.012)*scale,z,
        color:i%4,size:.45+rand()*.5});
    }
    anchors=links.map((el,i)=>{
      const r=el.getBoundingClientRect(),orb=el.querySelector('.star-orb').getBoundingClientRect();
      const x=orb.x+orb.width/2-box.x,y=orb.y+orb.height/2-box.y;
      const z=Math.sin(i*Math.PI*2/links.length)*.85,scale=1+z/4;
      return {el,i,x:(x-w/2)/sx*scale,y:(y-h/2)/sy*scale,z,
        offset:r.y+r.height/2-(orb.y+orb.height/2),half:r.width/2,height:r.height};
    });
    // Solve the entrance pose once per resize. Never move a link under the reader.
    anchors=placeDepthDoors(anchors.map(a=>{
      const q=projectDepth(a,0);return {...a,q,x:w/2+q.x*sx,y:h/2+q.y*sy+a.offset,w:a.half*2,h:a.height};
    }).sort((a,b)=>a.q.z-b.q.z),w,h,obstacle).reverse();
    for(const a of anchors){
      const x=a.x;
      a.size=(w<650?128:192)*Math.max(.65,Math.min(1.15,a.q.scale));
      a.el.style.left=`${x}px`;a.el.style.top=`${a.y}px`;
      a.el.style.zIndex=String(10+Math.round((2-a.q.z)*10));
    }
  }
  function draw(yaw){
    if(!ctx)return;
    // The entrance freezes CSS animations. Share the visible map's pausable clock.
    if(orbit) orbit.style.rotate=canvas.closest('.hide-myth') ? '' : yaw+'rad';
    ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='screen';
    const colors=['rgba(158,191,232,.5)','rgba(217,225,237,.5)','rgba(220,190,146,.45)','rgba(174,155,196,.45)'];
    for(let color=0;color<4;color++){
      ctx.fillStyle=colors[color];
      for(const p of cloud){if(p.color!==color)continue;const q=projectDepth(p,yaw);
        ctx.fillRect(w/2+q.x*sx,h/2+q.y*sy,p.size*q.scale,p.size*q.scale);}
    }
    ctx.globalCompositeOperation='source-over';
    for(const a of anchors){
      const [period,tilt,cycles]=spins[realms[a.i].galaxy];
      const phase=yaw*orbitSeconds/period;
      ctx.save();
      ctx.translate(a.x,a.y-a.offset);
      ctx.rotate(phase);
      ctx.scale(1,1-tilt*Math.sin(phase*cycles));
      ctx.globalAlpha=Math.max(.45,Math.min(1,a.q.scale));
      ctx.drawImage(textures[a.i],-a.size/2,-a.size/2,a.size,a.size);
      // One bright grain makes the spin readable even in nearly circular clusters.
      star(ctx,a.size*.21,0,1.35,rgb(realms[a.i].color).join(','));
      ctx.restore();
    }
  }
  return {resize,draw,destroy(){orbit?.style.removeProperty('rotate');links.forEach(el=>{el.style.removeProperty('left');el.style.removeProperty('top');el.style.removeProperty('z-index');});}};
}
export function ornament(grammar = 'knot', color = '#d8bf8c') {
  let paths = '';
  if (grammar === 'triad') {
    for (const [x, y] of [[90, 48], [50, 112], [130, 112]]) paths += `<circle cx="${x}" cy="${y}" r="35"/><circle cx="${x}" cy="${y}" r="28"/>`;
    paths += '<path d="M90 48 50 112 130 112Z"/>';
  } else if (grammar === 'nested') {
    for (let i = 0; i < 7; i++) paths += `<ellipse cx="90" cy="85" rx="${18 + i * 8}" ry="${18 + i * 8}" transform="translate(${i * 2 - 6} 0)"/>`;
    paths += '<path d="M20 85H160M90 15V155" stroke-dasharray="2 6"/>';
  } else {
    for (let i = 0; i < 6; i++) paths += `<ellipse cx="90" cy="85" rx="61" ry="25" transform="rotate(${i * 30} 90 85)"/>`;
  }
  return `<svg viewBox="0 0 180 170" fill="none" stroke="${color}" stroke-width=".65" aria-hidden="true">${paths}<circle cx="90" cy="85" r="3" fill="${color}"/></svg>`;
}
