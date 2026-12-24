import { landingDial } from './violet-dial.js';
import { mountCityHud } from './city-hud.js';
import { cityTravelSpeed, followCityHeading, createCombatFacing } from './travel-motion.js';
import { mountCityVoices } from './city-voices.js';
import { mountPauseMenu } from '../pause-menu.js';
import { createProgress, paintAse } from '../progress.js';
// ÌLÚ in three dimensions: Persephone (Baracus, 2026-12-10 †). First 3D slice of Expansion XI.
// Ben: "#3D please #3rdPerson expansion … #DAUGHTERPERSEPHONE I CROWN YOU #CANON". The hero is an original
// original character direction was a Black futurist heroine, red-light seams, a cyan visor, locs tipped
// in Ariela's rose, a small gold circlet. Her aura carries her lineage as the author plays it (#DADDYGOJOKUNA +
// #MOMMYMAITREYA): an inner blue, an outer crimson, and the Maitreya's gold. No anime character's design is used.
// Current avatar: Raven Seldon, adapted by Codex from Ben’s Vision Kid reference; see docs/LINEAGE.md.
// The city is the same seeded city as the 2D game (../world.js), lifted: 1 tile = 4 metres, roofs you can stand on.
// three.js is vendored as one static file (../vendor/three.min.js, MIT). The loop runs only while you play.
import * as THREE from '../vendor/three.min.js';
import { mountAwning } from '../awning/encounter.js';
import { createAwningArt } from '../awning/art.js';
import { generateCity, districtAt, DISTRICTS, TILE, N, PITCH, BLOCKS, T } from '../world.js';
import { ARTS, launchArt, advanceArts } from '../projectiles.js';
import { slideMove } from '../motion.js';
import { createDuel } from './emperor.js';
import { BLUE_RULES, blueReady, pickPullTarget, pullHeight, createBlueFX } from './blue-light.js';
import { createBaal, freshBaal, baalStep, BAAL_RULES } from './baal.js';
import { createLanternRow } from './kabuki.js';
import { GANG, nearGang, createGalaxyGang } from './galaxy-gang.js';
import { emit } from './moments.js';
import { DISCO, beatAt, flipped, discoOn, createDisco } from './disco.js';
import { LOVE, createLoveBeacon } from './love-beacon.js';
import { ORACLE, fortuneFor, oracleSecret, createOracle } from './oracle.js';
import { createOrcaSky } from './orca-sky.js';
import { TIDES, TIDE_BEATS, tidesShouldStart, lookingUp, tidePhase, orcaPose, createAstralTides } from './astral-tides.js';
import { NOT_TWO, notTwoReady, notTwoHits, createNotTwoFX } from './not-two.js';
import { createStreetLife } from './street-life.js';
import { createHero } from './hero.js';
import { createCityDetail } from './city-detail.js';
import { mountStepSchool } from './step-school.js';
import { createStepEffects } from './step-effects.js';
import { createNeighborhood } from './neighborhood.js';
import { createResident, posePartner } from './residents.js';
import { residentGeometry } from './city-wardrobe.js';
import { createDojoFloor, createRoofSparrer } from './dojo-floor.js';
import { createDojoSanctuary, createStairGate } from './crystal-dojo.js';
import { freshKata, beginKata, advanceKata, currentKata, kataHits, KATA_MOVES } from './light-kata-state.js';
import { createKataFX } from './light-kata-fx.js';
import { createPost, createInk, createNightSky, neonEnvironment, wetAsphalt, createWetStreets, createHorizonGlow } from './look.js';
import { projectSigils } from '../../src/app/project-sigils.js';

const $ = s => document.querySelector(s);
const city = generateCity();
const S = 4 / TILE, U = 4, WORLD = N * U;           // 2D pixels → metres; metres per tile
const HSCALE = 4;                                     // building height units → metres
const coarse = matchMedia('(pointer: coarse)').matches;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const progress = createProgress(undefined, window);
const held = progress.threads;
const persist = () => progress.patch({ persephone: { ...progress.snapshot().persephone, seen: true } });

// ── Renderer, or the honest fallback.
let renderer;
try { renderer = new THREE.WebGLRenderer({ antialias: !coarse, powerPreference: 'high-performance' }); } catch { renderer = null; }
if (!renderer || !renderer.getContext()) { $('#nogl').hidden = false; $('#title').hidden = true; throw new Error('No WebGL'); }
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
$('#stage').appendChild(renderer.domElement);
const scene = new THREE.Scene();
const awningArt = createAwningArt({ scene, THREE, scale: S });
let awning = null, school = null;
const FOG = new THREE.Color('#080b16');
scene.background = new THREE.Color('#010103'); scene.fog = new THREE.FogExp2(FOG, coarse ? .016 : .012);
const camera = new THREE.PerspectiveCamera(62, 1, .1, 600);
scene.add(new THREE.HemisphereLight('#8799c4', '#211a22', 1.0));
const moon = new THREE.DirectionalLight('#eadcca', 1.5); moon.position.set(-40, 80, 30); scene.add(moon);

const sky = createNightSky({ THREE, scene, camera, reduced, coarse, radius: 320 });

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
  const px = 28, c = document.createElement('canvas'); c.width = c.height = N * px; const g = c.getContext('2d');
  const fill = { [T.ROAD]: '#11151b', [T.WALK]: '#272b30', [T.BUILD]: '#0b0e15', [T.PLAZA]: '#24252a', [T.PARK]: '#0e2622', [T.WATER]: '#071a44' };
  for (let ty = 0; ty < N; ty++) for (let tx = 0; tx < N; tx++) {
    const t = city.tiles[ty * N + tx], X = tx * px, Y = ty * px; g.fillStyle = fill[t]; g.fillRect(X, Y, px, px);
    if (t === T.ROAD) { const hx = ty % PITCH < 2, vx = tx % PITCH < 2;
      g.fillStyle = 'rgba(242,196,109,.7)'; if (hx && !vx && ty % PITCH === 0 && tx % 2) g.fillRect(X + 3, Y + px - 1, px - 6, 2); if (vx && !hx && tx % PITCH === 0 && ty % 2) g.fillRect(X + px - 1, Y + 3, 2, px - 6);
      g.fillStyle = 'rgba(238,232,219,.25)'; if (hx && !vx && (tx % PITCH === 2 || tx % PITCH === 8)) for (let i = 0; i < 4; i++) g.fillRect(X + 2 + i * 5, Y + 2, 2, px - 4); if (vx && !hx && (ty % PITCH === 2 || ty % PITCH === 8)) for (let i = 0; i < 4; i++) g.fillRect(X + 2, Y + 2 + i * 5, px - 4, 2); }
    else if (t === T.WALK) { g.fillStyle = 'rgba(126,249,255,.07)'; g.fillRect(X, Y, px, 1); g.fillRect(X, Y, 1, px); }
    else if (t === T.PLAZA) { g.strokeStyle = 'rgba(242,196,109,.28)'; g.beginPath(); g.arc(X + px / 2, Y + px / 2, px * .3, 0, TAU); g.stroke(); }
    else if (t === T.WATER) { g.fillStyle = 'rgba(126,249,255,.08)'; g.fillRect(X + (tx * 7 % px), Y + (ty * 5 % px), 6, 1); }
  }
  // Fine seeded asphalt grain and seams make light read as a surface, not a flat board.
  let seed = 89;
  for (let i = 0; i < 100000; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; const x = seed % c.width; seed = (seed * 1664525 + 1013904223) >>> 0; const y = seed % c.height; g.fillStyle = i % 2 ? '#c2c9d00c' : '#00000020'; g.fillRect(x,y,1,1); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = renderer.capabilities.getMaxAnisotropy(); return tex;
}
const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD, WORLD), new THREE.MeshLambertMaterial({ color: '#707888', map: groundTexture(), emissive: '#ffffff', emissiveIntensity: .0 }));
ground.material.emissiveMap = ground.material.map; ground.material.emissiveIntensity = .12;
ground.rotation.x = -Math.PI / 2; ground.position.set(WORLD / 2, 0, WORLD / 2); scene.add(ground);
const sea = new THREE.Mesh(new THREE.PlaneGeometry(2000, 2000), new THREE.MeshBasicMaterial({ color: '#040b24' })); sea.rotation.x = -Math.PI / 2; sea.position.set(WORLD / 2, -.05, WORLD / 2); scene.add(sea);

// ── Towers: one instanced box; the shader paints windows, neon edges and fog from world position.
const towerMat = new THREE.ShaderMaterial({
  uniforms: { fogColor: { value: FOG }, fogDensity: { value: scene.fog.density }, time: { value: 0 }, linearOut: { value: 0 } },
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
    uniform vec3 fogColor; uniform float fogDensity; uniform float time; uniform float linearOut;
    varying vec3 vWorld; varying vec3 vLocal; varying vec3 vNormal; varying vec3 vNeon; varying float vSeed; varying vec3 vSize; varying float vDepth;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec3 wall = mix(vec3(.045,.055,.075), vec3(.09,.075,.075), vSeed);
      vec3 col = wall * (0.6 + 0.4 * max(dot(vNormal, normalize(vec3(-.4,.8,.3))), 0.0));
      // Edges: where two local coordinates sit at the box's skin, the neon runs.
      vec3 a = abs(vLocal) * 2.0; vec3 px = 0.06 / vSize;
      float ex = step(1.0 - px.x * 2.0, a.x), ey = step(1.0 - px.y * 1.2, a.y), ez = step(1.0 - px.z * 2.0, a.z);
      float edge = max(max(ex * ey, ey * ez), ex * ez);
      if (vNormal.y < 0.5) {
        vec2 p = abs(vNormal.x) > 0.5 ? vWorld.zy : vWorld.xy; p = vec2(p.x / 1.55, (p.y - 3.1) / 3.3);
        vec2 cell = floor(p), f = fract(p);
        float win = step(.18, f.x) * step(f.x, .82) * step(.26, f.y) * step(f.y, .76) * step(3.5, vWorld.y);
        float mullionV = 1.0 - step(.47, f.x) * step(f.x, .53);
        float mullionH = 1.0 - step(.50, f.y) * step(f.y, .55);
        float blinds = 0.78 + 0.22 * smoothstep(.26, .76, f.y);
        float slats = 1.0 - 0.16 * step(.72, fract(f.y * 14.0)) * step(.52, f.y);
        float h = hash(cell + floor(vSeed * 91.0 + .5));
        vec3 lit = h > .94 ? vec3(.88,.26,.38) : h > .86 ? vec3(.96,.74,.42) : h > .81 ? vec3(.42,.82,.92) : vec3(.98,.82,.56);
        col += win * mullionV * mullionH * blinds * slats * step(.62, h) * lit * (0.24 + 0.42 * hash(cell + 3.0));
        float floorLine = step(.96, fract((vWorld.y - 3.1) / 3.3));
        col *= 1.0 - floorLine * .38;
      } else {
        col = vec3(.06,.05,.13) + 0.05 * step(.92, fract(vWorld.x * .5)) + 0.05 * step(.92, fract(vWorld.z * .5));
      }
      col = mix(col, vNeon * .4, edge * .65);
      float fog = 1.0 - exp(-fogDensity * fogDensity * vDepth * vDepth);
      col = mix(col, fogColor, fog * (1.0 - edge * .55));
      if (linearOut > .5) col = pow(max(col, vec3(0.0)), vec3(2.2));
      gl_FragColor = vec4(col, 1.0);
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
const cityDetail = createCityDetail({ THREE, scene, city, S, coarse, reduced });
const post = createPost({ THREE, renderer, scene, camera, coarse, reduced, preserveBlack: true, onLinear: on => { towerMat.uniforms.linearOut.value = on ? 1 : 0; document.body.classList.toggle('post-on', on); } });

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
let lampCloud = null;
{
  const pos = [], col = [], c = new THREE.Color();
  for (const l of city.lamps) { pos.push(l.x * S, 3.2, l.y * S); c.set(l.c); col.push(c.r, c.g, c.b); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  scene.add(new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.2, map: glowTex, vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })));
  lampCloud = { geo, base: Float32Array.from(col) };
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
  dojo.add(createDojoFloor(THREE));
  dojo.add(createDojoSanctuary(THREE));
  const ember = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.6, 32, 1, 0, 1.2), new THREE.MeshBasicMaterial({ color: '#e5a181', side: THREE.DoubleSide })); ember.rotation.x = -Math.PI / 2; dojo.add(ember); dojo.userData.ember = ember;
  const mint = new THREE.Mesh(new THREE.RingGeometry(5.2, 5.6, 32, 1, Math.PI, .7), new THREE.MeshBasicMaterial({ color: '#9fc8bb', side: THREE.DoubleSide })); mint.rotation.x = -Math.PI / 2; dojo.add(mint); dojo.userData.mint = mint;
  dojo.userData.fighters = ['ember', 'ivory'].map(stance => { const figure = createRoofSparrer(THREE, stance); dojo.add(figure); return figure; });
  const lbl = signSprite('STILLPOINT DOJO', '#e8e3d6'); lbl.position.y = 7; lbl.scale.multiplyScalar(.55); dojo.add(lbl);
}
const stair = new THREE.Group(); stair.position.set(city.dojo.x * S, 0, city.dojo.y * S); scene.add(stair);
{ stair.add(createStairGate(THREE)); const s = signSprite('ROOF ↑', '#e8e3d6'); s.position.y = 3.9; s.scale.multiplyScalar(.55); stair.add(s); }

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
const hero = createHero({ THREE, scene, flowingTravel: true }), P = hero.root, combatFacing = createCombatFacing();
const drawDial=landingDial(THREE,scene,reduced);
let lastTriple=null;
const stepEffects = createStepEffects({ THREE, scene, glowTex, reduced });
const kataFX = createKataFX({ THREE, scene, reduced });
const auraLight = new THREE.PointLight('#e6c294', 4, 8.5, 2); auraLight.position.set(0, 1.9, 0.55); P.add(auraLight);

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
const ghosts = Array.from({ length: 8 }, () => { const gm = ghostMat('#7ef9ff'), g = hero.silhouette(gm); Object.assign(g.userData, { mat: gm, t: -9 }); scene.add(g); return g; });
let ghostI = 0;
function ghostAt(x, y, z, yaw, col = '#7ef9ff') { const g = ghosts[ghostI++ % ghosts.length]; g.userData.capture(); g.position.set(x, y, z); g.rotation.y = yaw; g.userData.mat.color.set(col); g.userData.t = clock; }
// Shockwave rings and the red light line.
const waves = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.userData.t = -9; scene.add(m); return m; });
let waveI = 0;
function wave(x, y, z, col = '#fff3c4', size = 14) { const w = waves[waveI++ % waves.length]; w.position.set(x, y + .1, z); w.material.color.set(col); w.userData = { t: clock, size }; }
const redLine = new THREE.Mesh(new THREE.CylinderGeometry(.12, .12, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
redLine.userData.t = -9; scene.add(redLine);

// ── Walkers and traffic, instanced.
const WALK_N = coarse ? 50 : 80, CAR_N = coarse ? 22 : 34;
const streetLife = createStreetLife({ THREE, scene, carCount: CAR_N, walkerCount: WALK_N });
const neighborhood=createNeighborhood(THREE,scene,{coarse,reduced});
let farWalkers=WALK_N;
const walkers = [];
const walkable = (x, z) => { const tx = Math.floor(x / U), tz = Math.floor(z / U); if (tx < 0 || tz < 0 || tx >= N || tz >= N) return false; const t = city.tiles[tz * N + tx]; return t === T.WALK || t === T.PLAZA || t === T.PARK; };
function placeWalker(w, near) {
  for (let k = 0; k < 60; k++) { const x = near ? near.x + (Math.random() - .5) * 140 : Math.random() * WORLD, z = near ? near.z + (Math.random() - .5) * 140 : Math.random() * WORLD; if (walkable(x, z)) { w.x = x; w.z = z; w.a = Math.floor(Math.random() * 4) * Math.PI / 2; w.s = 1.2 + Math.random() * 1.2; w.dance = 0; return; } }
}
for (let i = 0; i < WALK_N; i++) { const w = {}; placeWalker(w); walkers.push(w); }

// Keep the first block inhabited, then let the ordinary sidewalk logic take over.
[[-52,-76,0],[52,-113,0],[-72,-33,Math.PI]].forEach(([dx,dz,a],i)=>{
  const x=(city.spawn.x+dx)*S,z=(city.spawn.y+dz)*S;
  if(walkable(x,z))Object.assign(walkers[i],{x,z,a,s:1.35+i*.12});
});

const lights = new Float32Array(CAR_N * 4 * 3), lightCol = new Float32Array(CAR_N * 4 * 3);
const lightGeo = new THREE.BufferGeometry(); lightGeo.setAttribute('position', new THREE.BufferAttribute(lights, 3)); lightGeo.setAttribute('color', new THREE.BufferAttribute(lightCol, 3));
const carLights = new THREE.Points(lightGeo, new THREE.PointsMaterial({ size: 0.42, opacity: 0.48, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); carLights.frustumCulled = false; scene.add(carLights);
const laneFor = (k, axis, dir) => (k * PITCH + (axis === 'x' ? (dir > 0 ? 1.5 : .5) : (dir > 0 ? .5 : 1.5))) * U;
const cars = [];
function placeCar(c, near) {
  c.axis = Math.random() < .5 ? 'x' : 'z'; c.dir = Math.random() < .5 ? 1 : -1;
  c.k = near ? clamp(Math.round(((c.axis === 'x' ? near.z : near.x) / U - 1) / PITCH) + Math.floor(Math.random() * 5) - 2, 0, BLOCKS) : Math.floor(Math.random() * (BLOCKS + 1));
  const along = near ? clamp((c.axis === 'x' ? near.x : near.z) + (Math.random() - .5) * 220, 8, WORLD - 8) : 8 + Math.random() * (WORLD - 16);
  const lane = laneFor(c.k, c.axis, c.dir); c.x = c.axis === 'x' ? along : lane; c.z = c.axis === 'x' ? lane : along; c.v = 10 + Math.random() * 8;
}
for (let i = 0; i < CAR_N; i++) {
  const car = { danfo: i % 4 === 0 };
  placeCar(car);
  // Keep the initial view of Raven clear, including the lane behind the camera.
  if(Math.hypot(car.x-city.spawn.x*S,car.z-city.spawn.y*S)<14)car[car.axis]+=24;
  cars.push(car);
}

// Rain: short streaks around the camera.
const RAIN_N = reduced ? 0 : coarse ? 500 : 900, rainPos = new Float32Array(RAIN_N * 6);
const rainGeo = new THREE.BufferGeometry(); rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
const rain = new THREE.LineSegments(rainGeo, new THREE.LineBasicMaterial({ color: '#9fb3e8', transparent: true, opacity: .35 })); rain.frustumCulled = false; scene.add(rain);
for (let i = 0; i < RAIN_N; i++) { rainPos[i * 6] = Math.random() * 60 - 30; rainPos[i * 6 + 1] = Math.random() * 40; rainPos[i * 6 + 2] = Math.random() * 60 - 30; }

// ── State and input.
const me = { x: city.spawn.x * S, y: 0, z: city.spawn.y * S, vy: 0, vx: 0, vz: 0, yaw: -Math.PI / 2, face: -Math.PI / 2, onGround: true, airJumps: 0, speed: 0, step: 0, coyote: 0, jumpBuf: 0, airStep: false, chain: 0, chainT: 0, shake: 0, lean: 0 };
const cam = { yaw: Math.PI / 2, pitch: .3, dist: innerWidth < innerHeight ? 10 : 8, fov: 62 };
let loopFrame = null;
let clock = 0, running = false, started = false, paused = false, last = 0, flare = 0, stepCd = 0, redCd = 0, hitstop = 0, district = '', dash = null, pull = null, stillFor = 0, blueEnd = -9, ntCd = 0, danceT = 0;
const projectiles = []; let selectedArt = 0, castCooldown = 0;
// ── 念戦 · the Nen battle (./emperor.js) and her laser. #NOGUNSALLOWED #LASERSMUST: light only.
let laserCd = 0, laserPose = 0;
let kata = freshKata(), kataContacts = 0, kataMastered = false, kataLanded = false;
const duel = createDuel({ THREE, scene, S, U, N, PITCH, heightAt, glowTex, reduced, coarse, me, $,
  note: (...a) => note(...a), buzz: ms => buzz(ms), say: (...a) => say(...a), cutIn: (...a) => cutIn(...a), wave: (...a) => wave(...a),
  gainAse: n => gainAse(n), getAse: () => progress.ase, setAse: v => { progress.ase = v; renderHud(); }, hitstop: t => { if (!reduced) hitstop = Math.max(hitstop, t); },
  dashing: () => !!dash && !dash.knock, knock: (dx, dz) => { kata = freshKata(); kataContacts = 0; dash = { t: 0, dur: .2, dx: dx * .6, dz: dz * .6, col: '#ff2a3a', knock: true }; },
  onWin: () => { progress.patch({ persephone: { ...progress.snapshot().persephone, seen: true, emperor: true } }); progress.ase = 100; renderHud(); } });

// Baal (xi/3d/baal.js): a shadow on the highest roof near the adé tower. Befuddle it with three flash
// steps from different sides, then answer it with Red Light: it becomes red light (不二). Saved once done.
const baalRoof = (() => { const tx0 = Math.floor(city.tower.x * S / U), tz0 = Math.floor(city.tower.y * S / U); let best = null;
  for (let tz = tz0 - 16; tz <= tz0 + 16; tz++) for (let tx = tx0 - 16; tx <= tx0 + 16; tx++) { if (tx < 1 || tz < 1 || tx >= N - 1 || tz >= N - 1 || towerTiles.some(([a, b]) => a === tx && b === tz)) continue;
    const h = heightAt[tz * N + tx]; if (h > 0 && heightAt[tz * N + tx + 1] === h && heightAt[tz * N + tx - 1] === h && heightAt[(tz + 1) * N + tx] === h && heightAt[(tz - 1) * N + tx] === h && (!best || h > best.h)) best = { x: (tx + .5) * U, z: (tz + .5) * U, h }; }
  return best || { x: city.tower.x * S + 14, z: city.tower.y * S + 14, h: 0 }; })();
const baalDone = () => Boolean(progress.snapshot().persephone?.baal);
// Ben, 2026-12-12: "no Baal?" On its roof it could not be seen from the street. It now stands in the road where
// the Aka Lantern Row ends, in front of its own masked house, so the lanterns from the start point straight at it.
const baalSpot = (() => { const sx = Math.floor(city.spawn.x / TILE), rz = Math.floor(baalRoof.z / U);
  for (let tz = rz + 1; tz < Math.min(N, rz + 8); tz++) if (city.tiles[tz * N + sx] === T.ROAD) return { x: (sx + .5) * U, z: (tz + .5) * U, h: 0 };
  return baalRoof; })();
const baal = createBaal({ THREE, scene, x: baalSpot.x, y: baalSpot.h, z: baalSpot.z, reduced }); baal.group.userData.floor = baalSpot.h; baal.group.visible = !baalDone();
// Aka Lantern Row (xi/3d/kabuki.js): red lanterns, stage masks and banners from the start up to Baal's roof.
// The Galactic Orca (xi/3d/orca-sky.js): Ben's Nigerian constellation from the palace home page, over the city.
const orcaSky = createOrcaSky({ THREE, scene, camera, reduced });
// ASTRAL TIDES (xi/3d/astral-tides.js), authored by Ben Amuwo: look up at the orca, still, and it answers.
const tides = createAstralTides({ THREE, scene, camera, reduced }); let dawnT = 0, cineV = 0; let tideT = -1, tideLook = 0, tidesPlayed = false; const tideV = new THREE.Vector3();
function tidesTick(dt) {
  if (tideT < 0) {
    tideV.copy(orcaSky.sky.position).add(orcaSky.group.position).project(camera);
    const onScreen = tideV.z < 1 && Math.abs(tideV.x) < .85 && Math.abs(tideV.y) < .9;
    tideLook = lookingUp({ pitch: cam.pitch, still: stillFor > .3, onScreen }) ? tideLook + dt : 0;
    if (!tidesShouldStart({ lookFor: tideLook, played: tidesPlayed, duel: duel.fighting(), midnight, busy: Boolean(dash || pull || kata.active) })) return;
    tidesPlayed = true; tideT = 0; emit('tides', { authored: 'Ben Amuwo' }); hitstop = reduced ? 0 : .25; note(55, 2.6, 'sine', .06); note(110, 2.2, 'triangle', .025, .1);
  }
  const before = tidePhase(tideT).name; tideT += dt; const ph = tidePhase(tideT);
  tides.update(tideT, Math.PI);
  orcaSky.pose = ph.name === 'done' ? null : reduced ? { x: 0, y: 24, z: -55, s: .2 } : orcaPose(tideT, orcaSky.home);
  if (before === 'hold' && ph.name === 'breach' && !reduced) { post.impact({ color: '#7ef9ff', at: { x: .5, y: .3 } }); note(659, 1.4, 'sine', .035, .35); }
  if (before !== 'glide' && ph.name === 'glide') tides.say(TIDES.line);
  // Camera leans toward the orca's arc for a moment, then gives control back.
  if (ph.name === 'glide' && !reduced) cam.pitch = lerp(cam.pitch, -.3 - Math.sin(ph.k * Math.PI) * .2, Math.min(1, dt * 1.5));
  if (before !== 'credit' && ph.name === 'credit') { tides.say(TIDES.line, TIDES.credit);
    try { if (!localStorage.getItem(TIDES.key)) { localStorage.setItem(TIDES.key, '1'); gainAse(TIDES.gift); renderHud(); } } catch {} }
  if (ph.name === 'done') { tides.hide(); tideT = -1; orcaSky.pose = null; }
}
const lanternRow = createLanternRow({ THREE, scene, city, heightAt, N, T, U, TILE, baalSpot: baalRoof, coarse });
// Galaxy Gang credits wall (xi/3d/galaxy-gang.js), by the AKA gate on the near-left side, facing you.
const gangAt = (() => { const s0 = lanternRow.plan.strings[1] || lanternRow.plan.strings[0]; return s0 ? { x: s0.x0 + 1.4, y: 2.2, z: s0.z + 4 } : { x: me.x - 3, y: 2.2, z: me.z - 14 }; })();
const gang = createGalaxyGang({ THREE, scene, at: gangAt, face: Math.PI / 2 }); let gangSaid = false;
const loveBeacon = createLoveBeacon({ THREE, scene, reduced });
// Cyberdigital Disco (xi/3d/disco.js), authored by Ben Amuwo: dance (♪ / X) two seconds and the street remixes.
const disco = createDisco({ THREE, scene, camera, reduced, lanterns: lanternRow.group.children.find(o => o.isInstancedMesh && o.instanceColor) });
let danceOn = false, danceFor = 0, discoFor = 0, discoLevel = 0, discoTagged = false, discoFlip = false, discoSent = false, discoTurn = 0;
function toggleDance() { if (!started || paused) return; danceOn = !danceOn; $('#btn-dance')?.setAttribute('aria-pressed', String(danceOn)); if (!danceOn) { danceFor = discoFor = 0; } } let loveSaid = false, midnightSent = false;
// The Eight-Ball Oracle (xi/3d/oracle.js): an Author's mischief, just past the gate on the right.
const oracleAt = (() => { const s0 = lanternRow.plan.strings[1] || lanternRow.plan.strings[0]; return s0 ? { x: s0.x1 - 1.6, z: s0.z - 6 } : { x: me.x + 3, z: me.z - 26 }; })();
const oracle = createOracle({ THREE, scene, camera, at: oracleAt, strings: lanternRow.plan.strings, per: coarse ? 5 : 7 });
let oracleSteps = [], oracleN = 0, oracleSaid = false, mischiefT = 0;
// RAVEN MIDNIGHT: near Baal the lamps go out and the city grades to ink; only red and violet light remain.
// Turn Baal into red light and the lamps come back brighter, warm gold, for good (it is saved with Baal).
const MIDNIGHT = { far: 60, near: 18, reach: 70 }, gold = new THREE.Color('#f2c46d');
let midnight = 0, midnightShown = -1, midnightSaid = false;
const lampNear = l => Math.hypot(l.x - baalSpot.x, l.z - baalSpot.z) < MIDNIGHT.reach;
function applyMidnight(m, freed) {
  const k = freed ? 1.25 : 1 - m * .92;
  for (const l of wetLamps) if (lampNear(l)) { l.c.copy(l.base); if (freed) l.c.lerp(gold, .35); l.c.multiplyScalar(k); }
  if (lampCloud) { const a = lampCloud.geo.attributes.color, pos = lampCloud.geo.attributes.position;
    for (let i = 0; i < a.count; i++) { const x = pos.getX(i), z = pos.getZ(i); if (Math.hypot(x - baalSpot.x, z - baalSpot.z) >= MIDNIGHT.reach) continue;
      let r = lampCloud.base[i * 3], g = lampCloud.base[i * 3 + 1], b = lampCloud.base[i * 3 + 2]; if (freed) { r += (gold.r - r) * .35; g += (gold.g - g) * .35; b += (gold.b - b) * .35; }
      a.setXYZ(i, r * k, g * k, b * k); }
    a.needsUpdate = true; }
  post.setMidnight?.(freed ? 0 : m);
}
let baalState = baalDone() ? { mode: 'converted', steps: [], until: 0 } : freshBaal(), redBoost = baalDone();
function baalEvent(event) {
  if (!baal.group.visible || baalState.mode === 'converted') return;
  const r = baalStep(baalState, { ...event, t: clock }, { x: baal.position.x, z: baal.position.z }); baalState = r.state;
  if (r.change) baal.setMode(baalState.mode);
  if (r.change === 'befuddled') {
    cutIn('BAAL · BEFUDDLED', 'THE SHADOW REELS', 'Three sides, one breath. Now answer it with Red Light.', '#ff7ad9');
    if (!reduced) { hitstop = Math.max(hitstop, .08); me.shake = Math.max(me.shake, .14); post.impact({ color: '#ff7ad9', at: { x: .5, y: .55 } }); punchT = 0; }
    note(330, .2, 'triangle', .03); note(247, .3, 'triangle', .025, .08); buzz([10, 20]);
  } else if (r.change === 'recovered') say('BAAL', '#7a4cff', 'It gathers itself again. Three flash steps from three sides, then Red Light.', 2600);
  else if (r.change === 'converted') {
    midnight = 0; midnightShown = 0; applyMidnight(0, true);
    dawnT = 4; emit('dawn', { by: 'baal' }); orcaSky.dip(); note(392, 1.6, 'sine', .04, .6); note(587, 1.8, 'sine', .03, 1.1); // the orca answers Baal
    progress.ase = Math.min(100, progress.ase + BAAL_RULES.reward); redBoost = true;
    progress.patch({ persephone: { ...progress.snapshot().persephone, seen: true, baal: true } });
    stepEffects.burst({ from: { x: baal.position.x, y: baal.position.y + 1.5, z: baal.position.z }, to: { x: me.x, y: me.y, z: me.z }, color: '#ff2a3a' });
    cutIn('BAAL · AKA', 'SHADOW INTO LIGHT', 'Shadow into light. Aka.', '#ff2a3a');
    if (!reduced) { hitstop = Math.max(hitstop, .1); post.impact({ color: '#ff2a3a', at: { x: .5, y: .55 } }); punchT = 0; }
    note(392, .4, 'sine', .04); note(587, .5, 'sine', .03, .1); note(784, .7, 'sine', .025, .22); buzz([15, 25, 40]); renderHud();
  }
}

const ink = createInk(THREE); ink.toonify(scene); ink.outline(duel.group, .035);
// Wet street, level two (Baracus): glossy asphalt mirroring a neon horizon, lamp streaks, haze at the edge.
ground.material = wetAsphalt(THREE, { map: ground.material.map, env: neonEnvironment(THREE), coarse });
const wetLamps = [];
const wetStreets = createWetStreets({ THREE, scene, camera, coarse, lamps: wetLamps });
wetLamps.push(...[
  ...lanternRow.plan.strings.flatMap(({x0,x1,z})=>[.27,.5,.73].map((t,i)=>({
    x:x0+(x1-x0)*t,z,c:new THREE.Color(i===1?'#ffb457':'#fe324d'),big:true
  }))),
  ...city.lamps.map(l => ({ x: l.x * S, z: l.y * S, c: new THREE.Color(l.c) })),
  ...city.buildings.filter(b => b.sign).map(b => ({ x: (b.x0 + b.x1) / 2 * S, z: (b.y0 + b.y1) / 2 * S, c: new THREE.Color(b.neon) })),
  { x: city.tower.x * S, z: city.tower.y * S + 8, c: new THREE.Color('#f2c46d'), big: true }]);
for (const l of wetLamps) l.base = l.c.clone();
if (baalDone()) applyMidnight(0, true);
createHorizonGlow({ THREE, scene, center: { x: WORLD / 2, z: WORLD / 2 }, radius: Math.min(300, WORLD * .9) });
const laserMat = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
const beamGeo = r => { const g = new THREE.CylinderGeometry(r, r, 1, 10, 1, true); g.translate(0, .5, 0); g.rotateX(Math.PI / 2); return g; };
const laser = new THREE.Group(), laserCore = new THREE.Mesh(beamGeo(.08), laserMat('#fff0f0', 0)), laserGlow = new THREE.Mesh(beamGeo(.38), laserMat('#ff2a3a', 0));
laser.add(laserCore, laserGlow); laser.userData.t = -9; scene.add(laser);
const laserHit = glowSprite('#ff2a3a', 5, 0); scene.add(laserHit);
const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
function fireLaser() {
  if (!started || paused || kata.active || laserCd > 0) return;
  const cost = flare > 0 ? 0 : 10;
  if (progress.ase < cost) { say('', '', '<b style="color:#ff2a3a">LASER</b>A line of light costs 10 Àṣẹ. Run a roof, sky-step, or hold a thread.', 2200); return; }
  let to = duel.laserTarget(), lantern = null;
  if (!to) {
    let bd = 46; for (const l of lanterns) { const lx = l.x * S, lz = l.y * S, d = Math.hypot(lx - me.x, lz - me.z); if (d < bd && Math.abs(angD(Math.atan2(lx - me.x, lz - me.z), me.yaw)) < .6) { bd = d; lantern = l; } }
    if (lantern) to = new THREE.Vector3(lantern.x * S, lantern.altitude, lantern.y * S);
    else { const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw); let k = 1; while (k < 45 && hAt(me.x + fx * k, me.z + fz * k) <= me.y + 1.3) k += .5; to = new THREE.Vector3(me.x + fx * k, me.y + 1.3, me.z + fz * k); }
  }
  me.yaw = Math.atan2(to.x - me.x, to.z - me.z); progress.ase -= cost; laserCd = flare > 0 ? .15 : .3; laserPose = .35;
  const rx = Math.cos(me.yaw), rz = -Math.sin(me.yaw), from = new THREE.Vector3(me.x - rx * .36 + Math.sin(me.yaw) * .5, me.y + 1.45, me.z - rz * .36 + Math.cos(me.yaw) * .5);
  laser.position.copy(from); laser.lookAt(to); laser.scale.set(1, 1, from.distanceTo(to)); laser.userData.t = clock; laserHit.position.copy(to);
  wave(to.x, Math.max(0, to.y - 1.2), to.z, '#ff2a3a', 4);
  if (duel.fighting()) duel.strike(flare > 0 ? 'laserFlare' : 'laser');
  if (lantern) { lantern.until = clock + 2; lantern.hits++; }
  note(1760, .1, 'square', .012); note(880, .16, 'sawtooth', .018); buzz(6); renderHud();
}
const keys = new Set(), stick = { id: null, ox: 0, oy: 0, dx: 0, dy: 0, mag: 0 }, look = { id: null, x: 0, y: 0 };
function clearInput() {
  const moveId = stick.id, lookId = look.id;
  keys.clear(); stick.id = look.id = null;
  stick.mag = stick.dx = stick.dy = 0; stick.t0 = 0;
  $('#ring').classList.remove('on'); $('#knob').style.transform = '';
  // Clear ownership before releasing capture: a late lost-capture event must
  // never revive a drag. Physics momentum still belongs to the simulation.
  for (const [selector, id] of [['#pad', moveId], ['#look', lookId]]) {
    const surface = $(selector);
    if (id !== null && surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
  }
}
const pauseMenu = mountPauseMenu({ panel: $('#pause'), trigger: $('#btn-pause'), onToggle: () => togglePause(), clearInput });
addEventListener('keydown', e => {
  // Focused controls own their native activation; Space elsewhere still jumps.
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest?.('button, a, summary, input, select, textarea')) return;
  if (!started) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); } return; }
  const k = e.key.toLowerCase(); keys.add(k); if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault(); if (e.repeat) return;
  if (k === ' ') jump(); if (k === 'q') flashStep(); if (k === 'r') redLight(); if (k === 'f') castArt(); if (k === 'g') flareUp(); if (k === 'l') fireLaser(); if (k === 'j') lightStrike(); if (k === 'b') toggleDuel(); if (k === 'x') toggleDance(); if (['1', '2', '3'].includes(k)) { selectedArt = Number(k) - 1; renderHud(); } if (k === 'escape' || k === 'p') togglePause();
});
addEventListener('keyup', e => keys.delete(e.key.toLowerCase())); addEventListener('blur', clearInput);
const pad = $('#pad'), ring = $('#ring'), knob = $('#knob'), lookEl = $('#look');
pad.addEventListener('pointerdown', e => { if (stick.id !== null) return; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; pad.setPointerCapture(e.pointerId); ring.style.transform = `translate(${e.clientX - 60}px, ${e.clientY - 60}px)`; ring.classList.add('on'); });
pad.addEventListener('pointermove', e => { if (e.pointerId !== stick.id) return; let dx = e.clientX - stick.ox, dy = e.clientY - stick.oy; const m = Math.hypot(dx, dy), max = 52, now = performance.now();
  // A fast flick of the thumb is a flash step in that direction.
  if (m > max * 1.6 && stick.mag < .45 && now - (stick.t0 || 0) < 140) { stick.dx = dx / m; stick.dy = dy / m; stick.mag = 1; flashStep(); } if (m < max * .35) stick.t0 = now; if (m > max) { dx *= max / m; dy *= max / m; } stick.dx = dx / max; stick.dy = dy / max; stick.mag = Math.min(1, m / max); knob.style.transform = `translate(${dx}px, ${dy}px)`; });
const rel = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); knob.style.transform = ''; };
pad.addEventListener('pointerup', rel); pad.addEventListener('pointercancel', rel); pad.addEventListener('lostpointercapture', rel);
lookEl.addEventListener('pointerdown', e => { if (look.id !== null) return; look.id = e.pointerId; look.x = e.clientX; look.y = e.clientY; lookEl.setPointerCapture(e.pointerId); });
lookEl.addEventListener('pointermove', e => { if (e.pointerId !== look.id) return; cam.yaw -= (e.clientX - look.x) * .006; cam.pitch = clamp(cam.pitch + (e.clientY - look.y) * .004, -.55, 1.2); look.x = e.clientX; look.y = e.clientY; });
const lrel = e => { if (e.pointerId === look.id) look.id = null; };
lookEl.addEventListener('pointerup', lrel); lookEl.addEventListener('pointercancel', lrel); lookEl.addEventListener('lostpointercapture', lrel);
const tap = (sel, fn) => {
  const button = $(sel);
  button.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    e.preventDefault(); e.stopPropagation(); fn();
  });
  // Touch fires immediately above; keyboard and assistive activation use click.
  button.addEventListener('click', e => { if (e.detail === 0) fn(); });
  button.addEventListener('keydown', e => {
    if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault();
  });
};
tap('#btn-dance', () => toggleDance()); tap('#btn-jump', () => (progress.ase >= 100 && flare <= 0 && !me.onGround) ? flareUp() : jump()); tap('#btn-step', () => flashStep()); tap('#btn-red', () => redLight());
$('#btn-art').addEventListener('click', () => { selectedArt = (selectedArt + 1) % ARTS.length; renderHud(); });
$('#btn-cast').addEventListener('click', castArt);
tap('#btn-laser', () => fireLaser()); tap('#btn-kata', () => lightStrike());
function toggleDuel() { school?.stop(); kata = freshKata(); kataContacts = 0; if (!started) begin(); duel.active() ? duel.stop() : duel.start(); }
$('#btn-duel').addEventListener('click', () => { toggleDuel(); $('#btn-duel').blur(); });
$('#duel-again').addEventListener('click', () => duel.start()); $('#duel-leave').addEventListener('click', () => duel.stop());
// Native start-screen controls own Enter/Space; the global shortcut only starts
// play when focus is outside an interactive title control.
for (const type of ['keydown','keyup']) $('#title').addEventListener(type, e => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('a, button, summary')) e.stopPropagation();
});
$('#pause-school').addEventListener('click', () => {
  if (duel.active() || awning.opened) return;
  const continuing = school.active;
  togglePause(false);
  if (continuing || school.start()) {
    const heading = document.querySelector('#step-school-title');
    heading.tabIndex = -1; heading.focus({ preventScroll: true });
  }
});
$('#begin').addEventListener('click', () => begin()); $('#begin-school').addEventListener('click', event => { begin(); school.start(); if (event.detail === 0) document.querySelector('#step-school-title').focus({ preventScroll: true }); else $('#begin-school').blur(); }); $('#resume').addEventListener('click', () => togglePause(false));
$('#thread-card').addEventListener('click', () => $('#thread-card').classList.remove('on'));

// ── Sound: a few synthesized notes.
let audio = null;
function note(f, dur = .18, type = 'triangle', vol = .05, when = 0) { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } const t0 = audio.currentTime + when, o = audio.createOscillator(), v = audio.createGain(); o.type = type; o.frequency.value = f; v.gain.setValueAtTime(vol, t0); v.gain.exponentialRampToValueAtTime(.0001, t0 + dur); o.connect(v).connect(audio.destination); o.start(t0); o.stop(t0 + dur + .02); }
const buzz = ms => { try { navigator.vibrate?.(ms); } catch {} };

// ── HUD.
const cityHud=mountCityHud($('#btn-city-tools'));
const say = mountCityVoices({ toast: $('#toast'), history: $('#city-voices'), onRead: () => togglePause(true) });
function renderHud() {
  const art = ARTS[selectedArt];
  const km = currentKata(kata) || KATA_MOVES[kata.window > 0 ? (kata.stage + 1) % 3 : 0];
  $('#btn-kata').textContent = `LIGHT · ${km.cost}`;
  $('#btn-kata').setAttribute('aria-label', `${km.name}: ${km.cost} aura. J light kata. Wait for recovery between strikes.`);
  $('#btn-kata').dataset.phase = kata.active ? kata.elapsed < km.windup ? 'windup' : kata.elapsed < km.windup + km.active ? 'strike' : 'recovery' : 'ready';
  $('#btn-art').textContent = `${selectedArt + 1} · ${art.name.toUpperCase()} ↻`;
  $('#btn-cast').textContent = `CAST · ${art.cost} ÀṢẸ`;
  $('#btn-cast').setAttribute('aria-disabled', String(progress.ase < art.cost || castCooldown > 0));
  $('#art-cost').textContent = `${art.speed === 800 ? 'Fast spark' : art.speed === 420 ? 'Medium pulse' : 'Slow disc'} · aim at the floating lanterns. Misses cost. F cast · 1–3 choose.`;
  paintAse($('#ase'), progress.ase, { flare });
  $('#threads-count').textContent = `${held.size} / 13`;
  $('#btn-red').classList.toggle('ready', progress.ase >= 40 && redCd <= 0);
  const jb = $('#btn-jump'); const fl = progress.ase >= 100 && flare <= 0; jb.classList.toggle('flare', fl); jb.textContent = fl && !me.onGround ? 'ÀṢẸ!' : 'JUMP';
}
function cutIn(kicker, name, gloss, col) { const el = $('#cutin'); el.style.setProperty('--cut', col); el.querySelector('small').textContent = kicker; el.querySelector('strong').textContent = name; el.querySelector('em').textContent = gloss; el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); }
function showDistrict(id) { const d = DISTRICTS[id]; $('#district').textContent = d.name; $('#district-line').textContent = d.line; const box = $('#district').parentElement; box.classList.remove('on'); void box.offsetWidth; box.classList.add('on'); }

// Shared aura arts; this rooftop route has practice lanterns, not the street's Wardens.
const lanterns = [], artMeshes = new Map();
const artGeometry = { spark: new THREE.ConeGeometry(.4, .9, 6), pulse: new THREE.IcosahedronGeometry(1.1, 1), disc: new THREE.TorusGeometry(1.5, .06, 6, 24) };
const artMaterial = Object.fromEntries(ARTS.map(a => [a.id, new THREE.MeshBasicMaterial({ color: a.color })]));
for (let i = 0; i < 3; i++) {
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(.42,0), new THREE.MeshLambertMaterial({ color: '#e9b9ce', emissive: '#65317c', emissiveIntensity: .55 }));
  mesh.name='practice-light-crystal';mesh.scale.y=1.45;
  for (const side of [-1,1]) { const band=new THREE.Mesh(new THREE.TorusGeometry(.34,.014,4,24),new THREE.MeshBasicMaterial({color:side<0?'#79ddf2':'#e8a4df'}));band.rotation.x=Math.PI/2;band.position.y=side*.22;mesh.add(band); }
  const edges=new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry),new THREE.LineBasicMaterial({color:'#b5e9ff',transparent:true,opacity:.65}));mesh.add(edges);
  mesh.position.set(me.x, 1.3, me.z - 8 - i * 7); scene.add(mesh);
  lanterns.push({ x: mesh.position.x / S, y: mesh.position.z / S, altitude: 1.3, radius: 5.5, mesh, until: 0, hits: 0 });
}
function castArt() {
  if (!started || paused || !running || kata.active) return;
  const art = ARTS[selectedArt], result = launchArt(art, { x: me.x / S, y: me.z / S }, Math.atan2(Math.cos(me.yaw), Math.sin(me.yaw)), progress.ase, castCooldown);
  if (!result) { if (progress.ase < art.cost) say('', '', `${art.name} needs ${art.cost} Àṣẹ. Run a roof, sky-step, or hold a thread to refill.`, 2200); return; }
  progress.ase = result.charge; castCooldown = result.cooldown; result.projectile.altitude = me.y + 1.2; projectiles.push(result.projectile);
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

// Light kata: contact uses the same phase clock as the visible choreography.
function lightStrike() {
  if (!started || paused || !running || dash || !me.onGround || (duel.active() && !duel.fighting())) return;
  const next = beginKata(kata, progress.ase);
  if (!next) { if (!kata.active) say('LIGHT KATA', '#a4f5ed', 'Build Àṣẹ with flash steps. Palm 8 → Elbow 10 → Crescent 14. J / LIGHT; let each strike recover. Misses still cost.', 4200); return; }
  kata = next.state; kataLanded = false; progress.ase = next.charge;
  if (duel.fighting()) me.yaw = Math.atan2(duel.E.x-me.x,duel.E.z-me.z);
  if(reduced)me.face=me.yaw; me.vx *= .25; me.vz *= .25;
  note(240+kata.stage*110,.12,'triangle',.025);renderHud();
}
// Anime impact (docs/ANIME-ACTION.md): one ink frame centred on the contact, and a quick punch-in of
// the camera held with the contact, then eased back. Landed hits only; nothing under reduced motion.
let punchT = 1;
const impactAt = new THREE.Vector3();
function impactFrame(target, stage) {
  if (reduced) return;
  impactAt.set(target.x, Math.max(me.y + 1.2, (target.y || 0)), target.z).project(camera);
  post.impact({ color: ['#a4f5ed', '#e9b9ce', '#fff0c1'][stage], at: { x: impactAt.x * .5 + .5, y: impactAt.y * .5 + .5 } });
  punchT = 0;
}
const punchFov = () => punchT < .1 ? 6 : 6 * Math.max(0, 1 - (punchT - .1) / .25);
function updateKata(dt) {
  const previousWindow = kata.window, result = advanceKata(kata,dt);kata=result.state;
  if (result.strike) {
    const origin = {x:me.x,y:me.y+1.25,z:me.z,yaw:me.yaw};
    const candidates = duel.fighting() ? [{ x:duel.E.x,y:me.y+1.25,z:duel.E.z,radius:3.2,emperor:true }] : lanterns.map(l=>({x:l.x*S,y:l.altitude,z:l.y*S,radius:.55,lantern:l}));
    let landed = false;
    for (const target of candidates) {
      if (!kataHits(result.move,origin,target)) continue;
      const length = Math.hypot(target.x-origin.x,target.z-origin.z), count=Math.ceil(length/.25);let wall=false;
      for(let i=1;i<=count;i++){const f=i/count;if(hAt(origin.x+(target.x-origin.x)*f,origin.z+(target.z-origin.z)*f)>origin.y){wall=true;break;}}
      if(wall)continue;
      if(target.emperor) landed=duel.strike(`kata${kata.stage+1}`);
      else {target.lantern.hits++;target.lantern.until=clock+.4;landed=true;}
      if(landed){kataFX.contact({from:{x:me.x,y:me.y,z:me.z},to:{x:target.x,z:target.z},stage:kata.stage});impactFrame(target,kata.stage);wave(target.x,Math.max(0,target.y-1.25),target.z,['#a4f5ed','#e9b9ce','#fff0c1'][kata.stage],kata.stage===2?5:2.5);if(!reduced){hitstop=Math.max(hitstop,[.05,.06,.08][kata.stage]);me.shake=Math.max(me.shake,.09);}note(540+kata.stage*180,.1,'sine',.04);buzz(10);break;}
    }
    kataLanded=landed;
    if(!duel.active()) {
      kataContacts=landed?(kata.stage===0?1:kataContacts===kata.stage?kataContacts+1:0):0;
      if(kataContacts===3){kataMastered=true;cutIn('LIGHT KATA · OPEN PRACTICE','THREE CLEAN CONTACTS','Palm. Elbow. Crescent. Teach the rhythm.', '#a4f5ed');}
      else say('LIGHT KATA', '#a4f5ed', landed ? `${result.move.name} landed. Let recovery finish; press J / LIGHT again within 0.55 seconds.` : 'Light needs a line. Get close to a lantern, face it, and try again. The aura was spent.', 2500);
    }
  }
  if(kata.active||result.completed||(previousWindow>0&&kata.window===0))renderHud();
}

// ── Moves.
const gainAse = n => { if (flare <= 0) progress.ase = Math.min(100, progress.ase + n); };
function jump() {
  if (!started || paused || kata.active) return;
  if (!me.onGround && me.coyote <= 0 && me.airJumps <= 0) { me.jumpBuf = .14; return; }
  if (me.onGround || me.coyote > 0) { me.coyote = 0; me.vy = flare > 0 ? 26 : 21; me.onGround = false; me.airJumps = flare > 0 ? 2 : 1; note(520, .12, 'sine', .04); buzz(8); }
  else if (me.airJumps > 0) { me.airJumps--; me.vy = flare > 0 ? 22 : 17; wave(me.x, me.y, me.z, '#7ef9ff', 6); note(780, .14, 'sine', .04); note(1170, .16, 'sine', .03, .05); gainAse(3); buzz(10); }
}
function moveDir() {
  let x = 0, y = 0; if (keys.has('a')) x -= 1; if (keys.has('d')) x += 1; if (keys.has('w') || keys.has('arrowup')) y -= 1; if (keys.has('s') || keys.has('arrowdown')) y += 1;
  const analog = !x && !y && stick.mag > .12;
  if (analog) { x = stick.dx; y = stick.dy; }
  const m = Math.hypot(x, y); if (m < .05) return null;
  const fx = -Math.sin(cam.yaw), fz = -Math.cos(cam.yaw), rx = Math.cos(cam.yaw), rz = -Math.sin(cam.yaw);
  const k = Math.min(1, m); return { x: (rx * x - fx * y) / m * k, z: (rz * x - fz * y) / m * k, mag: k, analog };
}
function flashStep() {
  if (!started || paused || kata.active || stepCd > 0 || dash || pull) return;
  if (Math.hypot(me.x - oracleAt.x, me.z - oracleAt.z) < ORACLE.loop && mischiefT <= 0) { oracleSteps = [...oracleSteps, clock].slice(-ORACLE.steps);
    if (oracleSecret(oracleSteps, clock)) { oracleSteps = []; mischiefT = ORACLE.mischief; emit('oracle', { secret: true }); cutIn(...ORACLE.cut, '#ff2a6d'); document.body.classList.add('naughty'); note(440, .12, 'square', .03); note(554, .12, 'square', .03, .1); note(659, .2, 'square', .03, .2); note(880, .3, 'sine', .03, .32);
      try { if (!localStorage.getItem(ORACLE.key)) { localStorage.setItem(ORACLE.key, '1'); gainAse(ORACLE.gift); renderHud(); } } catch {} } }
  const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, L = Math.hypot(d.x, d.z) || 1, dx = d.x / L, dz = d.z / L;
  // Killua-step rhythm (our own): step again inside the window to chain; the third is a flash.
  me.chain = me.chainT > 0 ? Math.min(3, me.chain + 1) : 1; me.chainT = 0;
  const reach = (flare > 0 ? 19 : 13) * (me.chain === 3 ? 1.35 : 1), cols = ['#7ef9ff', '#e9b9ce', '#fff3c4'];
  me.yaw = me.face = Math.atan2(dx, dz); dash = { from: { x: me.x, y: me.y, z: me.z }, t: 0, dur: .11, dx: dx * reach, dz: dz * reach, col: cols[me.chain - 1], chain: me.chain, airborne: !me.onGround };
  if (moveDir()) { me.vx = dx * 17; me.vz = dz * 17; } else me.vx = me.vz = 0; // carry speed out of the step only while steering
  if (!me.onGround) { me.vy = Math.max(me.vy, 3); if (!me.airStep) { me.airStep = true; me.airJumps = Math.max(me.airJumps, 1); } }
  stepCd = me.chain < 3 ? .1 : flare > 0 ? .15 : .38; me.shake = Math.max(me.shake, .12 * me.chain);
  const pitch = [1320, 1568, 1976][me.chain - 1]; note(pitch, .07, 'sine', .03); note(pitch * 1.5, .09, 'sine', .02, .03); buzz(me.chain === 3 ? [10, 20, 30] : 8); gainAse(me.chain === 3 ? 8 : 2);
  if (me.chain === 3) { wave(me.x + dx * reach, me.y, me.z + dz * reach, '#fff3c4', 12); hitstop = reduced ? 0 : .05; cutIn('KILLUA STEP · 三歩一閃', 'THREE STEPS, ONE FLASH', 'Cyan, rose, gold. Lighter every time.', '#7ef9ff'); }
}
// BLUE LIGHT · 青光 (xi/3d/blue-light.js): stand still, and the Red Light control draws you to what you face.
const blueFX = createBlueFX({ THREE, scene, reduced });
const pullTargets = () => duel.fighting() ? [{ x: duel.E.x, z: duel.E.z, kind: 'duel' }] : lanterns.map(l => ({ x: l.x * S, z: l.y * S, kind: 'lantern' }));
function blueTarget() {
  if (!blueReady({ stillFor, ase: progress.ase, flare, redCd, busy: Boolean(dash || pull || kata.active) })) return null;
  return pickPullTarget({ x: me.x, y: me.y, z: me.z, yaw: me.yaw }, pullTargets(), hAt);
}
function blueLight(to) {
  if (flare <= 0) progress.ase -= BLUE_RULES.cost;
  const d = Math.hypot(to.x - me.x, to.z - me.z);
  pull = { from: { x: me.x, y: me.y, z: me.z }, to, t: 0, dur: .22 + d / 60 };
  me.yaw = me.face = Math.atan2(to.x - me.x, to.z - me.z); me.vx = me.vz = me.vy = 0; redCd = BLUE_RULES.redLock; stillFor = 0;
  blueFX.fire({ x: me.x, y: me.y, z: me.z }, to); wave(to.x, to.y, to.z, '#3a7bff', 10);
  if (!reduced) hitstop = Math.max(hitstop, .05);
  cutIn('TECHNIQUE · BLUELIGHT', 'BLUE LIGHT · 青光', to.kind === 'roof' ? 'Stillness first. The edge draws you in.' : 'Stillness first. The light draws you in.', '#7ef9ff');
  note(784, .25, 'sine', .03); note(523, .35, 'sine', .025, .06); buzz([10, 30]); renderHud();
}
// 不二光 · NOT-TWO LIGHT (xi/3d/not-two.js): Red Light within 0.8 s of a Blue Light landing fuses the two.
const notTwoFX = createNotTwoFX({ THREE, scene, reduced });
const notTwoNow = () => started && !paused && notTwoReady({ sinceBlue: clock - blueEnd, ase: progress.ase, flare, cd: ntCd, busy: Boolean(dash || pull || kata.active) });
function notTwoLight() {
  if (flare <= 0) progress.ase -= NOT_TWO.cost;
  const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, L = Math.hypot(d.x, d.z) || 1, dx = d.x / L, dz = d.z / L, len = 30 * NOT_TWO.reach;
  const lastBlue=blueEnd;
  me.yaw = me.face = Math.atan2(dx, dz); blueEnd = -9; ntCd = NOT_TWO.cooldown; redCd = .9;
  dash = { from: { x: me.x, z: me.z }, t: 0, dur: .2, dx: dx * len, dz: dz * len, col: '#9b6bff', red: { x: me.x, y: me.y + 1.2, z: me.z }, notTwo: true, sinceBlue: clock - lastBlue };
  me.vy = Math.max(me.vy, 2); hitstop = reduced ? 0 : .12; // the held key pose before the release
  emit('not-two', { x: me.x, z: me.z }); cutIn('TECHNIQUE · 不二光', 'NOT-TWO LIGHT', 'Red and blue, not two.', '#9b6bff');
  note(196, .4, 'sawtooth', .03); note(523, .45, 'sine', .03, .05); note(784, .6, 'sine', .025, .12); buzz([20, 30, 50]); renderHud();
}
function redLight() {
  if (notTwoNow()) return notTwoLight();
  if (!started || paused || kata.active || redCd > 0) return;
  { const blue = blueTarget(); if (blue) return blueLight(blue); }
  if (progress.ase < 40 && flare <= 0) { say('', '', '<b style="color:#ff2a3a">赤光</b>Red light needs 40 Àṣẹ. Run the roofs, take the threads.', 2400); return; }
  if (flare <= 0) progress.ase -= 40;
  const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, L = Math.hypot(d.x, d.z) || 1, dx = d.x / L, dz = d.z / L;
  me.yaw = Math.atan2(dx, dz); const len = 30;
  dash = { from: { x: me.x, z: me.z }, t: 0, dur: .16, dx: dx * len, dz: dz * len, col: '#ff2a3a', red: { x: me.x, y: me.y + 1.2, z: me.z } };
  me.vy = Math.max(me.vy, 2); redCd = .9; hitstop = reduced ? 0 : .08;
  cutIn('TECHNIQUE · REDLIGHT', 'RED LIGHT · 赤光', 'A line of red light, drawn in one breath.', '#ff2a3a');
  note(196, .3, 'sawtooth', .03); note(392, .35, 'square', .02, .04); buzz([15, 20, 30]);
}
function flareUp() {
  if (!started || paused || kata.active || progress.ase < 100 || flare > 0) return;
  flare = 10; progress.ase = 0; me.vy = Math.max(me.vy, 14); me.onGround = false; me.airJumps = 2; hitstop = reduced ? 0 : .14; cam.fov = 80;
  wave(me.x, me.y, me.z, '#f2c46d', 30); wave(me.x, me.y, me.z, '#ff2a3a', 22);
  for (const w of walkers) if (Math.hypot(w.x - me.x, w.z - me.z) < 30) w.dance = 3 + Math.random() * 2;
  cutIn('FLARE · PERSEPHONE', 'ÀṢẸ · 言出法随', 'Blue inside, red outside, gold all through.', '#f2c46d');
  note(392, .4, 'sawtooth', .03); note(587, .5, 'triangle', .05, .08); note(784, .7, 'triangle', .05, .16); note(1175, .9, 'sine', .04, .24); buzz([30, 30, 30, 30, 120]);
}
function begin() {
  document.body.classList.add('playing');
  if (started) return; started = true; $('#title').classList.add('gone'); setTimeout(() => { $('#title').hidden = true; }, 700);
  district = districtAt(me.x / S, me.z / S); showDistrict(district);
  // Deep link for Quick Step (Astra's palace search): ./xi/3d/#tides opens looking up at the orca, so Astral Tides is one stillness away.
  if (location.hash === '#tides') { cam.yaw = 0; cam.pitch = -.4; say('ASTRAL TIDES', '#7ef9ff', 'Be still and look up.'); }
  try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {}
  setTimeout(() => say('Avalokiteśvara', '#51dbea', held.size ? `Raven. You already hold ${held.size} of 13; the city remembers from the flat side too.` : 'Raven, on the Long Street. The roofs are low in the market and high at the heart. Jump twice to step on the sky.', 6000), 900);
  resume();
}
function resume() { school?.tick({ paused: false }); if (running) return; running = true; last = performance.now(); loopFrame = requestAnimationFrame(loop); }
function pause() { clearInput(); progress.flush(); school?.tick({ paused: true }); running = false; cancelAnimationFrame(loopFrame); loopFrame = null; }
function togglePause(force) {
  if (!started) return;
  paused = force ?? !paused;
  if(paused)cityHud.close();
  if (paused) {
    const busy = duel.active() || awning.opened, button = $('#pause-school');
    button.disabled = busy;
    button.querySelector('strong').textContent = school.active ? 'Continue Step School' : 'Step School';
    $('#pause-school-note').textContent = busy ? 'Available after your current encounter.' : school.active ? 'Pick up your current lesson.' : 'Footwork and light. No clock to beat.';
  }
  $('#pause').hidden = !paused;
  if (paused) { pauseMenu.setOpen(true); pause(); }
  else {
    // Reveal lesson controls before the menu restores their previous focus.
    resume(); pauseMenu.setOpen(false);
  }
}
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (started && !paused) resume(); });

// ── Simulation.
const R = .38;
function blockedAt(x, z, y) {
  for (const [ox, oz] of [[R, 0], [-R, 0], [0, R], [0, -R], [R * .7, R * .7], [-R * .7, R * .7], [R * .7, -R * .7], [-R * .7, -R * .7]]) if (hAt(x + ox, z + oz) > y + .45) return true;
  return false;
}
function update(dt) {
  awning?.tick(); school?.tick({ paused });
  clock += dt; updateArts(dt); stepCd = Math.max(0, stepCd - dt); me.coyote = Math.max(0, me.coyote - dt); me.jumpBuf = Math.max(0, me.jumpBuf - dt); me.chainT = Math.max(0, me.chainT - dt); me.shake = Math.max(0, me.shake - dt * 1.6); redCd = Math.max(0, redCd - dt);
  if (flare > 0) { flare = Math.max(0, flare - dt); if (!flare) say('', '', 'The flare settles. Àṣẹ fills again with every roof you run.', 2600); }
  if (keys.has('arrowleft')) cam.yaw += dt * 2.2; if (keys.has('arrowright')) cam.yaw -= dt * 2.2;
  // Moving: run, sprint, or the dash in progress.
  let mx = 0, mz = 0, finishedStep = null, finishedLight = null;
  stillFor = (!moveDir() && !dash && !pull && me.onGround && !kata.active) ? stillFor + dt : 0;
  if (pull) { /* position set after gravity */ } else if (dash) {
    const k = Math.min(dash.dur - dash.t, dt) / dash.dur; mx = dash.dx * k; mz = dash.dz * k; dash.t += dt;
    if (Math.random() < .7) ghostAt(me.x, me.y, me.z, me.yaw, dash.col);
    if (dash.t >= dash.dur) { if(dash.red)finishedLight=dash; if (dash.chain) finishedStep = dash; if (dash.chain) me.chainT = .45; if (dash.from && duel.fighting() && !dash.notTwo) duel.strike(dash.red ? (flare > 0 ? 'redFlare' : 'red') : 'step', dash.from, { x: me.x + mx, z: me.z + mz }); if (dash.red) { const a = dash.red, b = { x: me.x + mx, y: me.y + 1.2, z: me.z + mz }, len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); redLine.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); redLine.scale.set(redBoost ? 1.8 : 1, len, redBoost ? 1.8 : 1); redLine.lookAt(b.x, b.y, b.z); redLine.rotateX(Math.PI / 2); redLine.userData.t = clock; wave(b.x, me.y, b.z, dash.notTwo ? '#9b6bff' : '#ff2a3a', dash.notTwo ? 20 : 12); baalEvent({ type: 'red', from: a, to: b });
      if (dash.notTwo) { // Only a willing contest is struck; the street just glows (see notTwoHits).
        const seg = [{ x: a.x, z: a.z }, { x: b.x, z: b.z }];
        for (const t of notTwoHits([duel.fighting() && { kind: 'duel', hit: () => duel.strike('redNotTwo', ...seg) }, ...walkers.map(w => ({ kind: 'walker', w })), ...cars.map(c => ({ kind: 'car', c }))])) t.hit();
        redLine.scale.x = redLine.scale.z = 0; notTwoFX.fire(a, b); if (!reduced) { post.impact({ color: '#9b6bff', at: { x: .5, y: .55 } }); punchT = 0; me.shake = Math.max(me.shake, .3); }
        gainAse(0); if (!duel.fighting()) { danceT = NOT_TWO.dance; for (const w of walkers) if (Math.hypot(w.x - me.x, w.z - me.z) < 30) w.dance = 1.2 + Math.random(); wave(me.x, me.y, me.z, '#f2c46d', 8); } } } dash = null; }
  } else {
    // Momentum: quick to start, a short glide to stop, looser in the air.
    const d = moveDir(), sp = cityTravelSpeed(d?.mag || 0, d?.analog || false, keys.has('shift')) * (flare > 0 ? 1.45 : 1) * (kata.active ? .25 : 1);
    const tx = d ? d.x * sp : 0, tz = d ? d.z * sp : 0, acc = (me.onGround ? (d ? 70 : 46) : 24) * dt;
    const ex = tx - me.vx, ez = tz - me.vz, el = Math.hypot(ex, ez); if (el > acc && acc > 0) { me.vx += ex / el * acc; me.vz += ez / el * acc; } else if (acc > 0) { me.vx = tx; me.vz = tz; }
    mx = me.vx * dt; mz = me.vz * dt; me.speed = Math.hypot(me.vx, me.vz); if (d && !kata.active) me.yaw = Math.atan2(d.x, d.z);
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
  if (finishedStep?.chain===3) lastTriple={x:me.x,y:me.y,z:me.z,t:clock};
  if (finishedStep) stepEffects.burst({ from: finishedStep.from, to: { x: me.x, y: me.y, z: me.z }, color: finishedStep.col });
  if (finishedStep) baalEvent({ type: 'step', at: { x: me.x, z: me.z } });
  if (finishedStep) school?.recordStep({ distance: Math.hypot(me.x - finishedStep.from.x, me.z - finishedStep.from.z), airborne: finishedStep.airborne, chain: finishedStep.chain, kind: 'flash' });
  if(finishedLight)school?.recordLight({kind:finishedLight.notTwo?'fusion':'red',distance:Math.hypot(me.x-finishedLight.from.x,me.z-finishedLight.from.z),sinceBlue:finishedLight.sinceBlue});
  updateKata(dt);
  duel.update(dt); laserCd = Math.max(0, laserCd - dt); laserPose = Math.max(0, laserPose - dt);
  // Gravity, roofs and the ground. A flare floats a little.
  me.vy -= (flare > 0 ? 34 : 44) * dt; me.y += me.vy * dt;
  let floor = 0; for (const [ox, oz] of [[0, 0], [R * .6, 0], [-R * .6, 0], [0, R * .6], [0, -R * .6]]) floor = Math.max(floor, Math.min(hAt(me.x + ox, me.z + oz), me.y + .45 + Math.max(0, -me.vy * dt)));
  if (me.y <= floor) { const landing = !me.onGround; if (landing && me.vy < -18) { wave(me.x, floor, me.z, floor > 0 ? '#e9b9ce' : '#7ef9ff', 8); buzz(12); me.shake = Math.max(me.shake, Math.min(.35, -me.vy * .01)); } me.y = floor; me.vy = 0; me.onGround = true; me.airJumps = 0; me.airStep = false; if (landing && me.jumpBuf > 0) { me.jumpBuf = 0; jump(); } } else { if (me.onGround && me.vy <= 0) me.coyote = .12; me.onGround = false; }
  if (pull) { pull.t += dt; const p = Math.min(1, pull.t / pull.dur), e = p * p * (3 - 2 * p);
    me.x = pull.from.x + (pull.to.x - pull.from.x) * e; me.z = pull.from.z + (pull.to.z - pull.from.z) * e; me.y = pullHeight(pull.from.y, pull.to.y, p); me.vx = me.vz = me.vy = 0;
    if (!reduced && Math.random() < .6) ghostAt(me.x, me.y, me.z, me.yaw, '#3a7bff');
    if (p >= 1) { school?.recordLight({kind:'blue',distance:Math.hypot(me.x-pull.from.x,me.z-pull.from.z)}); blueEnd = clock; me.y = Math.max(pull.to.y, hAt(me.x, me.z)); me.onGround = true; wave(me.x, me.y, me.z, '#7ef9ff', 6); pull = null; } else me.onGround = false; }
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
  const dojoDoor = $('#dojo-door');
  dojoDoor.classList.toggle('on', nearStair || onDojo);
  dojoDoor.classList.toggle('on-roof', onDojo);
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
  for(const w of walkers){
    if (Math.hypot(w.x - me.x, w.z - me.z) > 150) placeWalker(w, { x: me.x, z: me.z });
    if (w.dance > 0) { w.dance -= dt; }
    else { const nx = w.x + Math.sin(w.a) * w.s * dt, nz = w.z + Math.cos(w.a) * w.s * dt; if (walkable(nx, nz) && Math.random() > dt * .15) { w.x = nx; w.z = nz; } else w.a += (Math.random() < .5 ? 1 : -1) * Math.PI / 2; }
  }
  const near=neighborhood.update(walkers,me,clock);
  farWalkers=0;
  for(const w of walkers){
    if(near.has(w))continue;
    const id=neighborhood.identity(w),dancing=!reduced&&w.dance>0;
    streetLife.walker(farWalkers++,{id,x:w.x,z:w.z,yaw:dancing?clock*8+id:w.a,
      phase:clock*w.s*4+id,hop:dancing?Math.abs(Math.sin(clock*12+id))*.13:0,still:reduced});
  }

}
function stepCars(dt) {
  const red = [1, .16, .22], warm = [1, .95, .82];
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
    streetLife.car(i, { x: c.x, z: c.z, yaw, danfo: c.danfo });
    const fx = Math.sin(yaw), fz = Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), L = c.danfo ? 2.36 : 2.04;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([f, side], j) => { const o = (i * 4 + j) * 3; lights[o] = c.x + fx * L * f + rx * .6 * side; lights[o + 1] = .7; lights[o + 2] = c.z + fz * L * f + rz * .6 * side; lightCol.set(f > 0 ? warm : red, o); });
  });
  streetLife.commit(farWalkers); lightGeo.attributes.position.needsUpdate = true; lightGeo.attributes.color.needsUpdate = true;
}

// ── Drawing.
// Heel sparks and speed lines: the run should feel as fast as it is.
const TRAIL_N = 90, trailPos = new Float32Array(TRAIL_N * 3).fill(-99), trailVel = new Float32Array(TRAIL_N * 3), trailLife = new Float32Array(TRAIL_N), trailCol = new Float32Array(TRAIL_N * 3), TRAIL_C = ['#7ef9ff', '#e9b9ce', '#ff2a3a'].map(c => new THREE.Color(c));
let trailT = 0, trailI = 0;
const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3)); trailGeo.setAttribute('color', new THREE.BufferAttribute(trailCol, 3));
const trail = new THREE.Points(trailGeo, new THREE.PointsMaterial({ size: .35, map: glowTex, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); trail.frustumCulled = false; scene.add(trail);
const speedLines = Object.assign(document.createElement('div'), { className: 'speed-lines' }); speedLines.setAttribute('aria-hidden', 'true'); document.body.appendChild(speedLines);
const camPos = new THREE.Vector3(), target = new THREE.Vector3();
let followYaw = 0, followPitch = .22;
function animate(dt) {
  post.setPunch(reduced ? 0 : Math.min(.2, me.shake * .6));
  awningArt.render();
  const decorationDt = reduced ? 0 : dt, phase = reduced ? 0 : clock;
  ntCd = Math.max(0, ntCd - dt); notTwoFX.update(dt); if (started && !paused) tidesTick(dt);
  // Cinema for big moments only (Astral Tides, Not-Two Light, Baal's dawn): letterbox, streak, split grade.
  dawnT = Math.max(0, dawnT - dt); cineV += (((tideT >= 0 || notTwoFX.active || dawnT > 0) ? 1 : 0) - cineV) * Math.min(1, dt * 3); post.setCine(cineV); document.body.classList.toggle('cine', cineV > .5);
  loveBeacon.update(me, midnight, clock);
  { const moving = Boolean(moveDir()) || dash || pull; if (danceOn && moving) { danceOn = false; danceFor = discoFor = 0; $('#btn-dance')?.setAttribute('aria-pressed', 'false'); }
    danceFor = danceOn ? danceFor + dt : 0; const on = danceOn && !duel.fighting() && discoOn(danceFor, discoFor); discoFor = on ? discoFor + dt : danceOn ? discoFor : 0;
    if (danceOn && discoFor >= DISCO.max) { danceOn = false; $('#btn-dance')?.setAttribute('aria-pressed', 'false'); }
    discoLevel += ((on ? 1 : 0) - discoLevel) * Math.min(1, dt * 2.5); disco.update(me, discoFor, discoLevel);
    if (on && !discoSent) { discoSent = true; emit('disco', { bpm: DISCO.bpm }); } if (!on) discoSent = false;
    if (danceOn) { const { beat } = beatAt(discoFor), fl = flipped(beat);
      if (!reduced) { me.face += dt * 7 * (fl ? -1 : 1); if (me.onGround && on && beatAt(discoFor).phase < .08) me.vy = Math.max(me.vy, 2.4); }
      if (on && fl !== discoFlip) { discoFlip = fl; if (!reduced) discoTurn = Math.PI / 2; if (!discoTagged) { discoTagged = true; cutIn(...DISCO.tag, '#ff2a6d'); } } }
    if (discoTurn > 0) { const step = Math.min(discoTurn, dt * Math.PI / 2 / (4 * 60 / DISCO.bpm)); cam.yaw += step; discoTurn -= step; } }
  if (midnight > LOVE.at && !loveSaid) { loveSaid = true; say('愛 · Love Beacon', '#e9b9ce', LOVE.line); } if (midnight < .3) loveSaid = false;
  if (midnight > .6 && !midnightSent) { midnightSent = true; emit('midnight', { dark: midnight }); } if (midnight < .2) midnightSent = false;
  mischiefT = Math.max(0, mischiefT - dt); if (mischiefT <= 0) document.body.classList.remove('naughty'); oracle.update(clock, mischiefT, reduced);
  { const nearO = started && Math.hypot(me.x - oracleAt.x, me.z - oracleAt.z) < ORACLE.near; if (nearO && !oracleSaid && tideT < 0) { oracleSaid = true; tides.say(fortuneFor(oracleN++), 'The Eight-Ball Oracle'); setTimeout(() => { if (tideT < 0) tides.hide(); }, 4500); } if (!nearO) oracleSaid = false; }
  { const near = started && nearGang(me, gangAt); gang.update(near); if (near && !gangSaid && tideT < 0) { gangSaid = true; tides.say('Galaxy Gang', `${GANG[0][0]} · ${GANG[0][1]} · and friends`); setTimeout(() => { if (tideT < 0) tides.hide(); }, 6000); } if (!near) gangSaid = false; }
  if (danceT > 0) { danceT -= dt; if (!reduced) { me.face += dt * 11; } if (me.onGround && !reduced && Math.sin(danceT * 18) > .96) me.vy = Math.max(me.vy, 3.2); }
  sky.update(clock); orcaSky.update(clock); blueFX.update(dt, me);
  { const b = notTwoNow() ? 'nt' : (started && !paused && Boolean(blueTarget())) ? 'blue' : 'red'; if (b !== update.blue) { update.blue = b; const el = $('#btn-red'); el.classList.toggle('blue', b === 'blue'); el.classList.toggle('not-two', b === 'nt'); el.textContent = b === 'nt' ? '不二' : b === 'blue' ? '青光' : '赤光'; el.setAttribute('aria-label', b === 'nt' ? 'Not-two light: red and blue fused' : b === 'blue' ? 'Blue light pull' : 'Red light dash'); } }
  if (baal.group.visible) { baalEvent({ type: 'tick' }); baal.update(dt, clock, me);
    const bx = me.x - baal.position.x, bz = me.z - baal.position.z, bd = Math.hypot(bx, bz);
    { const want = baalState.mode === 'converted' ? 0 : clamp((MIDNIGHT.far - bd) / (MIDNIGHT.far - MIDNIGHT.near), 0, 1); midnight += (want - midnight) * Math.min(1, dt * 2.5);
      if (Math.abs(midnight - midnightShown) > .02) { midnightShown = midnight; applyMidnight(midnight, false); }
      if (!midnightSaid && midnight > .6) { midnightSaid = true; cutIn('RAVEN · MIDNIGHT', 'THE LAMPS GO OUT', 'Only red light and the shadow remain.', '#9b6bff'); } }
    if (!update.baalHint && bd < 45) { update.baalHint = true; say('Baal', '#9b6bff', 'Where the lanterns end. Flash step past it from three sides, then answer with Red Light.', 6000); }
    if (baalState.mode === 'drift' && bd < BAAL_RULES.touchRadius && Math.abs(me.y - baal.position.y) < 2.5 && bd > .01) { me.vx += bx / bd * 6 * dt * 10; me.vz += bz / bd * 6 * dt * 10; } }
  P.position.set(me.x, me.y, me.z);
  {
    const facing=followCityHeading({face:me.face,yaw:me.yaw,lean:me.lean,speed:me.speed,dt});
    const combat=kata.active?{stage:kata.stage,elapsed:kata.elapsed,...currentKata(kata)}:null;
    const combatFace=combatFacing({face:me.face,yaw:me.yaw,kata:combat,reduced});
    me.face=combat?combatFace:facing.face;me.lean=facing.lean;
  }
  P.rotation.y = me.face;
  const glance=duel.active()||school?.active?0:neighborhood.glance;
  hero.update({ time: clock, dt, glance, heading: me.yaw, speed: me.speed, step: me.step, onGround: me.onGround, vy: me.vy, dash, laserPose, lean: me.lean, reduced, travelBlocked: Boolean(pull || danceOn || danceT > 0), kataWindow: kata.window, kata: kata.active ? { stage: kata.stage, elapsed: kata.elapsed, landed: kataLanded, ...currentKata(kata) } : null });
  kataFX.update({ dt });
  cityDetail.update({ time: clock, dt, player: me });
  if(lastTriple){
    const age=clock-lastTriple.t;
    drawDial(age,lastTriple.x,lastTriple.y,lastTriple.z);
    if(age>=.6)lastTriple=null;
  }
  { const d = moveDir() || { x: Math.sin(me.yaw), z: Math.cos(me.yaw) }, n = Math.hypot(d.x, d.z)||1; stepEffects.update({ dt, player: me, floor: roofAt(me.x,me.z), training: school?.active && school.state.course!=='light' && !school.state.finished && !paused, aim: { x:d.x/n, z:d.z/n }, blocked: blockedAt, reach: (flare>0?19:13)*(me.chainT>0&&me.chain===2?1.35:1) }); }
  const pulse = 1 + Math.sin(phase * 3) * .15;
  auraLight.intensity = (flare > 0 ? 38 : 0.9 + progress.ase * .04) * pulse; auraLight.color.set(flare > 0 ? '#f2c46d' : dash?.red ? '#ff2a3a' : '#e6c294');
  // Aura particles spiral up from her feet.
  const level = flare > 0 ? 1.6 : .06 + progress.ase / 200;
  for (let i = 0; i < AURA_N; i++) {
    auraLife[i] += decorationDt * (.5 + level * .6); if (auraLife[i] > 1) { auraLife[i] -= 1; auraSeed[i] = Math.random() * TAU; }
    const l = auraLife[i], a = auraSeed[i] + l * 4 * (i % 2 ? 1 : -1), r = (i % 4 < 1 ? .35 : .7) * (1 + level * .6) * (1 - l * .4);
    auraPos[i * 3] = me.x + Math.cos(a) * r; auraPos[i * 3 + 1] = me.y + l * (2.4 + level * 2.2); auraPos[i * 3 + 2] = me.z + Math.sin(a) * r;
  }
  auraGeo.attributes.position.needsUpdate = true; aura.visible = flare > 0 || Boolean(dash) || kata.active || progress.ase >= 70; auraMat.size = .07 + level * .11; auraMat.opacity = dash ? .4 : flare > 0 ? .6 : kata.active ? .35 : .08 + progress.ase / 400;
  pillar.material.opacity = flare > 0 ? (.05 + Math.sin(clock * 10) * .015) * Math.min(1, flare / 1.5) : 0;
  for (const g of ghosts) { const age = clock - g.userData.t; g.userData.mat.opacity = age < .45 ? (reduced ? .05 : .14) * (1 - age / .45) : 0; }
  for (const w of waves) { const age = clock - w.userData.t; if (age < .7) { const k = age / .7, sz = (w.userData.size || 14) * (.15 + k); w.scale.set(sz, sz, sz); w.material.opacity = 1 - k; } else w.material.opacity = 0; }
  { const age = clock - redLine.userData.t; const life = redBoost ? 2.4 : 1.4; redLine.material.opacity = age < life ? (1 - age / life) * (redBoost ? 1 : .9) : 0; }
  ade.userData.halo.rotation.z += decorationDt * .4; ade.userData.beam.material.opacity = (held.size === 13 ? .32 : .16) + Math.sin(clock * 1.3) * .03;
  dojo.userData.ember.rotation.z = phase * .9; dojo.userData.mint.rotation.z = phase * .9;
  const onCourt=Math.hypot(me.x-dojo.position.x,me.y-dojo.position.y,me.z-dojo.position.z)<28;
  if(onCourt&&!dojo.userData.students){
    dojo.userData.students=[0,1].map(i=>{
      const student=createResident(THREE,i,residentGeometry(THREE,i,true),neighborhood.material);
      dojo.add(student.mesh);
      return student;
    });
  }
  dojo.userData.fighters.forEach((f,i)=>{
    const student=dojo.userData.students?.[i];
    f.visible=!onCourt;
    if(student)student.mesh.visible=onCourt;
    posePartner(onCourt?student.mesh:f,onCourt?student:null,i,phase,reduced);
  });
  towerMat.uniforms.time.value = clock;
  duel.animate(dt, clock);
  { const age = clock - laser.userData.t, k = age < .28 ? 1 - age / .28 : 0; laserCore.material.opacity = k; laserGlow.material.opacity = k * .55; laserGlow.scale.x = laserGlow.scale.y = 1 + (1 - k) * 1.5; laserHit.material.opacity = k; laserHit.scale.setScalar(3 + (1 - k) * 4); }
  // Rain falls around the camera.
  for (let i = 0; i < RAIN_N; i++) { const o = i * 6; rainPos[o + 1] -= dt * 38; if (rainPos[o + 1] < 0) { rainPos[o] = camera.position.x + Math.random() * 60 - 30; rainPos[o + 1] = 30 + Math.random() * 10; rainPos[o + 2] = camera.position.z + Math.random() * 60 - 30; } rainPos[o + 3] = rainPos[o] - .1; rainPos[o + 4] = rainPos[o + 1] - .9; rainPos[o + 5] = rainPos[o + 2]; }
  if (RAIN_N) rainGeo.attributes.position.needsUpdate = true;
  // The camera: behind and above, pulled in if a tower stands between.
  target.set(me.x, me.y + 1.45, me.z);
  const duelCam = duel.camera(cam, camPos, target, dt);
  if (duelCam === 'cine') { camera.position.lerp(camPos, Math.min(1, dt * 3)); camera.lookAt(target); camera.fov = cam.fov = lerp(cam.fov, 58, Math.min(1, dt * 3)); camera.updateProjectionMatrix(); return; }
  if (!duelCam) { const shoulder = camera.aspect < 1 ? .22 : .58; target.x += Math.cos(cam.yaw) * shoulder; target.z -= Math.sin(cam.yaw) * shoulder; }
  let dist = (duelCam === 'lock' ? cam.dist + (camera.aspect < 1 ? 4 : 2) : cam.dist) + (flare > 0 ? 1.2 : 0) + Math.min(2, me.speed * .06);
  followYaw += Math.atan2(Math.sin(cam.yaw - followYaw), Math.cos(cam.yaw - followYaw)) * Math.min(1, dt * 10);
  followPitch = lerp(followPitch, cam.pitch, Math.min(1, dt * 10));
  const ox = Math.sin(followYaw) * Math.cos(followPitch), oy = Math.sin(followPitch), oz = Math.cos(followYaw) * Math.cos(followPitch);
  for (let s = 1; s <= 10; s++) { const k = s / 10 * dist; if (roofAt(target.x + ox * k, target.z + oz * k) > target.y + oy * k - .3) { dist = Math.max(1.6, k - .6); break; } }
  camPos.set(target.x + ox * dist, Math.max(.6, target.y + oy * dist), target.z + oz * dist);
  camera.position.lerp(camPos, Math.min(1, dt * 10));
  if (me.shake > 0 && !reduced) { const k = me.shake * .6; camera.position.x += (Math.random() - .5) * k; camera.position.y += (Math.random() - .5) * k; }
  camera.lookAt(target); if (!reduced) camera.rotateZ(me.lean * .25);
  const fast = clamp((me.speed - 9) / 10, 0, 1);
  cam.fov = lerp(cam.fov, (camera.aspect < 1 ? 72 : 62) + fast * 9 + (dash ? 14 : 0) + (flare > 0 ? 6 : 0), Math.min(1, dt * 6)); punchT += dt; camera.fov = cam.fov - (reduced ? 0 : punchFov()); camera.updateProjectionMatrix();
  speedLines.style.opacity = reduced ? 0 : Math.min(.85, fast * .5 + (dash ? .6 : 0)); speedLines.style.setProperty('--sl', dash?.col || (flare > 0 ? '#f2c46d' : '#e9b9ce'));
  // Sparks off her heels when she really runs.
  trailT -= dt; if (me.onGround && fast > .5 && trailT <= 0) { trailT = .035; const i = trailI++ % TRAIL_N, c = TRAIL_C[trailI % 3]; trailPos.set([me.x + (Math.random() - .5) * .4, me.y + .1, me.z + (Math.random() - .5) * .4], i * 3); trailVel.set([(Math.random() - .5) * 3, 2 + Math.random() * 3, (Math.random() - .5) * 3], i * 3); trailLife[i] = .45; trailCol.set([c.r, c.g, c.b], i * 3); }
  for (let i = 0; i < TRAIL_N; i++) if (trailLife[i] > 0) { trailLife[i] -= dt; trailVel[i * 3 + 1] -= 9 * dt; for (let k = 0; k < 3; k++) trailPos[i * 3 + k] += trailVel[i * 3 + k] * dt; if (trailLife[i] <= 0) trailPos[i * 3 + 1] = -99; }
  trailGeo.attributes.position.needsUpdate = true; trailGeo.attributes.color.needsUpdate = true;
}
function resize() { const w = innerWidth, h = innerHeight; cam.dist = w < h ? 7 : 5.8; renderer.setSize(w, h, false); post.resize(); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
function loop(now) {
  loopFrame = null;
  if (!running) return;
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now;
  if (hitstop > 0) hitstop -= dt; else update(dt);
  animate(hitstop > 0 ? 0 : dt);
  wetStreets.update(dt);
  post.render();
  if (running) loopFrame = requestAnimationFrame(loop);
}

awning = mountAwning({
  getPosition: () => ({ x: me.x / S, y: me.z / S }),
  available: () => started && !paused && !duel.active() && me.onGround && me.y < 1,
  onOpen: () => { school?.stop(); kata = freshKata(); kataContacts = 0; paused = true; pause(); keys.clear(); stick.id = null; stick.mag = stick.dx = stick.dy = 0; ring.classList.remove('on'); look.id = null; },
  onClose: () => { paused = false; if (!document.hidden) resume(); },
});
school = mountStepSchool({ available: () => started && !paused && !duel.active() && !awning.opened, coarse,
  lightStatus: () => {
    const charge={phase:'charge',label:'Àṣẹ · blue + red',value:flare>0?65:progress.ase,max:65,display:flare>0?'FLARE':`${Math.min(65,Math.floor(progress.ase))} / 65`};
    const cue=(text,meter=charge)=>({text,meter});
    if(notTwoNow()){const remaining=Math.max(0,NOT_TWO.window-(clock-blueEnd));return cue(coarse?'NOW · tap 不二. Release first.':'NOW · press R again. Release first.',{phase:'answer',label:'Answer window',value:remaining,max:NOT_TWO.window,display:`${remaining.toFixed(1)}s`});}
    if(pull)return cue('Drawing in. Wait for your feet to land.',{phase:'pull',label:'Blue pull',value:pull.t,max:pull.dur,display:'LAND → ANSWER'});
    if(progress.ase<65&&flare<=0)return cue(`Charge ${Math.floor(progress.ase)} / 65 · STEP builds Àṣẹ.`);
    if(redCd>0||ntCd>0)return cue('Let the light settle; then make a fresh pull.');
    if(blueTarget())return cue(coarse?'BLUE READY · tap 青光, then release.':'BLUE READY · press R, then release.',{phase:'ready',label:'Blue ready',value:1,max:1,display:'PULL → RELEASE'});
    const nearest=lanterns.map(l=>({x:l.x*S,z:l.y*S,d:Math.hypot(l.x*S-me.x,l.y*S-me.z)})).sort((a,b)=>a.d-b.d)[0];
    if(!nearest)return cue('Find a clear roof edge ahead.');
    if(nearest.d<3.7)return cue('Step back from the lantern, then face it again.');
    if(nearest.d>24)return cue(`Practice lantern · ${Math.round(nearest.d)}m away. Follow its pink light.`);
    const angle=angD(Math.atan2(nearest.x-me.x,nearest.z-me.z),me.yaw);
    if(Math.abs(angle)>.45)return cue(`Face the practice lantern to your ${angle>0?'right':'left'}.`);
    return cue(stillFor<.6?'Hold still for 0.6s. Let blue gather.':'Find a clear line to the lantern.');
  }
});
// Before you begin: the city, lit, from a slow angle on the street.
cam.yaw = 0; me.yaw = Math.PI; cam.pitch = .22; animate(0.016); camera.position.copy(camPos); camera.lookAt(target); wetStreets.update(0); post.render();
$('#controls-hint').textContent = coarse ? 'Left thumb: run. Right thumb: look. JUMP twice to step on the sky. STEP: flash step. 赤光: red light (40 Àṣẹ). Full Àṣẹ: JUMP in the air to flare.' : 'WASD run · drag to look · Space jump, again to sky-step · Shift sprint · Q flash step · R red light · F cast · 1–3 art · G flare · Esc pause';
renderHud();
$('#begin-school').disabled = false; $('#begin').disabled = false; $('#begin').removeAttribute('aria-busy'); $('#begin').textContent = held.size ? `Run back in (${held.size}/13 held)` : 'Run in';
window.__p = { toggleDance, get discoLevel() { return discoLevel; }, oracleAt, get mischiefT() { return mischiefT; }, flashStep, gangAt, get tideT() { return tideT; }, tides, setAse: v => { progress.ase = v; renderHud(); }, notTwoLight: () => { if (notTwoNow()) { notTwoLight(); return true; } return false; }, get notTwoReady() { return notTwoNow(); }, get danceT() { return danceT; }, orcaSky, get midnight() { return midnight; }, blueLight: () => { const t = blueTarget(); if (t) blueLight(t); return t; }, get stillFor() { return stillFor; }, get pull() { return pull; }, baal, baalRoof, lanternRow, get baalState() { return baalState; }, baalSpot, get kata() { return { ...kata }; }, lightStrike, get kataContacts() { return kataContacts; }, get kataMastered() { return kataMastered; }, school, hero, inspect: () => ({ residents: neighborhood.count, students: dojo.userData.students?.filter(s=>s.mesh.visible).length||0, hero: hero.inspect(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, streetLifeCalls: streetLife.drawCalls, cameraDistance: camera.position.distanceTo(target), cameraYaw: Math.atan2(camera.position.x-target.x,camera.position.z-target.z), post: post.enabled }), awning, duel, fireLaser, projectiles, castArt, lanterns, me, cam, city, jump, flashStep, redLight, flareUp, begin, set ase(v) { progress.ase = v; renderHud(); }, get ase() { return progress.ase; }, held, togglePause, threadObjs, take };

progress.subscribe(() => { for (const o of threadObjs) o.grp.visible = !held.has(o.t.id); renderHud(); });

for (const door of document.querySelectorAll('.rain-door')) for (const type of ['keydown', 'keyup']) door.addEventListener(type, e => e.stopPropagation());
