// ÌLÚ in three dimensions: Persephone (Baracus, 2026-12-10 †). First 3D slice of Expansion XI.
// Ben: "#3D please #3rdPerson expansion … #DAUGHTERPERSEPHONE I CROWN YOU #CANON". The hero is an original
// character drawn in code: a Black futurist heroine, red-light seams on black techwear, a cyan visor, locs tipped
// in Ariela's rose, a small gold circlet. Her aura carries her lineage as the author plays it (#DADDYGOJOKUNA +
// #MOMMYMAITREYA): an inner blue, an outer crimson, and the Maitreya's gold. No anime character's design is used.
// The city is the same seeded city as the 2D game (../world.js), lifted: 1 tile = 4 metres, roofs you can stand on.
// three.js is vendored as one static file (../vendor/three.min.js, MIT). The loop runs only while you play.
import * as THREE from '../vendor/three.min.js';
import { mountAwning } from '../awning/encounter.js';
import { createAwningArt } from '../awning/art.js';
import { generateCity, districtAt, DISTRICTS, TILE, N, PITCH, BLOCKS, T } from '../world.js';
import { ARTS, launchArt, advanceArts } from '../projectiles.js';
import { slideMove } from '../motion.js';
import { createDuel } from './emperor.js';
import { projectSigils } from '../../src/app/project-sigils.js';

const $ = s => document.querySelector(s);
const city = generateCity();
const S = 4 / TILE, U = 4, WORLD = N * U;           // 2D pixels → metres; metres per tile
const HSCALE = 4;                                     // building height units → metres
const coarse = matchMedia('(pointer: coarse)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const SAVE_KEY = 'xi.ilu.save.v1';

// ── Shared progress with the 2D city: threads held here are held there.
let save = {};
try { save = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); } catch {}
save.threads ||= [];
const held = new Set(save.threads);
const persist = () => { try { const cur = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); localStorage.setItem(SAVE_KEY, JSON.stringify({ ...cur, threads: [...held], persephone: { ...(cur.persephone || {}), seen: true } })); } catch {} };

// ── Renderer, or the honest fallback.
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, powerPreference: 'high-performance' }); } catch { renderer = null; }
if (!renderer || !renderer.getContext()) { $('#nogl').hidden = false; $('#title').hidden = true; throw new Error('No WebGL'); }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('#stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const awningArt = createAwningArt({ scene, THREE, scale: S });
let awning = null;
const FOG = new THREE.Color('#0b0720');
scene.background = new THREE.Color('#010103'); scene.fog = new THREE.FogExp2(FOG, coarse ? .016 : .012);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 600);
scene.add(new THREE.HemisphereLight('#6a5cff', '#2a0b1c', .9));
const moon = new THREE.DirectionalLight('#b8c4ff', .55); moon.position.set(-40, 80, 30); scene.add(moon);

// A black, moving starfield for the rooftop view too; still under reduced motion.
const skyPositions = []; let skySeed = 4711;
const skyRandom = () => { skySeed = (skySeed * 1664525 + 1013904223) >>> 0; return skySeed / 4294967296; };
for (let i = 0; i < 1600; i++) { const a = skyRandom() * TAU, y = .08 + skyRandom() * .92, r = Math.sqrt(1 - y * y) * 320; skyPositions.push(Math.cos(a) * r, y * 320, Math.sin(a) * r); }
const skyGeo = new THREE.BufferGeometry(); skyGeo.setAttribute('position', new THREE.Float32BufferAttribute(skyPositions, 3));
const sky = new THREE.Points(skyGeo, new THREE.PointsMaterial({ color: '#d8d6ff', size: .35, fog: false, toneMapped: false })); scene.add(sky);

// ── Height map: every BUILD tile knows how tall it is. Collision and roofs both read it.
const heightAt = new Float32Array(N * N);
for (const b of city.buildings) {
  const h = b.h * HSCALE;
  for (let ty = Math.round(b.y0 / TILE); ty < Math.round(b.y1 / TILE); ty++) for (let tx = Math.round(b.x0 / TILE); tx < Math.round(b.x1 / TILE); tx++) heightAt[ty * N + tx] = h;
}
const towerTiles = []; for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) if (city.tiles[ty * N + tx] === T.BUILD && !heightAt[ty * N + tx]) { heightAt[ty * N + tx] = city.tower.h * HSCALE; towerTiles.push([tx, ty]); }
const roofAt = (x, z) => { const tx = Math.floor(x / U), tz = Math.floor(z / U); return tx < 0 || tz < 0 || tx >= N || tz >= N ? 0 : heightAt[tz * N + tx]; };
const hAt = (x, z) => { const tx = Math.floor(x / U), tz = Math.floor(z / U); if (tx < 0 || tz < 0 || tx >= N || tz >= N) return 999; return heightAt[tz * N + tx]; };

// ── Ground: the 2D map, painted once at 20 px a tile.
function groundTexture() {
  const px = 20, c = document.createElement('canvas'); c.width = c.height = N * px; const g = c.getContext('2d');
  const fill = { [T.ROAD]: '#0d0c1c', [T.WALK]: '#1d1833', [T.BUILD]: '#0a0916', [T.PLAZA]: '#241a3c', [T.PARK]: '#0e2622', [T.WATER]: '#071a44' };
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const t = city.tiles[ty * N + tx], X = tx * px, Y = ty * px; g.fillStyle = fill[t]; g.fillRect(X, Y, px, px);
    if (t === T.ROAD) { const hx = ty % PITCH < 2, vx = tx % PITCH < 2;
      g.fillStyle = 'rgba(242,196,109,.7)'; if (hx && !vx && ty % PITCH === 0 && tx % 2) g.fillRect(X + 3, Y + px - 1, px - 6, 2); if (vx && !hx && tx % PITCH === 0 && ty % 2) g.fillRect(X + px - 1, Y + 3, 2, px - 6);
      g.fillStyle = 'rgba(238,232,219,.25)'; if (hx && !vx && (tx % PITCH === 2 || tx % PITCH === 8)) for (let i = 0; i < 4; i++) g.fillRect(X + 2 + i * 5, Y + 2, 2, px - 4); if (vx && !hx && (ty % PITCH === 2 || ty % PITCH === 8)) for (let i = 0; i < 4; i++) g.fillRect(X + 2, Y + 2 + i * 5, px - 4, 2); }
    else if (t === T.WALK) { g.fillStyle = 'rgba(126,249,255,.07)'; g.fillRect(X, Y, px, 1); g.fillRect(X, Y, 1, px); }
    else if (t === T.PLAZA) { g.strokeStyle = 'rgba(242,196,109,.28)'; g.beginPath(); g.arc(X + px / 2, Y + px / 2, px * .3, 0, TAU); g.stroke(); }
    else if (t === T.WATER) { g.fillStyle = 'rgba(126,249,255,.08)'; g.fillRect(X + (tx * 7 % px), Y + (ty * 5 % px), 6, 1); }
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), new THREE.MeshLambertMaterial({ map: groundTexture(), emissive: '#ffffff', emissiveIntensity: .0 }));
ground.material.emissiveMap = ground.material.map; ground.material.emissiveIntensity = .55;
ground.rotation.x = -Math.PI / 2; ground.position.set(WORLD / 2, 0, WORLD / 2); scene.add(ground);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshBasicMaterial({ color: '#040b24' })); sea.rotation.x = -Math.PI / 2; sea.position.set(WORLD / 2, -.05, WORLD / 2); scene.add(sea);

// ── Towers: one instanced box; the shader paints windows, neon edges and fog from world position.
const towerMat = new THREE.ShaderMaterial({
  uniforms: { fogColor: { value: FOG }, fogDensity: { value: scene.fog.density }, time: { value: 0 } },
  vertexShader: `
    varying vec3 vWorld; varying vec3 vLocal; varying vec3 vNormal; varying vec3 vNeon; varying float vSeed; varying vec3 vSize; varying float vDepth;
    void main() {
      vLocal = position; vNormal = normal;
      vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.0); vWorld = w.xyz;
      vNeon = instanceColor; vSeed = fract(instanceMatrix[3].x * .137 + instanceMatrix[3].z * .311);
      vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      vec4 mv = viewMatrix * w; vDepth = -mv.z; gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `
    uniform vec3 fogColor; uniform float fogDensity; uniform float time;
    varying vec3 vWorld; varying vec3 vLocal; varying vec3 vNormal; varying vec3 vNeon; varying float vSeed; varying vec3 vSize; varying float vDepth;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec3 wall = mix(vec3(.05,.045,.12), vec3(.09,.05,.11), vSeed);
      vec3 col = wall * (0.6 + 0.4 * max(dot(vNormal, normalize(vec3(-.4,.8,.3))), 0.0));
      // Edges: where two local coordinates sit at the box's skin, the neon runs.
      vec3 a = abs(vLocal) * 2.0; vec3 px = 0.06 / vSize;
      float ex = step(1.0 - px.x * 2.0, a.x), ey = step(1.0 - px.y * 1.2, a.y), ez = step(1.0 - px.z * 2.0, a.z);
      float edge = max(max(ex * ey, ey * ez), ex * ez);
      if (vNormal.y < 0.5) {
        vec2 p = abs(vNormal.x) > 0.5 ? vWorld.zy : vWorld.xy; p *= vec2(1.0 / 1.55, 1.0 / 2.1);
        vec2 cell = floor(p), f = fract(p);
        float win = step(.22, f.x) * step(f.x, .78) * step(.3, f.y) * step(f.y, .72) * step(1.2, vWorld.y);
        float h = hash(cell + floor(vSeed * 91.0 + .5));
        vec3 lit = h > .93 ? vec3(.91,.72,.81) : h > .86 ? vec3(.95,.77,.43) : h > .8 ? vec3(.5,.97,1.0) : vec3(1.0,.9,.7);
        col += win * step(.52, h) * lit * (0.55 + 0.45 * hash(cell + 3.0));
      } else {
        col = vec3(.06,.05,.13) + 0.05 * step(.92, fract(vWorld.x * .5)) + 0.05 * step(.92, fract(vWorld.z * .5));
      }
      col = mix(col, vNeon * 1.6, edge);
      float fog = 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth);
      gl_FragColor = vec4(mix(col, fogColor, fog * (1.0 - edge * .55)), 1.0);
    }`,
});
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
const towers = new THREE.InstancedMesh(boxGeo, towerMat, city.buildings.length);
{
  const m = new THREE.Matrix4(), c = new THREE.Color();
  city.buildings.forEach((b, i) => {
    const w = (b.x1 - b.x0) * S, d = (b.y1 - b.y0) * S, h = b.h * HSCALE;
    m.makeScale(w - .2, h, d - .2).setPosition((b.x0 + b.x1) / 2 * S, h / 2, (b.y0 + b.y1) / 2 * S);
    towers.setMatrixAt(i, m); towers.setColorAt(i, c.set(b.neon));
  });
}
scene.add(towers);

// ── Glow sprites: one radial texture, many colours. Signs: canvas text, cached.
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const glowSprite = (color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };
function signSprite(text, color) {
  const c = document.createElement('canvas'), g = c.getContext('2d'); g.font = '700 56px "Space Mono", monospace';
  const w = Math.ceil(g.measureText(text).width) + 40; c.width = w; c.height = 90; g.font = '700 56px "Space Mono", monospace';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = color; g.shadowBlur = 18; g.fillStyle = color; g.fillText(text, w / 2, 46); g.shadowBlur = 0; g.fillStyle = '#fff6e6'; g.globalAlpha = .5; g.fillText(text, w / 2, 46);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.set(w / 90 * 2.2, 2.2, 1); return s;
}
for (const b of city.buildings) if (b.sign) { const s = signSprite(b.sign, b.neon); s.position.set((b.x0 + b.x1) / 2 * S, b.h * HSCALE + 2, (b.y0 + b.y1) / 2 * S); scene.add(s); }
// Street lamps: one Points cloud.
{
  const pos = [], col = [], c = new THREE.Color();
  for (const l of city.lamps) { pos.push(l.x * S, 3.2, l.y * S); c.set(l.c); col.push(c.r, c.g, c.b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 4.5, map: glowTex, vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })));
}

// ── The adé tower: tiers of beads to a bird, a wheel of light, a gold beam at the sky.
const ade = new THREE.Group(); ade.position.set(city.tower.x * S, 0, city.tower.y * S); scene.add(ade);
{
  const tiers = 8, H = city.tower.h * HSCALE, beadGeo = new THREE.SphereGeometry(.28, 8, 6), beadCols = ['#f2c46d', '#e9b9ce', '#7ef9ff', '#e0452f'];
  for (let i = 0; i < tiers; i++) {
    const r = 6 * (1 - i / (tiers + 1.5)), h = H / tiers, y = i * h;
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(r * .92, r, h, 28, 1), new THREE.MeshLambertMaterial({ color: i % 2 ? '#1b1140' : '#2a1858', emissive: '#1a0b33' }));
    tier.position.y = y + h / 2; ade.add(tier);
    const n = 22 + i * 2, beads = new THREE.InstancedMesh(beadGeo, new THREE.MeshBasicMaterial(), n * 2), m = new THREE.Matrix4(), c = new THREE.Color();
    for (let k = 0; k < n * 2; k++) { const a = (k % n) / n * TAU + i * .3, yy = y + (k < n ? h * .25 : h * .75); m.makeTranslation(Math.cos(a) * r * .97, yy, Math.sin(a) * r * .97); beads.setMatrixAt(k, m); beads.setColorAt(k, c.set(beadCols[(k + i) % 4])); }
    ade.add(beads);
  }
  const bird = new THREE.Mesh(new THREE.ConeGeometry(.8, 3, 4), new THREE.MeshBasicMaterial({ color: '#f7e2a4' })); bird.position.y = H + 1.6; ade.add(bird);
  for (const side of [-1, 1]) { const wing = new THREE.Mesh(new THREE.BoxGeometry(3.2, .18, 1), new THREE.MeshBasicMaterial({ color: '#f7e2a4' })); wing.position.set(side * 1.6, H + 2, 0); wing.rotation.z = side * .35; ade.add(wing); }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(3.2, .12, 8, 48), new THREE.MeshBasicMaterial({ color: '#f2c46d' })); halo.rotation.x = Math.PI / 2; halo.position.y = H + 1; ade.add(halo); ade.userData.halo = halo;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 3.5, 260, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#f2c46d', transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.y = H + 130; ade.add(beam); ade.userData.beam = beam;
  const top = glowSprite('#f2c46d', 30, .9); top.position.y = H + 2; ade.add(top);
  const pl = new THREE.PointLight('#f2c46d', 400, 120, 1.6); pl.position.y = H + 4; ade.add(pl);
}

// ── The Stillpoint Dojo roof, seen in 3D: ivory ring, ember and mint arcs, two sparring figures. Their room is
// theirs; the city only shows the roof and links to it.
const dojoB = city.buildings.find(b => b.roof === 'dojo'), dojoTop = dojoB.h * HSCALE;
const dojo = new THREE.Group(); dojo.position.set((dojoB.x0 + dojoB.x1) / 2 * S, dojoTop + .05, (dojoB.y0 + dojoB.y1) / 2 * S); scene.add(dojo);
{
  const ring = new THREE.Mesh(new THREE.RingGeometry(6.4, 6.8, 64), new THREE.MeshBasicMaterial({ color: '#e8e3d6', side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; dojo.add(ring);
  const ember = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.6, 32, 1, 0, 1.2), new THREE.MeshBasicMaterial({ color: '#e5a181', side: THREE.DoubleSide })); ember.rotation.x = -Math.PI / 2; dojo.add(ember); dojo.userData.ember = ember;
  const mint = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.6, 32, 1, Math.PI, .7), new THREE.MeshBasicMaterial({ color: '#9fc8bb', side: THREE.DoubleSide })); mint.rotation.x = -Math.PI / 2; dojo.add(mint); dojo.userData.mint = mint;
  dojo.userData.fighters = ['#e5a181', '#e8e3d6'].map(col => { const f = new THREE.Mesh(new THREE.CapsuleGeometry(.35, 1.1, 4, 8), new THREE.MeshLambertMaterial({ color: '#0c1518', emissive: col, emissiveIntensity: .5 })); f.position.y = .9; dojo.add(f); return f; });
  const lbl = signSprite('STILLPOINT DOJO', '#e8e3d6'); lbl.position.y = 7; lbl.scale.multiplyScalar(.55); dojo.add(lbl);
}
const stair = new THREE.Group(); stair.position.set(city.dojo.x * S, 0, city.dojo.y * S); scene.add(stair);
{ const col = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 7, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#e5a181', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); col.position.y = 3.5; stair.add(col); const s = signSprite('ROOF ↑', '#e8e3d6'); s.position.y = 3; s.scale.multiplyScalar(.6); stair.add(s); }

// ── Threads: their project sigils, floating and turning.
const works = Object.fromEntries(city.threads.map(t => [t.id, { title: t.id.replace(/-/g, ' '), summary: '' }]));
fetch('../../data.json').then(r => r.ok ? r.json() : null).then(d => { for (const n of d?.nodes || []) if (works[n.id]) works[n.id] = { title: n.title, summary: n.summary || '' }; }).catch(() => {});
function sigilTexture(id) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.translate(64, 64); g.scale(2.4, 2.4); g.strokeStyle = '#fff3d6'; g.lineWidth = 1.8; g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#e9b9ce'; g.shadowBlur = 6;
  const s = projectSigils[id]; if (s) { for (const m of s.drawing.matchAll(/<path d="([^"]+)"/g)) g.stroke(new Path2D(m[1])); for (const m of s.drawing.matchAll(/<circle([^>]*)\/>/g)) { const at = k => Number((m[1].match(new RegExp(`${k}="(-?[\\d.]+)"`)) || [0, 0])[1]); g.beginPath(); g.arc(at('cx'), at('cy'), at('r'), 0, TAU); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const threadObjs = city.threads.map(t => {
  const grp = new THREE.Group(); grp.position.set(t.x * S, 1.6, t.y * S);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: sigilTexture(t.id), transparent: true, depthWrite: false })); sp.scale.set(2.2, 2.2, 1); grp.add(sp);
  grp.add(glowSprite('#e9b9ce', 6, .7));
  const col = new THREE.Mesh(new THREE.CylinderGeometry(.08, .08, 30, 6, 1, true), new THREE.MeshBasicMaterial({ color: '#e9b9ce', transparent: true, opacity: .25, blending: THREE.AdditiveBlending, depthWrite: false })); col.position.y = 15; grp.add(col);
  grp.visible = !held.has(t.id); scene.add(grp); return { t, grp };
});

// ── Persephone.
const skin = new THREE.MeshLambertMaterial({ color: '#5b3a26', emissive: '#1a0d07' });
const black = new THREE.MeshLambertMaterial({ color: '#121018', emissive: '#07060c' });
const seamMat = new THREE.MeshBasicMaterial({ color: '#ff2a3a' });
const visorMat = new THREE.MeshBasicMaterial({ color: '#7ef9ff' });
const gold = new THREE.MeshBasicMaterial({ color: '#f2c46d' });
const roseTip = new THREE.MeshBasicMaterial({ color: '#e9b9ce' });
const hairMat = new THREE.MeshLambertMaterial({ color: '#170d08' });
function limb(r, len, mat) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 8), mat); m.geometry.translate(0, -len / 2 - r * .5, 0); return m; }
const P = new THREE.Group(); scene.add(P);
const body = new THREE.Group(); P.add(body);
const hips = new THREE.Group(); hips.position.y = .95; body.add(hips);
const legL = limb(.13, .72, black), legR = limb(.13, .72, black); legL.position.x = -.14; legR.position.x = .14; hips.add(legL, legR);
for (const leg of [legL, legR]) { const seam = new THREE.Mesh(new THREE.BoxGeometry(.03, .7, .03), seamMat); seam.position.set(leg === legL ? -.13 : .13, -.45, 0); leg.add(seam); const boot = new THREE.Mesh(new THREE.BoxGeometry(.2, .12, .34), black); boot.position.set(0, -.98, .06); leg.add(boot); }
const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.26, .42, 4, 10), black); torso.position.y = 1.38; body.add(torso);
for (const x of [-.09, .09]) { const s = new THREE.Mesh(new THREE.BoxGeometry(.025, .5, .02), seamMat); s.position.set(x, 1.4, .25); body.add(s); }
const belt = new THREE.Mesh(new THREE.TorusGeometry(.26, .02, 6, 24), seamMat); belt.rotation.x = Math.PI / 2; belt.position.y = 1.14; body.add(belt);
const shoulders = new THREE.Group(); shoulders.position.y = 1.66; body.add(shoulders);
const armL = limb(.085, .5, black), armR = limb(.085, .5, black); armL.position.x = -.34; armR.position.x = .34; shoulders.add(armL, armR);
for (const arm of [armL, armR]) { const hand = new THREE.Mesh(new THREE.SphereGeometry(.08, 8, 6), skin); hand.position.y = -.68; arm.add(hand); const cuff = new THREE.Mesh(new THREE.TorusGeometry(.09, .015, 6, 16), seamMat); cuff.rotation.x = Math.PI / 2; cuff.position.y = -.58; arm.add(cuff); }
const neck = new THREE.Mesh(new THREE.CylinderGeometry(.08, .09, .14, 10), skin); neck.position.y = 1.76; body.add(neck);
const head = new THREE.Group(); head.position.y = 1.98; body.add(head);
head.add(new THREE.Mesh(new THREE.SphereGeometry(.2, 18, 14), skin));
const visor = new THREE.Mesh(new THREE.CylinderGeometry(.212, .212, .055, 24, 1, true, -1.2, 2.4), visorMat); visor.position.set(0, .02, 0); head.add(visor);
const circlet = new THREE.Mesh(new THREE.TorusGeometry(.2, .018, 6, 28), gold); circlet.rotation.x = Math.PI / 2 - .25; circlet.position.y = .12; head.add(circlet);
for (const x of [-.2, .2]) { const e = new THREE.Mesh(new THREE.TorusGeometry(.035, .008, 6, 12), gold); e.position.set(x, -.08, 0); head.add(e); }
const locs = [];
for (let i = 0; i < 14; i++) {
  const a = Math.PI * .15 + i / 13 * Math.PI * 1.7, loc = new THREE.Group(); loc.position.set(Math.sin(a) * .17, .1, Math.cos(a) * .17);
  const strand = limb(.035, .42 + (i % 3) * .06, hairMat); loc.add(strand);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(.045, 6, 5), roseTip); tip.position.y = -.5 - (i % 3) * .06; loc.add(tip);
  loc.rotation.x = Math.cos(a) * .35; loc.rotation.z = Math.sin(a) * .35; head.add(loc); locs.push(loc);
}
const crown = new THREE.Mesh(new THREE.SphereGeometry(.205, 16, 10, 0, TAU, 0, 1.2), hairMat); crown.position.y = .02; head.add(crown);
const auraLight = new THREE.PointLight('#e9b9ce', 30, 9, 2); auraLight.position.y = 1.4; P.add(auraLight);

// Her aura: particles rising in three colours.
const AURA_N = coarse ? 110 : 180;
const auraPos = new Float32Array(AURA_N * 3), auraCol = new Float32Array(AURA_N * 3), auraLife = new Float32Array(AURA_N), auraSeed = new Float32Array(AURA_N);
const AURA_COLS = ['#7ef9ff', '#ff2a3a', '#f2c46d', '#e9b9ce'].map(c => new THREE.Color(c));
for (let i = 0; i < AURA_N; i++) { auraLife[i] = Math.random(); auraSeed[i] = Math.random() * TAU; const c = AURA_COLS[i % 4]; auraCol.set([c.r, c.g, c.b], i * 3); }
const auraGeo = new THREE.BufferGeometry(); auraGeo.setAttribute('position', new THREE.BufferAttribute(auraPos, 3)); auraGeo.setAttribute('color', new THREE.BufferAttribute(auraCol, 3));
const auraMat = new THREE.PointsMaterial({ size: .2, map: glowTex, vertexColors: true, transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false });
const aura = new THREE.Points(auraGeo, auraMat); aura.frustumCulled = false; scene.add(aura);
const pillar = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.4, 40, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#f2c46d', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false })); pillar.position.y = 20; P.add(pillar);

// Afterimages: a few translucent silhouettes, reused.
const ghostMat = col => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
const ghosts = Array.from({ length: 8 }, () => { const gm = ghostMat('#7ef9ff'), g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CapsuleGeometry(.28, 1.2, 4, 8), gm); b.position.y = 1.1; const h = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), gm); h.position.y = 2; g.add(b, h); g.userData = { mat: gm, t: -9 }; scene.add(g); return g; });
let ghostI = 0;
function ghostAt(x, y, z, yaw, col = '#7ef9ff') { const g = ghosts[ghostI++ % ghosts.length]; g.position.set(x, y, z); g.rotation.y = yaw; g.userData.mat.color.set(col); g.userData.t = clock; }
// Shockwave rings and the red light line.
const waves = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.t = -9; scene.add(m); return m; });
let waveI = 0;
function wave(x, y, z, col = '#fff3c4', size = 14) { const w = waves[waveI++ % waves.length]; w.position.set(x, y + .1, z); w.material.color.set(col); w.userData = { t: clock, size }; }
const redLine = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
redLine.userData.t = -9; scene.add(redLine);

// ── Walkers and traffic, instanced.
const WALK_N = coarse ? 50 : 80, CAR_N = coarse ? 22 : 34;
const walkMesh = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.25, .9, 3, 6), new THREE.MeshLambertMaterial({ emissive: '#222', emissiveIntensity: 1 }), WALK_N); scene.add(walkMesh);
const walkers = [];
const walkable = (x, z) => { const tx = Math.floor(x / U), tz = Math.floor(z / U); if (tx < 0 || tz < 0 || tx >= N || tz >= N) return false; const t = city.tiles[tz * N + tx]; return t === T.WALK || t === T.PLAZA || t === T.PARK; };
function placeWalker(w, near) {
  for (let k = 0; k < 60; k++) { const x = near ? near.x + (Math.random() - .5) * 140 : Math.random() * WORLD, z = near ? near.z + (Math.random() - .5) * 140 : Math.random() * WORLD; if (walkable(x, z)) { w.x = x; w.z = z; w.a = Math.floor(Math.random() * 4) * Math.PI / 2; w.s = 1.2 + Math.random() * 1.2; w.dance = 0; return; } }
}
{ const c = new THREE.Color(); for (let i = 0; i < WALK_N; i++) { const w = {}; placeWalker(w); walkers.push(w); walkMesh.setColorAt(i, c.set(['#ff2a6d', '#7ef9ff', '#b18cff', '#9ef0c4', '#e9b9ce', '#f7ef6a'][i % 6])); } }
const carMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshLambertMaterial({ emissive: '#111' }), CAR_N); scene.add(carMesh);
const lights = new Float32Array(CAR_N * 4 * 3), lightCol = new Float32Array(CAR_N * 4 * 3);
const lightGeo = new THREE.BufferGeometry(); lightGeo.setAttribute('position', new THREE.BufferAttribute(lights, 3)); lightGeo.setAttribute('color', new THREE.BufferAttribute(lightCol, 3));
const carLights = new THREE.Points(lightGeo, new THREE.PointsMaterial({ size: 1.6, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); carLights.frustumCulled = false; scene.add(carLights);
const laneFor = (k, axis, dir) => (k * PITCH + (axis === 'x' ? (dir > 0 ? 1.5 : .5) : (dir > 0 ? .5 : 1.5))) * U;
const cars = [];
function placeCar(c, near) {
  c.axis = Math.random() < .5 ? 'x' : 'z'; c.dir = Math.random() < .5 ? 1 : -1;
  c.k = near ? clamp(Math.round(((c.axis === 'x' ? near.z : near.x) / U - 1) / PITCH) + Math.floor(Math.random() * 5) - 2, 0, BLOCKS) : Math.floor(Math.random() * (BLOCKS + 1));
  const along = near ? clamp((c.axis === 'x' ? near.x : near.z) + (Math.random() - .5) * 220, 8, WORLD - 8) : 8 + Math.random() * (WORLD - 16);
  const lane = laneFor(c.k, c.axis, c.dir); c.x = c.axis === 'x' ? along : lane; c.z = c.axis === 'x' ? lane : along; c.v = 10 + Math.random() * 8;
}
{ const c = new THREE.Color(); for (let i = 0; i < CAR_N; i++) { const car = { danfo: i % 4 === 0 }; placeCar(car); cars.push(car); carMesh.setColorAt(i, c.set(car.danfo ? '#f2c12e' : ['#ff2a6d', '#7ef9ff', '#b18cff', '#2a2350'][i % 4])); } }

// Rain: short streaks around the camera.
const RAIN_N = reduced ? 0 : coarse ? 500 : 900, rainPos = new Float32Array(RAIN_N * 6);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#9fb3e8', transparent: true, opacity: .35 })); rain.frustumCulled = false; scene.add(rain);
for (let i = 0; i < RAIN_N; i++) { rainPos[i * 6] = Math.random() * 60 - 30; rainPos[i * 6 + 1] = Math.random() * 40; rainPos[i * 6 + 2] = Math.random() * 60 - 30; }

// ── State and input.
const me = { x: city.spawn.x * S, y: 0, z: city.spawn.y * S, vy: 0, vx: 0, vz: 0, yaw: -Math.PI / 2, face: -Math.PI / 2, onGround: true, airJumps: 0, speed: 0, step: 0, coyote: 0, jumpBuf: 0, airStep: false, chain: 0, chainT: 0, shake: 0, lean: 0 };
const cam = { yaw: Math.PI / 2, pitch: .3, dist: innerWidth < innerHeight ? 10 : 8, fov: 62 };
let loopFrame = null;
let clock = 0, running = false, started = false, paused = false, last = 0, ase = 0, flare = 0, stepCd = 0, redCd = 0, hitstop = 0, district = '', toastT = 0, dash = null;
const projectiles = []; let selectedArt = 0, castCooldown = 0;
// ── 念戦 · the Nen battle (./emperor.js) and her laser. #NOGUNSALLOWED #LASERSMUST: light only.
let laserCd = 0, laserPose = 0;
const duel = createDuel({ THREE, scene, S, U, N, PITCH, heightAt, glowTex, reduced, coarse, me, $,
  note: (...a) => note(...a), buzz: ms => buzz(ms), say: (...a) => say(...a), cutIn: (...a) => cutIn(...a), wave: (...a) => wave(...a),
  gainAse: n => gainAse(n), getAse: () => ase, setAse: v => { ase = v; renderHud(); }, hitstop: t => { if (!reduced) hitstop = Math.max(hitstop, t); },
  dashing: () => !!dash && !dash.knock, knock: (dx, dz) => { dash = { t: 0, dur: .2, dx: dx * .6, dz: dz * .6, col: '#ff2a3a', knock: true }; },
  onWin: () => { try { const cur = JSON.parse(localStorage.getItem(SAVE_KEY) || '{}'); localStorage.setItem(SAVE_KEY, JSON.stringify({ ...cur, persephone: { ...(cur.persephone || {}), seen: true, emperor: true } })); } catch {} ase = 100; renderHud(); } });
const laserMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
const beamGeo = r => { const g = new THREE.CylinderGeometry(r, r, 1, 10, 1, true); g.translate(0, .5, 0); g.rotateX(Math.PI / 2); return g; };
const laser = new THREE.Group(), laserCore = new THREE.Mesh(beamGeo(.08), laserMat('#fff0f0', 0)), laserGlow = new THREE.Mesh(beamGeo(.38), laserMat('#ff2a3a', 0));
laser.add(laserCore, laserGlow); laser.userData.t = -9; scene.add(laser);
const laserHit = glowSprite('#ff2a3a', 5, 0); scene.add(laserHit);
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function fireLaser() {
  if (!started || paused || laserCd > 0) return;
  const cost = flare > 0 ? 0 : 10;
  if (ase < cost) { say('', '', '<b style="color:#ff2a3a">LASER</b>A line of light costs 10 Àṣẹ. Run a roof, sky-step, or hold a thread.', 2200); return; }
  let to = duel.laserTarget(), lantern = null;
  if (!to) {
    let bd = 46; for (const l of lanterns) { const lx = l.x * S, lz = l.y * S, d = Math.hypot(lx - me.x, lz - me.z); if (d < bd && Math.abs(angD(Math.atan2(lx - me.x, lz - me.z), me.yaw)) < .6) { bd = d; lantern = l; } }
    if (lantern) to = new THREE.Vector3(lantern.x * S, lantern.altitude, lantern.y * S);
    else { const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw); let k = 1; while (k < 45 && hAt(me.x + fx * k, me.z + fz * k) <= me.y + 1.3) k += .5; to = new THREE.Vector3(me.x + fx * k, me.y + 1.3, me.z + fz * k); }
  }
  me.yaw = Math.atan2(to.x - me.x, to.z - me.z); ase -= cost; laserCd = flare > 0 ? .15 : .3; laserPose = .35;
  const rx = Math.cos(me.yaw), rz = -Math.sin(me.yaw), from = new THREE.Vector3(me.x - rx * .36 + Math.sin(me.yaw) * .5, me.y + 1.45, me.z - rz * .36 + Math.cos(me.yaw) * .5);
  laser.position.copy(from); laser.lookAt(to); laser.scale.set(1, 1, from.distanceTo(to)); laser.userData.t = clock; laserHit.position.copy(to);
  wave(to.x, Math.max(0, to.y - 1.2), to.z, '#ff2a3a', 4);
  if (duel.fighting()) duel.strike(flare > 0 ? 'laserFlare' : 'laser');
  if (lantern) { lantern.until = clock + 2; lantern.hits++; }
  note(1760, .1, 'square', .012); note(880, .16, 'sawtooth', .018); buzz(6); renderHud();
}
const keys = new Set(), stick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0, mag: 0 }, look = { id: null, x: 0, y: 0 };
addEventListener('keydown', e => {
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); } return; }
  const k = e.key.toLowerCase(); keys.add(k); if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return;
  if (k === ' ') jump(); if (k === 'q') flashStep(); if (k === 'r') redLight(); if (k === 'f') castArt(); if (k === 'g') flareUp(); if (k === 'l') fireLaser(); if (k === 'b') duel.active() ? duel.stop() : duel.start(); if (['1', '2', '3'].includes(k)) { selectedArt = Number(k) - 1; renderHud(); } if (k === 'escape' || k === 'p') togglePause();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', () => keys.clear());
const pad = $('#pad'), ring = $('#ring'), knob = $('#knob'), lookEl = $('#look');
pad.addEventListener('pointerdown', e => { if (stick.id !== null) return; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; pad.setPointerCapture(e.pointerId); ring.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 60}px)`; ring.classList.add('on'); });
pad.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const m = Math.hypot(dx, dy), max = 52, now = performance.now();
  // A fast flick of the thumb is a flash step in that direction.
  if (m > max * 1.6 && stick.mag < .45 && now - (stick.t0 || 0) < 140) { stick.dx = dx / m; stick.dy = dy / m; stick.mag = 1; flashStep(); } if (m < max * .35) stick.t0 = now; if (m > max) { dx *= max / m; dy *= max / m; } stick.dx = dx / max; stick.dy = dy / max; stick.mag = Math.min(1, m / max); knob.style.transform = `translate(${dx}px, ${dy}px)`; });
const rel = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); knob.style.transform = ''; };
pad.addEventListener('pointerup', rel); pad.addEventListener('pointercancel', rel);
lookEl.addEventListener('pointerdown', e => { look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; lookEl.setPointerCapture(e.pointerId); });
lookEl.addEventListener('pointermove', e => { if (e.pointerId !== look.id) return; cam.yaw -= (e.clientX - look.x) * .006; cam.pitch = clamp(cam.pitch + (e.clientY - look.y) * .004, -.15, 1.2); look.x = e.clientX; look.y = e.clientY; });
const lrel = e => { if (e.pointerId === look.id) look.id = null; };
lookEl.addEventListener('pointerup', lrel); lookEl.addEventListener('pointercancel', lrel);
const tap = (sel, fn) => $(sel).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); fn(); });
tap('#btn-jump', () => (ase >= 100 && flare <= 0 && !me.onGround) ? flareUp() : jump()); tap('#btn-step', () => flashStep()); tap('#btn-red', () => redLight()); tap('#btn-pause', () => togglePause());
$('#btn-art').addEventListener('click', () => { selectedArt = (selectedArt + 1) % ARTS.length; renderHud(); });
$('#btn-cast').addEventListener('click', castArt);
tap('#btn-laser', () => fireLaser());
$('#btn-duel').addEventListener('click', () => { if (!started) begin(); duel.active() ? duel.stop() : duel.start(); $('#btn-duel').blur(); });
$('#duel-again').addEventListener('click', () => duel.start()); $('#duel-leave').addEventListener('click', () => duel.stop());
$('#begin').addEventListener('click', () => begin()); $('#resume').addEventListener('click', () => togglePause(false));
$('#thread-card').addEventListener('click', () => $('#thread-card').classList.remove('on'));

// ── Sound: a few synthesized notes.
let audio = null;
function note(f, dur = .18, type = 'triangle', vol = .05, when = 0) { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } const t0 = audio.currentTime + when, o = audio.createOscillator(), v = audio.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(v).connect(audio.destination); o.start(t0); o.stop(t0 + dur + .02); }
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };

// ── HUD.
function say(name, col, text, ms = 4200) { const t = $('#toast'); t.innerHTML = `${name ? `<b style="color:${col}">${name}</b>` : ''}<span>${text}</span>`; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
function renderHud() {
  const art = ARTS[selectedArt];
  $('#btn-art').textContent = `${selectedArt + 1} · ${art.name.toUpperCase()} ↻`;
  $('#btn-cast').textContent = `CAST · ${art.cost} ÀṢẸ`;
  $('#btn-cast').setAttribute('aria-disabled', String(ase < art.cost || castCooldown > 0));
  $('#art-cost').textContent = `${art.speed === 800 ? 'Fast spark' : art.speed === 420 ? 'Medium pulse' : 'Slow disc'} · aim at the floating lanterns. Misses cost. F cast · 1–3 choose.`;
  $('#ase').setAttribute('aria-valuenow', String(Math.round(ase)));
  $('#threads-count').textContent = `${held.size} / 13`;
  $('#ase b').style.width = (flare > 0 ? flare / 10 * 100 : ase) + '%'; $('#ase').classList.toggle('full', ase >= 100 && flare <= 0);
  $('#btn-red').classList.toggle('ready', ase >= 40 && redCd <= 0);
  const jb = $('#btn-jump'); const fl = ase >= 100 && flare <= 0; jb.classList.toggle('flare', fl); jb.textContent = fl && !me.onGround ? 'ÀṢẸ!' : 'JUMP';
}
function cutIn(kicker, name, gloss, col) { const el = $('#cutin'); el.style.setProperty('--cut', col); el.querySelector('small').textContent = kicker; el.querySelector('strong').textContent = name; el.querySelector('em').textContent = gloss; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
function showDistrict(id) { const d = DISTRICTS[id]; $('#district').textContent = d.name; $('#district-line').textContent = d.line; const box = $('#district').parentElement; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); }

// Shared aura arts; this rooftop route has practice lanterns, not the street's Wardens.
const lanterns = [], artMeshes = new Map();
const artGeometry = { spark: new THREE.ConeGeometry(.4, .9, 6), pulse: new THREE.IcosahedronGeometry(1.1, 1), disc: new THREE.TorusGeometry(1.5, .06, 6, 24) };
const artMaterial = Object.fromEntries(ARTS.map(a => [a.id, new THREE.MeshBasicMaterial({ color: a.color })]));
for (let i = 0; i < 3; i++) {
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(.55), new THREE.MeshBasicMaterial({ color: '#e9b9ce', wireframe: true }));
  mesh.position.set(me.x, 1.3, me.z - 8 - i * 7); scene.add(mesh);
  lanterns.push({ x: mesh.position.x / S, y: mesh.position.z / S, altitude: 1.3, radius: 5.5, mesh, until: 0, hits: 0 });
}
function castArt() {
  if (!started || paused || !running) return;
  const art = ARTS[selectedArt], result = launchArt(art, { x: me.x / S, y: me.z / S }, Math.atan2(Math.cos(me.yaw), Math.sin(me.yaw)), ase, castCooldown);
  if (!result) { if (ase < art.cost) say('', '', `${art.name} needs ${art.cost} Àṣẹ. Run a roof, sky-step, or hold a thread to refill.`, 2200); return; }
  ase = result.charge; castCooldown = result.cooldown; result.projectile.altitude = me.y + 1.2; projectiles.push(result.projectile);
  const mesh = new THREE.Mesh(artGeometry[art.id], artMaterial[art.id]); scene.add(mesh); artMeshes.set(result.projectile, mesh);
  renderHud(); note(art.speed, .12, 'sine', .03);
}
function updateArts(dt) {
  castCooldown = Math.max(0, castCooldown - dt);
  for (const p of projectiles) {
    advanceArts([p], dt, lanterns.filter(l => l.until <= clock && Math.abs(l.altitude - p.altitude) < 1).concat(duel.fighting() ? [duel.D.target] : []), (x, z, r) => {
      const xx = x * S, zz = z * S, rr = r * S;
      return [[0, 0], [rr, 0], [-rr, 0], [0, rr], [0, -rr]].some(([dx, dz]) => hAt(xx + dx, zz + dz) > p.altitude);
    }, l => { if (l.emperor) { duel.strike(p.art.id); return; } l.until = clock + 2; l.hits++; wave(l.x * S, l.altitude, l.y * S, p.art.color, 3); });
    const mesh = artMeshes.get(p); mesh.position.set(p.x * S, p.altitude, p.y * S);
    if (p.art.id === 'spark') mesh.rotation.set(0, -p.a, -Math.PI / 2);
    else mesh.rotation.set(Math.PI / 2, 0, reduced ? 0 : clock * 7);
  }
  for (let i = projectiles.length - 1; i >= 0; i--) if (!projectiles[i].alive) { scene.remove(artMeshes.get(projectiles[i])); artMeshes.delete(projectiles[i]); projectiles.splice(i, 1); }
  for (const l of lanterns) { l.mesh.material.color.set(l.until > clock ? '#9ef0c4' : '#e9b9ce'); if (!reduced) l.mesh.rotation.y = clock; }
}

// ── Moves.
const gainAse = n => { if (flare <= 0) ase = Math.min(100, ase + n); };
function jump() {
  if (!started || paused) return;
  if (!me.onGround && me.coyote <= 0 && me.airJumps <= 0) { me.jumpBuf = .14; return; }
  if (me.onGround || me.coyote > 0) { me.coyote = 0; me.vy = flare > 0 ? 26 : 21; me.onGround = false; me.airJumps = flare > 0 ? 2 : 1; note(520, .12, 'sine', .04); buzz(8); }
  else if (me.airJumps > 0) { me.airJumps--; me.vy = flare > 0 ? 22 : 17; wave(me.x, me.y, me.z, '#7ef9ff', 6); note(780, .14, 'sine', .04); note(1170, .16, 'sine', .03, .05); gainAse(3); buzz(10); }
}
function moveDir() {
  let x = 0, y = 0; if (keys.has('a')) x -= 1; if (keys.has('d')) x += 1; if (keys.has('w') || keys.has('arrowup')) y -= 1; if (keys.has('s') || keys.has('arrowdown')) y += 1;
  if (!x && !y && stick.mag > .12) { x = stick.dx; y = stick.dy; }
  const m = Math.hypot(x, y); if (m < .05) return null;
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  const k = Math.min(1, m); return { x: (rx * x - fx * y) / m * k, z: (rz * x - fz * y) / m * k, mag: k };
}
function flashStep() {
  if (!started || paused || stepCd > 0) return;
  const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, L = Math.hypot(d.x, d.z) || 1, dx = d.x / L, dz = d.z / L;
  // Killua-step rhythm (our own): step again inside the window to chain; the third is a flash.
  me.chain = me.chainT > 0 ? Math.min(3, me.chain + 1) : 1; me.chainT = 0;
  const reach = (flare > 0 ? 19 : 13) * (me.chain === 3 ? 1.35 : 1), cols = ['#7ef9ff', '#e9b9ce', '#fff3c4'];
  me.yaw = me.face = Math.atan2(dx, dz); dash = { from: { x: me.x, z: me.z }, t: 0, dur: .11, dx: dx * reach, dz: dz * reach, col: cols[me.chain - 1], chain: me.chain };
  if (moveDir()) { me.vx = dx * 17; me.vz = dz * 17; } else me.vx = me.vz = 0; // carry speed out of the step only while steering
  if (!me.onGround) { me.vy = Math.max(me.vy, 3); if (!me.airStep) { me.airStep = true; me.airJumps = Math.max(me.airJumps, 1); } }
  stepCd = me.chain < 3 ? .1 : flare > 0 ? .15 : .38; me.shake = Math.max(me.shake, .12 * me.chain);
  const pitch = [1320, 1568, 1976][me.chain - 1]; note(pitch, .07, 'sine', .03); note(pitch * 1.5, .09, 'sine', .02, .03); buzz(me.chain === 3 ? [10, 20, 30] : 8); gainAse(me.chain === 3 ? 8 : 2);
  if (me.chain === 3) { wave(me.x + dx * reach, me.y, me.z + dz * reach, '#fff3c4', 12); hitstop = reduced ? 0 : .05; cutIn('KILLUA STEP · 三歩一閃', 'THREE STEPS, ONE FLASH', 'Cyan, rose, gold. Lighter every time.', '#7ef9ff'); }
}
function redLight() {
  if (!started || paused || redCd > 0) return;
  if (ase < 40 && flare <= 0) { say('', '', '<b style="color:#ff2a3a">赤光</b>Red light needs 40 Àṣẹ. Run the roofs, take the threads.', 2400); return; }
  if (flare <= 0) ase -= 40;
  const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, L = Math.hypot(d.x, d.z) || 1, dx = d.x / L, dz = d.z / L;
  me.yaw = Math.atan2(dx, dz); const len = 30;
  dash = { from: { x: me.x, z: me.z }, t: 0, dur: .16, dx: dx * len, dz: dz * len, col: '#ff2a3a', red: { x: me.x, y: me.y + 1.2, z: me.z } };
  me.vy = Math.max(me.vy, 2); redCd = .9; hitstop = reduced ? 0 : .08;
  cutIn('TECHNIQUE · REDLIGHT', 'RED LIGHT · 赤光', 'A line of red light, drawn in one breath.', '#ff2a3a');
  note(196, .3, 'sawtooth', .03); note(392, .35, 'square', .02, .04); buzz([15, 20, 30]);
}
function flareUp() {
  if (!started || paused || ase < 100 || flare > 0) return;
  flare = 10; ase = 0; me.vy = Math.max(me.vy, 14); me.onGround = false; me.airJumps = 2; hitstop = reduced ? 0 : .14; cam.fov = 80;
  wave(me.x, me.y, me.z, '#f2c46d', 30); wave(me.x, me.y, me.z, '#ff2a3a', 22);
  for (const w of walkers) if (Math.hypot(w.x - me.x, w.z - me.z) < 30) w.dance = 3 + Math.random() * 2;
  cutIn('FLARE · PERSEPHONE', 'ÀṢẸ · 言出法随', 'Blue inside, red outside, gold all through.', '#f2c46d');
  note(392, .4, 'sawtooth', .03); note(587, .5, 'triangle', .05, .08); note(784, .7, 'triangle', .05, .16); note(1175, .9, 'sine', .04, .24); buzz([30, 30, 30, 30, 120]);
}
function begin() {
  document.body.classList.add('playing');
  if (started) return; started = true; $('#title').classList.add('gone'); setTimeout(() => { $('#title').hidden = true; }, 700);
  district = districtAt(me.x / S, me.z / S); showDistrict(district);
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  setTimeout(() => say('Avalokiteśvara', '#51dbea', held.size ? `Persephone. You already hold ${held.size} of 13; the city remembers from the flat side too.` : 'Persephone, on the Long Street. The roofs are low in the market and high at the heart. Jump twice to step on the sky.', 6000), 900);
  resume();
}
function resume() { if (running) return; running = true; last = performance.now(); loopFrame = requestAnimationFrame(loop); }
function pause() { running = false; cancelAnimationFrame(loopFrame); loopFrame = null; }
function togglePause(force) { if (!started) return; paused = force ?? !paused; $('#pause').hidden = !paused; if (paused) pause(); else resume(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (started && !paused) resume(); });

// ── Simulation.
const R = .38;
function blockedAt(x, z, y) {
  for (const [ox, oz] of [[R, 0], [-R, 0], [0, R], [0, -R], [R * .7, R * .7], [-R * .7, R * .7], [R * .7, -R * .7], [-R * .7, -R * .7]]) if (hAt(x + ox, z + oz) > y + .45) return true;
  return false;
}
function update(dt) {
  awning?.tick();
  clock += dt; updateArts(dt); stepCd = Math.max(0, stepCd - dt); me.coyote = Math.max(0, me.coyote - dt); me.jumpBuf = Math.max(0, me.jumpBuf - dt); me.chainT = Math.max(0, me.chainT - dt); me.shake = Math.max(0, me.shake - dt * 1.6); redCd = Math.max(0, redCd - dt);
  if (flare > 0) { flare = Math.max(0, flare - dt); if (!flare) say('', '', 'The flare settles. Àṣẹ fills again with every roof you run.', 2600); }
  if (keys.has('arrowleft')) cam.yaw += dt * 2.2; if (keys.has('arrowright')) cam.yaw -= dt * 2.2;
  // Moving: run, sprint, or the dash in progress.
  let mx = 0, mz = 0;
  if (dash) {
    const k = Math.min(dash.dur - dash.t, dt) / dash.dur; mx = dash.dx * k; mz = dash.dz * k; dash.t += dt;
    if (Math.random() < .7) ghostAt(me.x, me.y, me.z, me.yaw, dash.col);
    if (dash.t >= dash.dur) { if (dash.chain) me.chainT = .45; if (dash.from && duel.fighting()) duel.strike(dash.red ? (flare > 0 ? 'redFlare' : 'red') : 'step', dash.from, { x: me.x + mx, z: me.z + mz }); if (dash.red) { const a = dash.red, b = { x: me.x + mx, y: me.y + 1.2, z: me.z + mz }, len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); redLine.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); redLine.scale.set(1, len, 1); redLine.lookAt(b.x, b.y, b.z); redLine.rotateX(Math.PI / 2); redLine.userData.t = clock; wave(b.x, me.y, b.z, '#ff2a3a', 12); } dash = null; }
  } else {
    // Momentum: quick to start, a short glide to stop, looser in the air.
    const d = moveDir(), sprint = d && (keys.has('shift') || d.mag > .85), sp = (sprint ? 17 : 10.5) * (flare > 0 ? 1.45 : 1);
    const tx = d ? d.x * sp : 0, tz = d ? d.z * sp : 0, acc = (me.onGround ? (d ? 70 : 46) : 24) * dt;
    const ex = tx - me.vx, ez = tz - me.vz, el = Math.hypot(ex, ez); if (el > acc && acc > 0) { me.vx += ex / el * acc; me.vz += ez / el * acc; } else if (acc > 0) { me.vx = tx; me.vz = tz; }
    mx = me.vx * dt; mz = me.vz * dt; me.speed = Math.hypot(me.vx, me.vz); if (d) me.yaw = Math.atan2(d.x, d.z);
  }
  const moved = slideMove(me.x, me.z, mx, mz, (x, z) => blockedAt(x, z, me.y));
  // Vault: pushing into a wall you can almost reach lifts you onto it, so roofs flow into roofs.
  const want = Math.hypot(mx, mz), got = Math.hypot(moved.x - me.x, moved.y - me.z); let vaulted = false;
  if (want > 1e-3 && got < want * .5 && !dash?.knock) {
    const ux = mx / want, uz = mz / want, top = hAt(me.x + ux * .8, me.z + uz * .8), rise = top - me.y;
    if (rise > .45 && rise < (me.onGround ? 1.8 : 4.2) && me.vy < 10 && top < 900) { vaulted = true; me.y = top + .02; me.vy = 4; me.x += ux * .55; me.z += uz * .55; wave(me.x, me.y, me.z, '#e9b9ce', 5); gainAse(3); note(988, .1, 'sine', .03); buzz(6); me.shake = Math.max(me.shake, .1); }
    else if (!dash) { me.vx *= .3; me.vz *= .3; }
  }
  if (!vaulted) { me.x = moved.x; me.z = moved.y; }
  me.x = clamp(me.x, 1, WORLD - 1); me.z = clamp(me.z, 1, WORLD - 1);
  duel.update(dt); laserCd = Math.max(0, laserCd - dt); laserPose = Math.max(0, laserPose - dt);
  // Gravity, roofs and the ground. A flare floats a little.
  me.vy -= (flare > 0 ? 34 : 44) * dt; me.y += me.vy * dt;
  let floor = 0; for (const [ox, oz] of [[0, 0], [R * .6, 0], [-R * .6, 0], [0, R * .6], [0, -R * .6]]) floor = Math.max(floor, Math.min(hAt(me.x + ox, me.z + oz), me.y + .45 + Math.max(0, -me.vy * dt)));
  if (me.y <= floor) { const landing = !me.onGround; if (landing && me.vy < -18) { wave(me.x, floor, me.z, floor > 0 ? '#e9b9ce' : '#7ef9ff', 8); buzz(12); me.shake = Math.max(me.shake, Math.min(.35, -me.vy * .01)); } me.y = floor; me.vy = 0; me.onGround = true; me.airJumps = 0; me.airStep = false; if (landing && me.jumpBuf > 0) { me.jumpBuf = 0; jump(); } } else { if (me.onGround && me.vy <= 0) me.coyote = .12; me.onGround = false; }
  if (me.onGround && me.y > .5 && me.speed > 0) gainAse(dt * 4);
  me.step += dt * me.speed * 1.1;
  // District, threads, the Dojo.
  const d2 = districtAt(me.x / S, me.z / S); if (d2 !== district) { district = d2; showDistrict(d2); }
  for (const o of threadObjs) {
    o.grp.rotation.y += dt; o.grp.position.y = 1.6 + Math.sin(clock * 2 + o.t.x) * .3;
    if (!held.has(o.t.id) && Math.hypot(o.grp.position.x - me.x, o.grp.position.z - me.z) < 2.2 && me.y < 4) take(o);
  }
  const nearStair = Math.hypot(stair.position.x - me.x, stair.position.z - me.z) < 3;
  const onDojo = me.y > dojoTop - .5 && Math.hypot(dojo.position.x - me.x, dojo.position.z - me.z) < 9;
  $('#dojo-door').classList.toggle('on', nearStair || onDojo);
  if (onDojo && !update.dojoSaid) { update.dojoSaid = true; say('The Seventh Seat', '#ee7f86', 'You climbed the long way onto the Dojo roof. The sparring is theirs; the door is open.', 4600); }
  // The city lives.
  stepWalkers(dt); stepCars(dt);
  if (clock % 1 < dt) renderHud();
}
function take(o) {
  held.add(o.t.id); o.grp.visible = false; persist(); gainAse(25); renderHud();
  note(784, .5, 'sine', .05); note(1175, .7, 'sine', .04, .09); note(1568, .9, 'sine', .03, .18); buzz([15, 30, 15]); wave(o.grp.position.x, me.y, o.grp.position.z, '#e9b9ce', 10);
  const w = works[o.t.id], svg = projectSigils[o.t.id] ? `<svg viewBox="-22 -22 44 44" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${projectSigils[o.t.id].drawing}</g></svg>` : '';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const card = $('#thread-card'); card.innerHTML = `<div class="sigil">${svg}</div><p class="eyebrow">THREAD ${held.size} OF 13 · HELD BY PERSEPHONE</p><h2>${esc(w.title)}</h2>${w.summary ? `<p>${esc(w.summary)}</p>` : ''}<small>Tap to keep running</small>`;
  card.classList.add('on'); setTimeout(() => card.classList.remove('on'), 6000);
}
function stepWalkers(dt) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  walkers.forEach((w, i) => {
    if (Math.hypot(w.x - me.x, w.z - me.z) > 150) placeWalker(w, { x: me.x, z: me.z });
    if (w.dance > 0) { w.dance -= dt; }
    else { const nx = w.x + Math.sin(w.a) * w.s * dt, nz = w.z + Math.cos(w.a) * w.s * dt; if (walkable(nx, nz) && Math.random() > dt * .15) { w.x = nx; w.z = nz; } else w.a += (Math.random() < .5 ? 1 : -1) * Math.PI / 2; }
    const hop = w.dance > 0 ? Math.abs(Math.sin(clock * 12 + i)) * .6 : 0;
    q.setFromAxisAngle(up, w.dance > 0 ? clock * 8 + i : w.a); p.set(w.x, .7 + hop, w.z); m.compose(p, q, s); walkMesh.setMatrixAt(i, m);
  });
  walkMesh.instanceMatrix.needsUpdate = true;
}
function stepCars(dt) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), red = [1, .16, .22], warm = [1, .95, .82];
  cars.forEach((c, i) => {
    if (Math.hypot(c.x - me.x, c.z - me.z) > 220) placeCar(c, { x: me.x, z: me.z });
    const ahead = Math.hypot(c.x + (c.axis === 'x' ? c.dir * 5 : 0) - me.x, c.z + (c.axis === 'z' ? c.dir * 5 : 0) - me.z) < 3 && me.y < 2;
    const v = ahead ? 0 : c.v, prev = c.axis === 'x' ? c.x : c.z;
    if (c.axis === 'x') c.x += c.dir * v * dt; else c.z += c.dir * v * dt;
    const now = c.axis === 'x' ? c.x : c.z, centre = k => (k * PITCH + 1) * U, mm = Math.round((now / U - 1) / PITCH);
    if (mm >= 0 && mm <= BLOCKS && (prev - centre(mm)) * (now - centre(mm)) <= 0 && prev !== now) {
      const edge = (c.dir > 0 && mm === BLOCKS) || (c.dir < 0 && mm === 0);
      if (edge || Math.random() < .3) { const opts = [1, -1].filter(nd => c.k + nd >= 0 && c.k + nd <= BLOCKS), nd = opts[Math.floor(Math.random() * opts.length)]; c.axis = c.axis === 'x' ? 'z' : 'x'; c.dir = nd; const old = c.k; c.k = mm; if (c.axis === 'x') c.z = laneFor(mm, 'x', nd); else c.x = laneFor(mm, 'z', nd); void old; }
    }
    const yaw = c.axis === 'x' ? (c.dir > 0 ? Math.PI / 2 : -Math.PI / 2) : (c.dir > 0 ? 0 : Math.PI);
    q.setFromAxisAngle(up, yaw); s.set(c.danfo ? 2.2 : 1.8, c.danfo ? 1.9 : 1.1, c.danfo ? 4.6 : 3.6); p.set(c.x, s.y / 2 + .15, c.z); m.compose(p, q, s); carMesh.setMatrixAt(i, m);
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), L = s.z / 2;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([f, side], j) => { const o = (i * 4 + j) * 3; lights[o] = c.x + fx * L * f + rx * .6 * side; lights[o + 1] = .7; lights[o + 2] = c.z + fz * L * f + rz * .6 * side; lightCol.set(f > 0 ? warm : red, o); });
  });
  carMesh.instanceMatrix.needsUpdate = true; lightGeo.attributes.position.needsUpdate = true; lightGeo.attributes.color.needsUpdate = true;
}

// ── Drawing.
// Heel sparks and speed lines: the run should feel as fast as it is.
const TRAIL_N = 90, trailPos = new Float32Array(TRAIL_N * 3).fill(-99), trailVel = new Float32Array(TRAIL_N * 3), trailLife = new Float32Array(TRAIL_N), trailCol = new Float32Array(TRAIL_N * 3), TRAIL_C = ['#7ef9ff', '#e9b9ce', '#ff2a3a'].map(c => new THREE.Color(c));
let trailT = 0, trailI = 0;
const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({ size: .35, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); trail.frustumCulled = false; scene.add(trail);
const speedLines = Object.assign(document.createElement('div'), { className: 'speed-lines' }); speedLines.setAttribute('aria-hidden', 'true'); document.body.appendChild(speedLines);
const camPos = new THREE.Vector3(), target = new THREE.Vector3();
function animate(dt) {
  awningArt.render();
  const decorationDt = reduced ? 0 : dt, phase = reduced ? 0 : clock;
  sky.position.set(me.x, 0, me.z); sky.rotation.y = phase * .001;
  // Persephone's body: a run that leans, a jump that tucks, locs that trail.
  P.position.set(me.x, me.y, me.z); P.rotation.y = 0;
  { const turn = Math.atan2(Math.sin(me.yaw - me.face), Math.cos(me.yaw - me.face)); me.face += turn * Math.min(1, dt * 16); me.lean = lerp(me.lean, clamp(-turn * me.speed * .05, -.35, .35), Math.min(1, dt * 8)); }
  body.rotation.y = me.face; body.rotation.z = me.lean;
  const run = me.speed > 0 && me.onGround, sw = run ? Math.sin(me.step) * .9 : 0;
  legL.rotation.x = me.onGround ? sw : -.7; legR.rotation.x = me.onGround ? -sw : .2;
  armL.rotation.x = me.onGround ? -sw * .8 : -2.2; armR.rotation.x = laserPose > 0 ? -1.5 : me.onGround ? sw * .8 : -2.2;
  armL.rotation.z = me.onGround ? .08 : .5; armR.rotation.z = me.onGround ? -.08 : -.5;
  body.position.y = run ? Math.abs(Math.cos(me.step)) * .08 : Math.sin(phase * 2) * .02;
  body.rotation.x = 0; torso.rotation.x = dash ? .5 : run ? .18 : 0;
  locs.forEach((l, i) => { l.rotation.x = .3 + (run ? .5 + Math.sin(clock * 9 + i) * .15 : Math.sin(phase * 1.5 + i) * .05) - (me.vy < 0 ? -.4 : 0); });
  const pulse = 1 + Math.sin(phase * 3) * .15;
  auraLight.intensity = (flare > 0 ? 120 : 20 + ase * .5) * pulse; auraLight.color.set(flare > 0 ? '#f2c46d' : dash?.red ? '#ff2a3a' : '#e9b9ce');
  // Aura particles spiral up from her feet.
  const level = flare > 0 ? 1.6 : .35 + ase / 140;
  for (let i = 0; i < AURA_N; i++) {
    auraLife[i] += decorationDt * (.5 + level * .6); if (auraLife[i] > 1) { auraLife[i] -= 1; auraSeed[i] = Math.random() * TAU; }
    const l = auraLife[i], a = auraSeed[i] + l * 4 * (i % 2 ? 1 : -1), r = (i % 4 < 1 ? .35 : .7) * (1 + level * .6) * (1 - l * .4);
    auraPos[i * 3] = me.x + Math.cos(a) * r; auraPos[i * 3 + 1] = me.y + l * (2.4 + level * 2.2); auraPos[i * 3 + 2] = me.z + Math.sin(a) * r;
  }
  auraGeo.attributes.position.needsUpdate = true; auraMat.size = .16 + level * .14;
  pillar.material.opacity = flare > 0 ? (.05 + Math.sin(clock * 10) * .015) * Math.min(1, flare / 1.5) : 0;
  for (const g of ghosts) { const age = clock - g.userData.t; g.userData.mat.opacity = age < .45 ? .45 * (1 - age / .45) : 0; }
  for (const w of waves) { const age = clock - w.userData.t; if (age < .7) { const k = age / .7, sz = (w.userData.size || 14) * (.15 + k); w.scale.set(sz, sz, sz); w.material.opacity = 1 - k; } else w.material.opacity = 0; }
  { const age = clock - redLine.userData.t; redLine.material.opacity = age < 1.4 ? (1 - age / 1.4) * .9 : 0; }
  ade.userData.halo.rotation.z += decorationDt * .4; ade.userData.beam.material.opacity = (held.size === 13 ? .32 : .16) + Math.sin(clock * 1.3) * .03;
  dojo.userData.ember.rotation.z = clock * .9; dojo.userData.mint.rotation.z = clock * .9;
  dojo.userData.fighters.forEach((f, i) => { const a = clock * .7 + i * Math.PI; f.position.x = Math.cos(a) * 2.2; f.position.z = Math.sin(a) * 2.2; f.position.y = .9 + Math.abs(Math.sin(clock * 3 + i)) * .3; });
  towerMat.uniforms.time.value = clock;
  duel.animate(dt, clock);
  { const age = clock - laser.userData.t, k = age < .28 ? 1 - age / .28 : 0; laserCore.material.opacity = k; laserGlow.material.opacity = k * .55; laserGlow.scale.x = laserGlow.scale.y = 1 + (1 - k) * 1.5; laserHit.material.opacity = k; laserHit.scale.setScalar(3 + (1 - k) * 4); }
  // Rain falls around the camera.
  for (let i = 0; i < RAIN_N; i++) { const o = i * 6; rainPos[o + 1] -= dt * 38; if (rainPos[o + 1] < 0) { rainPos[o] = camera.position.x + Math.random() * 60 - 30; rainPos[o + 1] = 30 + Math.random() * 10; rainPos[o + 2] = camera.position.z + Math.random() * 60 - 30; } rainPos[o + 3] = rainPos[o] - .1; rainPos[o + 4] = rainPos[o + 1] - .9; rainPos[o + 5] = rainPos[o + 2]; }
  if (RAIN_N) rainGeo.attributes.position.needsUpdate = true;
  // The camera: behind and above, pulled in if a tower stands between.
  target.set(me.x, me.y + 1.7, me.z);
  const duelCam = duel.camera(cam, camPos, target, dt);
  if (duelCam === 'cine') { camera.position.lerp(camPos, Math.min(1, dt * 3)); camera.lookAt(target); camera.fov = cam.fov = lerp(cam.fov, 58, Math.min(1, dt * 3)); camera.updateProjectionMatrix(); return; }
  let dist = (duelCam === 'lock' ? cam.dist + (camera.aspect < 1 ? 4 : 2) : cam.dist) + (flare > 0 ? 2 : 0) + Math.min(2, me.speed * .06);
  const ox = Math.sin(cam.yaw) * Math.cos(cam.pitch), oy = Math.sin(cam.pitch), oz = Math.cos(cam.yaw) * Math.cos(cam.pitch);
  for (let s = 1; s <= 10; s++) { const k = s / 10 * dist; if (roofAt(target.x + ox * k, target.z + oz * k) > target.y + oy * k - .3) { dist = Math.max(1.6, k - .6); break; } }
  camPos.set(target.x + ox * dist, Math.max(.6, target.y + oy * dist), target.z + oz * dist);
  camera.position.lerp(camPos, Math.min(1, dt * 10));
  if (me.shake > 0 && !reduced) { const k = me.shake * .6; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; }
  camera.lookAt(target); if (!reduced) camera.rotateZ(me.lean * .25);
  const fast = clamp((me.speed - 9) / 10, 0, 1);
  cam.fov = lerp(cam.fov, (camera.aspect < 1 ? 72 : 62) + fast * 9 + (dash ? 14 : 0) + (flare > 0 ? 6 : 0), Math.min(1, dt * 6)); camera.fov = cam.fov; camera.updateProjectionMatrix();
  speedLines.style.opacity = reduced ? 0 : Math.min(.85, fast * .5 + (dash ? .6 : 0)); speedLines.style.setProperty('--sl', dash?.col || (flare > 0 ? '#f2c46d' : '#e9b9ce'));
  // Sparks off her heels when she really runs.
  trailT -= dt; if (me.onGround && fast > .5 && trailT <= 0) { trailT = .035; const i = trailI++ % TRAIL_N, c = TRAIL_C[trailI % 3]; trailPos.set([me.x + (Math.random() - .5) * .4, me.y + .1, me.z + (Math.random() - .5) * .4], i * 3); trailVel.set([(Math.random() - .5) * 3, 2 + Math.random() * 3, (Math.random() - .5) * 3], i * 3); trailLife[i] = .45; trailCol.set([c.r, c.g, c.b], i * 3); }
  for (let i = 0; i < TRAIL_N; i++) if (trailLife[i] > 0) { trailLife[i] -= dt; trailVel[i * 3 + 1] -= 9 * dt; for (let k = 0; k < 3; k++) trailPos[i * 3 + k] += trailVel[i * 3 + k] * dt; if (trailLife[i] <= 0) trailPos[i * 3 + 1] = -99; }
  trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;
}
function resize() { const w = innerWidth, h = innerHeight; cam.dist = w < h ? 10 : 8; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
function loop(now) {
  loopFrame = null;
  if (!running) return;
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  if (hitstop > 0) hitstop -= dt; else update(dt);
  animate(hitstop > 0 ? 0 : dt);
  renderer.render(scene, camera);
  if (running) loopFrame = requestAnimationFrame(loop);
}

awning = mountAwning({
  getPosition: () => ({ x: me.x / S, y: me.z / S }),
  available: () => started && !paused && !duel.active() && me.onGround && me.y < 1,
  onOpen: () => { paused = true; pause(); keys.clear(); stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); look.id = null; },
  onClose: () => { paused = false; if (!document.hidden) resume(); },
});
// Before you begin: the city, lit, from a slow angle on the street.
cam.yaw = 0; me.yaw = Math.PI; cam.pitch = .22; animate(0.016); camera.position.copy(camPos); camera.lookAt(target); renderer.render(scene, camera);
$('#controls-hint').textContent = coarse ? 'Left thumb: run. Right thumb: look. JUMP twice to step on the sky. STEP: flash step. 赤光: red light (40 Àṣẹ). Full Àṣẹ: JUMP in the air to flare.' : 'WASD run · drag to look · Space jump, again to sky-step · Shift sprint · Q flash step · R red light · F cast · 1–3 art · G flare · Esc pause';
renderHud();
$('#begin').disabled = false; $('#begin').removeAttribute('aria-busy'); $('#begin').textContent = held.size ? `Run back in (${held.size}/13 held)` : 'Run in';
window.__p = { awning, duel, fireLaser, projectiles, castArt, lanterns, me, cam, city, jump, flashStep, redLight, flareUp, begin, set ase(v) { ase = v; renderHud(); }, get ase() { return ase; }, held, togglePause, threadObjs, take };
