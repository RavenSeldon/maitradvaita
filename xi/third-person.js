import { createCrystalMaterials, createWetAsphaltMaps } from './3d/crystal-materials.js';
import { createStreetSurfaces, createNightSigns, createStreetBanners } from './street-surfaces.js';
import { createHero } from './3d/hero.js';
import { createNightSky, createPost, neonEnvironment } from './3d/look.js';
// Original procedural city presentation. Physics, saves, vows and authorship stay in game.js.
// Three.js r187 is vendored with its MIT license; no CDN or remote asset requests.
import * as THREE from './vendor/three.min.js';
import { TILE, N, T } from './world.js';
import { relativeMove, cameraFraction } from './camera.js';
import { projectSigils } from '../src/app/project-sigils.js';

const S = .05, TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const angle = a => Math.atan2(Math.sin(a), Math.cos(a));
export function createThirdPerson({ canvas, city, reduced, coarse, onLost, decorate, welcomeText = 'ÌLÚ / RED HOUR' }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !coarse, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, coarse ? 1.25 : 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#010103');
  scene.fog = new THREE.FogExp2('#09080d', .012);
  const decoration = decorate?.({ scene, THREE });
  const camera = new THREE.PerspectiveCamera(coarse ? 67 : 61, 1, .08, 360);
  scene.add(new THREE.HemisphereLight('#a6b8d2', '#38222a', 1.65));
  const moonlight = new THREE.DirectionalLight('#cad6e4', 2.25); moonlight.position.set(-25, 55, -30); scene.add(moonlight);
  const rim = new THREE.DirectionalLight('#ee2446', .75); rim.position.set(20, 12, 20); scene.add(rim);
  const surfaces = createStreetSurfaces(THREE);
  const reflection = neonEnvironment(THREE);
  const wetRoad = createWetAsphaltMaps(THREE, { coarse });
  surfaces.road.envMap = reflection;
  surfaces.road.envMapIntensity = 0.95;
  surfaces.road.roughness = 0.92;
  surfaces.road.roughnessMap = wetRoad.roughnessMap;
  surfaces.road.bumpMap = wetRoad.bumpMap;
  surfaces.road.bumpScale = 0.03;
  surfaces.road.metalness = 0.36;
  const crystal = createCrystalMaterials(THREE, { coarse });
  const mat = (color, metalness = .12) => new THREE.MeshStandardMaterial({ color, roughness: .65, metalness });
  const glow = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const cube = new THREE.BoxGeometry(1, 1, 1), sphere = new THREE.SphereGeometry(1, 10, 8);
  const metal = mat('#333c48', .35), red = glow('#ff2348'), gold = glow('#ffcb77'), white = glow('#c9f9ff');
  const skin = mat('#713d28', .05), sole = mat('#03040a');
  const boxes = [], buildings = [], windows = [], trims = [], paving = [], poles = [], structure = [], glazing = [];
  const dummy = new THREE.Object3D();
  function batch(items, material, parent = scene, geometry = cube, partition = true) {
    // City-wide instance bounds rendered every block even in a narrow phone view.
    // Spatial batches let Three cull whole neighbourhoods with no per-frame traversal.
    if (partition && items.length > 200) {
      const cells = new Map(), group = new THREE.Group(); parent.add(group);
      for (const p of items) {
        const key = `${Math.floor(p.x / 48)},${Math.floor(p.z / 48)}`;
        if (!cells.has(key)) cells.set(key, []); cells.get(key).push(p);
      }
      for (const cell of cells.values()) batch(cell, material, group, geometry, false);
      return group;
    }
    const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length)); mesh.count = items.length;
    items.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z); dummy.scale.set(p.w, p.h, p.d); dummy.rotation.set(0, p.a || 0, 0); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix); if (p.c) mesh.setColorAt(i, new THREE.Color(p.c));
    });
    parent.add(mesh); return mesh;
  }
  function box(parent, material, x, y, z, w, h, d) {
    const mesh = new THREE.Mesh(cube, material); mesh.position.set(x, y, z); mesh.scale.set(w, h, d); parent.add(mesh); return mesh;
  }
  const ground = box(scene, surfaces.road, N * TILE * S / 2, -.12, N * TILE * S / 2, 220, .2, 220);
  {
    const midX = (N / 2) * TILE * S;
    const archDefs = [
      { z: (N - 15) * TILE * S, y: 6.4, main: 'ÌLÚ · 不二 · 24H', sub: 'THE LONG STREET · NIGHT MARKET', glow: '#e8294a' },
      { z: (N - 27) * TILE * S, y: 6.6, main: '如實 · ỌJÀ NIGHT', sub: 'NON-DUAL DISTRICT · OPEN', glow: '#f2be6b' },
    ];
    for (const a of archDefs) {
      const m = crystal.makeArchSign(a.main, a.sub, a.glow);
      const sign = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 2.05), m);
      sign.position.set(midX, a.y, a.z);
      scene.add(sign);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.14, 0.14), new THREE.MeshStandardMaterial({ color: '#1b1d26', roughness: 0.45, metalness: 0.72 }));
      bar.position.set(midX, a.y + 1.12, a.z);
      scene.add(bar);
    }
    const holoMat = crystal.makeConstellationHolo();
    const holo = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 10.6), holoMat);
    holo.position.set(midX - 7.8, 12.2, (N - 22) * TILE * S);
    holo.rotation.y = 0.28;
    scene.add(holo);
  }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const tile = city.tiles[y * N + x];
    if (tile === T.ROAD || tile === T.BUILD) continue;
    paving.push({ x: (x + .5) * TILE * S, y: tile === T.WATER ? -.09 : .025, z: (y + .5) * TILE * S, w: TILE * S - .015, h: .08, d: TILE * S - .015,
      c: tile === T.WATER ? '#06141b' : tile === T.PARK ? '#111c18' : tile === T.PLAZA ? '#23232a' : '#272a30' });
  }
  batch(paving, mat('#ffffff', .3));
  for (const [index, b] of city.buildings.entries()) {
    const x = (b.x0 + b.x1) * S / 2, z = (b.y0 + b.y1) * S / 2;
    const w = (b.x1 - b.x0) * S, d = (b.y1 - b.y0) * S, h = 2.2 + b.h * 3.4;
    const facade = ['#292938', '#272c39', '#312832'][index % 3];
    buildings.push({ x, y: h / 2, z, w, h, d, c: facade });
    buildings.push({ x, y: h + .12, z, w: w + .13, h: .24, d: d + .13, c: '#26303d' });
    boxes.push({ min: { x: x - w / 2, y: 0, z: z - d / 2 }, max: { x: x + w / 2, y: h + .3, z: z + d / 2 } });
    const landmark = b.roof === 'dojo';
    const redFront = !landmark && index % 7 === 2;
    const rimInk = landmark ? '#af865c' : '#626d7d';
    for (const side of [-1, 1]) {
      // One restrained light-facing rim. Leave the opposite side as silhouette.
      if (side === -1 || landmark) {
        trims.push({ x, y: h - .16, z: z + side * (d / 2 + .02), w, h: .045, d: .04, c: rimInk });
        trims.push({ x: x + side * (w / 2 + .02), y: h - .16, z, w: .04, h: .045, d, c: rimInk });
      }
      // Opaque piers and projecting floor bands give the windows actual depth.
      for (let level = 3.1; level < h - .8; level += 1.7) {
        structure.push({x, y:level-.45, z:z+side*(d/2+.07), w:w+.14, h:.15, d:.17});
        structure.push({x:x+side*(w/2+.07), y:level-.45, z, w:.17, h:.15, d:d+.14});
        glazing.push({x, y:level, z:z+side*(d/2+.012), w:w-.3, h:.83, d:.025});
        glazing.push({x:x+side*(w/2+.012), y:level, z, w:.025, h:.83, d:d-.3});
      }
      for (let wx = -.5*w+.2; wx < w/2; wx += 1.8) {
        structure.push({x:x+wx,y:(h+2.28)/2,z:z+side*(d/2+.09),w:.12,h:h-2.28,d:.2});
      }
      for (let wz = -.5*d+.2; wz < d/2; wz += 1.8) {
        structure.push({x:x+side*(w/2+.09),y:(h+2.28)/2,z:z+wz,w:.2,h:h-2.28,d:.12});
      }
      // Recesses frame individual occupied bays at pedestrian height.
      // They are painted on the existing footprint; the collision boxes never change.
      for (const sideways of [false, true]) {
        const tx = Math.floor((sideways ? x + side * (w / 2 + .1) : x) / (TILE * S));
        const tz = Math.floor((sideways ? z : z + side * (d / 2 + .1)) / (TILE * S));
        const lot = tx >= 0 && tx < N && tz >= 0 && tz < N ? city.tiles[tz * N + tx] : T.ROAD;
        if (lot === T.BUILD || lot === T.WATER) continue;
        const length = sideways ? d : w;
        const at = (rows, offset, y, width, height, depth, outward, c) => rows.push({
          x: sideways ? x + side * (w/2 + outward) : x + offset,
          y, z: sideways ? z + offset : z + side * (d/2 + outward),
          w: sideways ? depth : width, h: height, d: sideways ? width : depth, c
        });
        const accent = landmark ? '#dbab72' : redFront && !sideways ? '#ff3458' : '#9bacb4';
        const bays = Math.min(coarse ? 2 : 3, Math.max(1, Math.floor(length / 2.5)));
        at(buildings, 0, 1.13, length - .22, 2.24, .10, .045, '#080913');
        for (let bay = 0; bay < bays; bay++) {
          const offset = (bay - (bays - 1)/2) * (length - .3) / bays;
          const span = Math.min(1.56, (length - .3) / bays - .12);
          const lit = (index + bay + (sideways ? 2 : 0)) % 3 !== 1;
          at(windows, offset, 1.13, span, 1.63, .025, .105, lit ? '#665049' : '#263643');
          at(buildings, offset, 1.04, .07, 1.84, .06, .129, '#11121a');
          at(buildings, offset, .64, span, .075, .06, .129, '#141622');
        }
        at(buildings, 0, 2.17, length - .05, .17, .25, .105, '#292632');
        at(trims, -length * .17, 2.08, length * (landmark || redFront ? .56 : .25), .045, .025, .23, accent);
      }
      for (let level = 3.1; level < h - .8; level += 1.7) {
        for (let wx = -.5 * w + .6; wx < w / 2 - .3; wx += 1.0) {
          if (Math.sin(wx * 81 + level * 27 + b.seed) > .15) windows.push({ x: x + wx, y: level, z: z + side * (d / 2 + .025), w: .32, h: .82, d: .035, c: Math.sin(wx + level) > 0 ? '#796752' : '#25434d' });
        }
        for (let wz = -.5 * d + .6; wz < d / 2 - .3; wz += 1.2) {
          if (Math.sin(wz * 63 + level * 18 + b.seed) > .2) windows.push({ x: x + side * (w / 2 + .025), y: level, z: z + wz, w: .035, h: .82, d: .32, c: '#4e3c43' });
        }
      }
    }
    // Setback service crown: breaks the box silhouette without changing the street footprint.
    if (h > 6) {
      const cap = 1.2 + (b.seed % 4) * .4;
      buildings.push({x,y:h+cap/2,z,w:w*.65,h:cap,d:d*.65,c:facade});
      structure.push({x:x-w*.22,y:h+cap+.55,z,w:.065,h:1.1,d:.065});
      trims.push({x:x-w*.22,y:h+cap+1.13,z,w:.075,h:.06,d:.075,c:'#b62e44'});
      boxes.push({min:{x:x-w*.33,y:h,z:z-d*.33},max:{x:x+w*.33,y:h+cap,z:z+d*.33}});
    }
  }
  batch(buildings, surfaces.wall, scene, surfaces.architecture); batch(structure, metal); batch(glazing, surfaces.glass);
  batch(windows, glow('#ffffff')); batch(trims, glow('#ffffff'));
  createNightSigns(THREE, scene, city.buildings, S);
  createStreetBanners(THREE, scene, city.buildings, S);
  for (const l of city.lamps) {
    poles.push({ x: l.x * S, y: 1.55, z: l.y * S, w: .07, h: 3.1, d: .07 });
  }
  batch(poles, metal);
  batch(city.lamps.map(l => ({ x: l.x * S, y: 3.15, z: l.y * S, w: .22, h: .12, d: .22, c: (Math.floor(l.x / TILE) + Math.floor(l.y / TILE)) % 5 === 0 ? '#f04962' : '#a7b4c8' })), glow('#ffffff'));
  const roadLines = [];
  for (let r = 0; r <= 9; r++) for (let along = 2; along < N; along += 2) {
    const v = (r * 9 + 1) * TILE * S, a = along * TILE * S;
    roadLines.push({ x: a, y: .002, z: v, w: .8, h: .015, d: .055, c: '#82644f' }, { x: v, y: .002, z: a, w: .055, h: .015, d: .8, c: '#82644f' });
  }
  batch(roadLines, glow('#ffffff'));
  // Soft red light pools and rain-slick streaks, batched into two draw calls.
  const lightCanvas = document.createElement('canvas'); lightCanvas.width = lightCanvas.height = 64;
  const lg = lightCanvas.getContext('2d'), gradient = lg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255,255,255,.65)'); gradient.addColorStop(.25, 'rgba(255,255,255,.26)'); gradient.addColorStop(1, 'rgba(255,255,255,0)'); lg.fillStyle = gradient; lg.fillRect(0, 0, 64, 64);
  const lightTexture = new THREE.CanvasTexture(lightCanvas);
  const poolMat = new THREE.MeshBasicMaterial({ map: lightTexture, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .26, toneMapped: false });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), poolMat, city.lamps.length + city.puddles.length);
  [...city.lamps.map(l => ({ x: l.x, y: l.y, w: 2.4, d: 5.5, c: (Math.floor(l.x / TILE) + Math.floor(l.y / TILE)) % 5 === 0 ? '#df2548' : '#435674' })), ...city.puddles.map(p => ({ ...p, w: p.rx * S * 1.7, d: p.ry * S * .4 }))].forEach((p, i) => {
    dummy.position.set(p.x * S, .085, p.y * S); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(p.w, p.d, 1); dummy.updateMatrix(); pools.setMatrixAt(i, dummy.matrix); pools.setColorAt(i, new THREE.Color(p.c));
  }); scene.add(pools);
  // Dark sculptural trees and their red lanterns.
  const trunks = [], crowns = [];
  for (const t of city.trees) {
    trunks.push({ x: t.x * S, y: .7, z: t.y * S, w: .13, h: 1.4, d: .13 });
    crowns.push({ x: t.x * S, y: 1.8, z: t.y * S, w: t.r * S * 1.5, h: 1.4, d: t.r * S * 1.5, a: Math.PI / 4, c: '#15342e' });
  }
  batch(trunks, metal, scene, new THREE.CylinderGeometry(.5, .65, 1, 7));
  batch(crowns, mat('#ffffff'), scene, new THREE.IcosahedronGeometry(.65, 1));
  // Crown architecture: an open golden diadem, not a flat sprite.
  const crown = new THREE.Group(); crown.position.set(city.tower.x * S, 0, city.tower.y * S); scene.add(crown);
  const crownSpire = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.7, 18, 10), surfaces.wall);
  crownSpire.position.y = 9; crown.add(crownSpire);
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * TAU;
    box(crown, gold, Math.cos(a) * 3, 20, Math.sin(a) * 3, .18, 5 + (i % 2) * 2, .18);
  }
  const torusGeo = new THREE.TorusGeometry(1, .018, 6, 64);
  function ring(parent, material, x, y, z, radius) {
    const m = new THREE.Mesh(torusGeo, material); m.rotation.x = Math.PI / 2; m.position.set(x, y, z); m.scale.setScalar(radius); parent.add(m); return m;
  }
  ring(crown, gold, 0, 18.5, 0, 3.15); ring(crown, gold, 0, 22, 0, 3.15);
  boxes.push({ min: { x: city.tower.x * S - 2.7, y: 0, z: city.tower.y * S - 2.7 }, max: { x: city.tower.x * S + 2.7, y: 18, z: city.tower.y * S + 2.7 } });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.055, .055, 100, 8), gold); beacon.position.set(0, 72, 0); crown.add(beacon);
  const sky = createNightSky({ THREE, scene, camera, reduced, coarse });

  // One authored avatar across street, Trial, rooftops and the lagoon.
  const hero=createHero({THREE,scene}),avatar=hero.root;avatar.scale.setScalar(.9);
  let previousStep=null;
  const aura = new THREE.Group(); scene.add(aura);
  const auraMat = new THREE.MeshBasicMaterial({ color: '#ff3559', transparent: true, opacity: .6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const auraRings = [ring(aura, auraMat, 0, .07, 0, .8), ring(aura, auraMat, 0, .1, 0, 1.1), ring(aura, auraMat, 0, .5, 0, .7)];
  auraRings[2].rotation.x = .4;
  const motesGeo = new THREE.BufferGeometry(), motePositions = new Float32Array(60 * 3); motesGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const motes = new THREE.Points(motesGeo, new THREE.PointsMaterial({ color: '#ff9a65', size: .055, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); aura.add(motes);
  const shadowMat = new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: .6, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.45, 24), shadowMat); shadow.rotation.x = -Math.PI / 2; scene.add(shadow);
  const carMeshes = new Map();
  const tireGeometry = new THREE.CylinderGeometry(.19, .19, .12, 10);
  const disposeCar = m => { m.traverse(o => { if (o.material?.userData.carOwned) o.material.dispose(); }); scene.remove(m); };
  function carModel(c) {
    const group = new THREE.Group(); scene.add(group); const w = c.wid * S, l = c.len * S;
    const paint = mat(new THREE.Color(c.body || c.color).multiplyScalar(.55), .46); paint.userData.carOwned = true;
    const shapes = surfaces.coachwork(c.type, l, w);
    group.add(new THREE.Mesh(shapes.body, paint), new THREE.Mesh(shapes.cabin, surfaces.glass));
    box(group, metal, 0, .21, 0, l*.88, .12, w*.9);
    box(group, paint, -.06, c.type === 'danfo' ? 1.075 : .8, 0, l*(c.type === 'danfo' ? .64 : .29), .035, w*.81);
    for (const side of [-1,1]) {
      box(group, surfaces.chrome, -.05, .52, side*w*.505, l*.72, .025, .018);
      box(group, metal, l*.05, .66, side*w*.41, .035, .24, .025);
      if (c.type === 'danfo') {
        box(group, metal, 0, .42, side*w*.51, l*.9, .055, .018);
        for (let pillar=-.3;pillar<.3;pillar+=.2) box(group, paint, l*pillar, .8, side*w*.4, .04, .48, .03);
      }
    }
    for (const side of [-1, 1]) {
      box(group, red, -l * .51, .42, side * w * .3, .03, .045, w * .25);
      box(group, white, l * .51, .42, side * w * .3, .03, .045, w * .25);
      for (const ax of [-1, 1]) { const tire = new THREE.Mesh(tireGeometry, sole); tire.rotation.x = Math.PI / 2; tire.position.set(ax * l * .32, .19, side * w * .51); group.add(tire); }
    }
    box(group, metal, l*.48, .29, 0, .04, .07, w*.8);
    return group;
  }
  const bodyGeometry = new THREE.CapsuleGeometry(.19, .4, 2, coarse ? 6 : 8);
  const limbGeometry = new THREE.CapsuleGeometry(.075, .5, 1, coarse ? 4 : 6);
  const walkersBody = new THREE.InstancedMesh(bodyGeometry, mat('#ffffff'), 100), walkersHead = new THREE.InstancedMesh(sphere, skin, 100);
  const walkersLimbs = new THREE.InstancedMesh(limbGeometry, sole, 400);
  scene.add(walkersBody, walkersHead, walkersLimbs);
  const droneMeshes = new Map();
  const markers = [];
  function label(text, color = '#ffb7c2', drawing) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(3,3,10,.85)'; g.fillRect(0, 0, 512, 128); g.strokeStyle = color; g.lineWidth = 2; g.beginPath(); g.moveTo(3, 20); g.lineTo(3, 108); g.lineTo(100, 108); g.stroke();
    g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 32px monospace';
    if (drawing) {
      g.save(); g.translate(64, 64); g.scale(1.5, 1.5); g.lineWidth = 2;
      const svg = new DOMParser().parseFromString(`<svg>${drawing}</svg>`, 'image/svg+xml');
      for (const p of svg.querySelectorAll('path')) g.stroke(new Path2D(p.getAttribute('d')));
      for (const c of svg.querySelectorAll('circle')) { g.beginPath(); g.arc(Number(c.getAttribute('cx')), Number(c.getAttribute('cy')), Number(c.getAttribute('r')), 0, TAU); g.stroke(); }
      g.restore(); g.fillText(text, 310, 64);
    }
    else g.fillText(text, 256, 64);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, toneMapped: false })); sprite.scale.set(3.4, .85, 1); return sprite;
  }
  function marker(p, text, color, type, id) {
    const group = new THREE.Group(); group.position.set(p.x * S, 0, p.y * S); scene.add(group);
    const floor = ring(group, glow(color), 0, .09, 0, .8);
    const glyph = label(text, color, projectSigils[id]?.drawing); glyph.position.y = 2.3; group.add(glyph);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(.23), glow(color)); core.position.y = 1.3; group.add(core);
    markers.push({ group, glyph, core, floor, type, id, p });
  }
  for (const t of city.threads) marker(t, 'THREAD', '#ffc5db', 'thread', t.id);
  for (const t of city.shrines) marker(t, 'STILLPOINT', '#9ef0c4', 'shrine');
  marker(city.dojo, 'DOJO ↑', '#e5a181', 'dojo');
  for (const j of city.jobs) { marker(j.a, 'ASK · JOB', '#f2c46d', 'job', j.id); marker(j.b, 'DELIVER', '#7ef9ff', 'drop', j.id); }
  marker(city.golden, 'NOT TWO', '#f2c46d', 'golden');
  const welcome = label(welcomeText, '#ff4b64'); welcome.position.set(city.spawn.x * S, 4, city.spawn.y * S - 9); welcome.scale.set(4.8, 1.2, 1); scene.add(welcome);
  const waveMeshes = Array.from({ length: 12 }, () => ring(scene, auraMat.clone(), 0, .12, 0, 1));
  const ghostMeshes = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, .9, 3, 6), new THREE.MeshBasicMaterial({ color: '#ff5972', transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m; });

  const projectileMeshes = new Map();
  const artGeometries = { spark: new THREE.ConeGeometry(.2, .8, 6), pulse: new THREE.IcosahedronGeometry(.55, 1), disc: new THREE.TorusGeometry(.75, .06, 6, 24) };
  const artMaterials = { spark: glow('#8cf4ff'), pulse: glow('#ff4668'), disc: glow('#ffd07b') };
  let yaw = -Math.PI / 2, pitch = .16, distance = 6.4, previousTime = null, dragUntil = 0, initialized = false;
  const target = new THREE.Vector3(), desired = new THREE.Vector3();
  // Architecture keeps continuous material shading; the shared hero retains its authored ink.
  const post = createPost({ THREE, renderer, scene, camera, coarse, reduced, preserveBlack: true });
  const lost = e => { e.preventDefault(); onLost(); }; canvas.addEventListener('webglcontextlost', lost);
  return {
    move: (x, y) => relativeMove(x, y, yaw),
    orbit(dx, dy) { yaw -= dx * .006; pitch = clamp(pitch + dy * .004, -.08, .9); dragUntil = performance.now() + 4000; },
    zoom(delta) { distance = clamp(distance + delta * .007, 3.2, 10); },
    recenter(a) { yaw = a; pitch = .16; },
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(); },
    render(state) {
      const { player, cars, walkers, drones, time, ase, flare, dance, threadsHeld, save, job, ghosts, waves, projectiles } = state;
      const here = player.car || player, dt = previousTime === null ? 1 : clamp(time - previousTime, 0, .05); previousTime = time;
      const t = reduced ? 0 : time;
      if (player.car && performance.now() > dragUntil && Math.abs(player.car.v) > 30) yaw += angle(player.car.a - yaw) * Math.min(1, dt * 2);
      target.set(here.x * S, player.car ? 1.3 : 1.25, here.y * S);
      const dist = distance + (player.car ? Math.min(2, Math.abs(player.car.v) / 200) : 0);
      desired.set(target.x - Math.cos(yaw) * dist * Math.cos(pitch), target.y + Math.sin(pitch) * dist + .65, target.z - Math.sin(yaw) * dist * Math.cos(pitch));
      const fraction = cameraFraction(target, desired, boxes);
      desired.lerpVectors(target, desired, fraction);
      // Obstruction is resolved each frame; never smooth the camera through a wall.
      if (!initialized || fraction < 1 || camera.position.distanceTo(desired) > 14) camera.position.copy(desired);
      else camera.position.lerp(desired, dt ? 1 - Math.exp(-dt * 16) : 1);
      initialized = true;
      camera.lookAt(target.x + Math.cos(yaw) * 1.2, target.y + .15, target.z + Math.sin(yaw) * 1.2);
      avatar.position.set(player.x * S, .12, player.y * S); avatar.rotation.y = Math.PI / 2 - player.a; avatar.visible = !player.car;
      const stride=previousStep===null?0:Math.max(0,player.step-previousStep);previousStep=player.step;
      const moving=stride>0&&stride<2;
      hero.update({time,dt:Math.min(dt,.05),speed:moving?stride/Math.max(dt,.001)*.65:0,step:player.step,onGround:true,reduced});
      if(dance>0&&!reduced)avatar.position.y+=Math.abs(Math.sin(time*9))*.15;
      shadow.position.set(player.x * S, .085, player.y * S); shadow.visible = !player.car;
      aura.position.set(here.x * S, .07, here.y * S); const power = ase / 100;
      aura.scale.setScalar(flare > 0 ? 2.3 : .8 + power * .65); auraMat.opacity = .26 + power * .45;
      auraRings[0].rotation.z = t * .7; auraRings[1].rotation.z = -t * .5; auraRings[2].rotation.y = t * .6;
      auraRings[2].visible = ase > 25 || flare > 0;
      for (let i = 0; i < 60; i++) { const a = i * 2.4 + t * .8, rise = (i / 60 + t * .22) % 1; motePositions[i * 3] = Math.cos(a) * (.55 + rise * .35); motePositions[i * 3 + 1] = rise * (1.5 + power * 1.5); motePositions[i * 3 + 2] = Math.sin(a) * (.55 + rise * .35); }
      motesGeo.attributes.position.needsUpdate = true;
      const alive = new Set(cars);
      for (const [c, m] of carMeshes) if (!alive.has(c)) { disposeCar(m); carMeshes.delete(c); }
      for (const c of cars) {
        let m = carMeshes.get(c); if (!m) { m = carModel(c); carMeshes.set(c, m); }
        m.position.set((c.rx ?? c.x) * S, c.type === 'okada' ? .12 + Math.sin(t * 3) * .04 : 0, (c.ry ?? c.y) * S); m.rotation.y = -(c.ra ?? c.a);
        m.visible = Math.hypot(c.x - here.x, c.y - here.y) < 1700;
      }
      walkersBody.count = walkersHead.count = Math.min(100, walkers.length);
      walkersLimbs.count = walkersBody.count * 4;
      walkers.slice(0, 100).forEach((w, i) => {
        const bounce = w.dance > 0 ? Math.abs(Math.sin(t * 8)) * .13 : 0;
        dummy.position.set(w.x * S, 1.02 + bounce, w.y * S); dummy.scale.set(1, 1, .7); dummy.rotation.set(0, -w.a, 0); dummy.updateMatrix(); walkersBody.setMatrixAt(i, dummy.matrix); walkersBody.setColorAt(i, new THREE.Color(w.c).multiplyScalar(.45));
        for (let limb=0;limb<4;limb++) {
          const side=limb%2?1:-1, arm=limb>1, offset=side*(arm ? .255 : .11);
          const stride=reduced?0:Math.sin(t*5+i)*.12*side;
          dummy.position.set(w.x*S+Math.cos(w.a)*offset, (arm ? .95 : .37)+bounce, w.y*S+Math.sin(w.a)*offset);
          dummy.rotation.set(stride, -w.a, arm?side*.12:0);dummy.scale.set(arm ? .8 : 1,1,1);dummy.updateMatrix();walkersLimbs.setMatrixAt(i*4+limb,dummy.matrix);
        }
        dummy.position.set(w.x*S,1.49+bounce,w.y*S); dummy.rotation.set(0,-w.a,0); dummy.scale.set(.17, .2, .17); dummy.updateMatrix(); walkersHead.setMatrixAt(i, dummy.matrix);
      });
      walkersBody.instanceMatrix.needsUpdate = walkersHead.instanceMatrix.needsUpdate = walkersLimbs.instanceMatrix.needsUpdate = true; if (walkersBody.instanceColor) walkersBody.instanceColor.needsUpdate = true;
      walkersBody.computeBoundingSphere(); walkersHead.computeBoundingSphere(); walkersLimbs.computeBoundingSphere();
      for (const [d, m] of droneMeshes) if (!drones.includes(d)) { m.geometry.dispose(); scene.remove(m); droneMeshes.delete(d); }
      for (const d of drones) {
        let m = droneMeshes.get(d); if (!m) { m = new THREE.Mesh(new THREE.OctahedronGeometry(.6), red); scene.add(m); droneMeshes.set(d, m); }
        m.position.set(d.x * S, 1.25 + Math.sin(t * 3) * .08, d.y * S); m.rotation.y = t;
      }
      for (const m of markers) {
        m.group.visible = m.type === 'thread' ? !threadsHeld.has(m.id) : m.type === 'job' ? !job && !save.jobs.includes(m.id) : m.type === 'drop' ? job?.id === m.id : m.type === 'golden' ? save.ending && !save.golden : true;
        m.core.rotation.y = t; m.core.position.y = 1.3 + Math.sin(t * 2 + m.p.x) * .12;
        m.glyph.visible = Math.hypot(m.p.x - here.x, m.p.y - here.y) < 750;
      }
      waveMeshes.forEach((m, i) => { const w = waves[i], age = w ? time - w.t : 1; m.visible = age < .6; if (m.visible) { m.position.set(w.x * S, .12, w.y * S); m.scale.setScalar(w.r * S * age / .6); m.material.opacity = 1 - age / .6; } });
      ghostMeshes.forEach((m, i) => { const gh = ghosts[i], age = gh ? time - gh.t : 1; m.visible = age < .45; if (m.visible) { m.position.set(gh.x * S, .9, gh.y * S); m.material.opacity = (.45 - age) * .7; } });
      for (const [p, m] of projectileMeshes) if (!projectiles.includes(p)) { scene.remove(m); projectileMeshes.delete(p); }
      for (const p of projectiles) {
        let m = projectileMeshes.get(p); if (!m) { m = new THREE.Mesh(artGeometries[p.art.id], artMaterials[p.art.id]); scene.add(m); projectileMeshes.set(p, m); }
        m.position.set(p.x * S, 1.15, p.y * S);
        if (p.art.id === 'spark') { m.rotation.set(0, -p.a, -Math.PI / 2); }
        else if (p.art.id === 'disc') m.rotation.set(Math.PI / 2, 0, t * 8);
        else m.rotation.set(t * 2, t * 3, 0);
      }
      sky.update(time);
      decoration?.render(state.battle);
      post.render();
    },
    inspect: () => ({ hero: hero.inspect(), post: post.enabled, yaw, pitch, distance, camera: camera.position.toArray(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries }),
    dispose() { post.dispose(); surfaces.dispose(); reflection.dispose(); canvas.removeEventListener('webglcontextlost', lost); const gs = new Set(), ms = new Set(), ts = new Set(); scene.traverse(o => { if (o.geometry) gs.add(o.geometry); if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) { ms.add(m); if (m.map) ts.add(m.map); if (m.gradientMap) ts.add(m.gradientMap); } }); Object.values(artGeometries).forEach(g => gs.add(g)); Object.values(artMaterials).forEach(m => ms.add(m)); gs.forEach(g => g.dispose()); ms.forEach(m => m.dispose()); ts.forEach(t => t.dispose()); renderer.dispose(); }
  };
}
