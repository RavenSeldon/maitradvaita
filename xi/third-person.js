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
  renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene(); scene.background = new THREE.Color('#010103');
  scene.fog = new THREE.FogExp2('#070409', .008);
  const decoration = decorate?.({ scene, THREE });
  const camera = new THREE.PerspectiveCamera(coarse ? 67 : 61, 1, .08, 360);
  scene.add(new THREE.HemisphereLight('#b7c9f2', '#26121a', 1.7));
  const moonlight = new THREE.DirectionalLight('#d4d8ff', 2.5); moonlight.position.set(-25, 55, -30); scene.add(moonlight);
  const rim = new THREE.DirectionalLight('#ff244e', 1.0); rim.position.set(20, 12, 20); scene.add(rim);
  const mat = (color, metalness = .25) => new THREE.MeshStandardMaterial({ color, roughness: .58, metalness, flatShading: true });
  const glow = color => new THREE.MeshBasicMaterial({ color, toneMapped: false });
  const cube = new THREE.BoxGeometry(1, 1, 1), sphere = new THREE.SphereGeometry(1, 10, 8);
  const metal = mat('#18202e', .7), red = glow('#ff2348'), gold = glow('#ffcb77'), white = glow('#c9f9ff');
  const black = mat('#080a12'), skin = mat('#713d28', .05), sole = mat('#03040a');
  const boxes = [], buildings = [], windows = [], trims = [], paving = [], poles = [];
  const dummy = new THREE.Object3D();
  function batch(items, material, parent = scene) {
    const mesh = new THREE.InstancedMesh(cube, material, Math.max(1, items.length)); mesh.count = items.length;
    items.forEach((p, i) => {
      dummy.position.set(p.x, p.y, p.z); dummy.scale.set(p.w, p.h, p.d); dummy.rotation.set(0, p.a || 0, 0); dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix); if (p.c) mesh.setColorAt(i, new THREE.Color(p.c));
    });
    parent.add(mesh); return mesh;
  }
  function box(parent, material, x, y, z, w, h, d) {
    const mesh = new THREE.Mesh(cube, material); mesh.position.set(x, y, z); mesh.scale.set(w, h, d); parent.add(mesh); return mesh;
  }
  const ground = box(scene, mat('#090c17', .05), N * TILE * S / 2, -.12, N * TILE * S / 2, 220, .2, 220);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const tile = city.tiles[y * N + x];
    if (tile === T.ROAD || tile === T.BUILD) continue;
    paving.push({ x: (x + .5) * TILE * S, y: tile === T.WATER ? -.09 : .025, z: (y + .5) * TILE * S, w: TILE * S - .015, h: .08, d: TILE * S - .015,
      c: tile === T.WATER ? '#061b25' : tile === T.PARK ? '#16251f' : tile === T.PLAZA ? '#29202c' : '#242637' });
  }
  batch(paving, mat('#ffffff', .3));
  for (const b of city.buildings) {
    const x = (b.x0 + b.x1) * S / 2, z = (b.y0 + b.y1) * S / 2;
    const w = (b.x1 - b.x0) * S, d = (b.y1 - b.y0) * S, h = 2.2 + b.h * 3.4;
    buildings.push({ x, y: h / 2, z, w, h, d, c: b.wall });
    buildings.push({ x, y: h + .12, z, w: w + .13, h: .24, d: d + .13, c: '#26303d' });
    boxes.push({ min: { x: x - w / 2, y: 0, z: z - d / 2 }, max: { x: x + w / 2, y: h + .3, z: z + d / 2 } });
    const c = b.roof === 'dojo' ? '#e5a181' : b.seed % 3 ? '#e7284c' : b.neon;
    for (const side of [-1, 1]) {
      trims.push({ x: x + side * w / 2, y: h / 2, z: z - d / 2 - .02, w: .045, h, d: .04, c });
      trims.push({ x, y: h - .16, z: z + side * (d / 2 + .02), w, h: .055, d: .04, c });
      trims.push({ x: x + side * (w / 2 + .02), y: h - .16, z, w: .04, h: .055, d, c });
      for (let level = 1.4; level < h - .8; level += 1.7) {
        for (let wx = -.5 * w + .6; wx < w / 2 - .3; wx += 1.0) {
          if (Math.sin(wx * 81 + level * 27 + b.seed) > .15) windows.push({ x: x + wx, y: level, z: z + side * (d / 2 + .025), w: .35, h: .65, d: .035, c: Math.sin(wx + level) > 0 ? '#c59560' : '#385b70' });
        }
        for (let wz = -.5 * d + .6; wz < d / 2 - .3; wz += 1.2) {
          if (Math.sin(wz * 63 + level * 18 + b.seed) > .2) windows.push({ x: x + side * (w / 2 + .025), y: level, z: z + wz, w: .035, h: .65, d: .35, c: '#645164' });
        }
      }
    }
  }
  batch(buildings, mat('#ffffff', .55)); batch(windows, glow('#ffffff')); batch(trims, glow('#ffffff'));
  for (const l of city.lamps) {
    poles.push({ x: l.x * S, y: 1.55, z: l.y * S, w: .07, h: 3.1, d: .07 });
  }
  batch(poles, metal);
  batch(city.lamps.map(l => ({ x: l.x * S, y: 3.15, z: l.y * S, w: .22, h: .12, d: .22, c: '#ff3359' })), glow('#ffffff'));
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
  const poolMat = new THREE.MeshBasicMaterial({ map: lightTexture, color: '#ffffff', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .45, toneMapped: false });
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), poolMat, city.lamps.length + city.puddles.length);
  [...city.lamps.map(l => ({ x: l.x, y: l.y, w: 4, d: 4, c: '#f12544' })), ...city.puddles.map(p => ({ ...p, w: p.rx * S * 1.7, d: p.ry * S * .4 }))].forEach((p, i) => {
    dummy.position.set(p.x * S, .085, p.y * S); dummy.rotation.set(-Math.PI / 2, 0, 0); dummy.scale.set(p.w, p.d, 1); dummy.updateMatrix(); pools.setMatrixAt(i, dummy.matrix); pools.setColorAt(i, new THREE.Color(p.c));
  }); scene.add(pools);
  // Dark sculptural trees and their red lanterns.
  const trunks = [], crowns = [];
  for (const t of city.trees) {
    trunks.push({ x: t.x * S, y: .7, z: t.y * S, w: .13, h: 1.4, d: .13 });
    crowns.push({ x: t.x * S, y: 1.8, z: t.y * S, w: t.r * S * 1.5, h: 1.4, d: t.r * S * 1.5, a: Math.PI / 4, c: '#15342e' });
  }
  batch(trunks, metal); batch(crowns, mat('#ffffff'));
  // Crown architecture: an open golden diadem, not a flat sprite.
  const crown = new THREE.Group(); crown.position.set(city.tower.x * S, 0, city.tower.y * S); scene.add(crown);
  box(crown, metal, 0, 9, 0, 5.2, 18, 5.2);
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
  // Stars remain on a black sky. No screen-filling light flash.
  let seed = 7391; const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const starsArray = [];
  for (let i = 0; i < 1700; i++) { const a = random() * TAU, y = .08 + random() * .92, r = Math.sqrt(1 - y * y) * 240; starsArray.push(Math.cos(a) * r, y * 240, Math.sin(a) * r); }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starsArray, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: '#d7d9ff', size: .28, sizeAttenuation: true, fog: false, toneMapped: false })); scene.add(stars);
  const moon = new THREE.Mesh(sphere, glow('#bd263c')); moon.scale.setScalar(5.5); scene.add(moon);

  // A Black original protagonist: cropped jacket, gold seams, locs, scarlet split coat.
  const avatar = new THREE.Group(); scene.add(avatar);
  const body = new THREE.Group(); avatar.add(body);
  box(body, black, 0, 1.03, 0, .49, .62, .29);
  box(body, gold, 0, 1.17, .151, .025, .35, .012);
  const head = new THREE.Mesh(sphere, skin); head.position.set(0, 1.58, 0); head.scale.set(.19, .235, .18); body.add(head);
  const hair = new THREE.Mesh(sphere, black); hair.position.set(0, 1.74, -.025); hair.scale.set(.21, .12, .2); body.add(hair);
  for (let i = 0; i < 7; i++) box(body, black, (i - 3) * .055, 1.55 - (i % 2) * .08, -.155, .045, .38, .055);
  box(body, gold, -.19, 1.54, .01, .035, .11, .035); box(body, gold, .19, 1.54, .01, .035, .11, .035);
  const limbs = [];
  for (const side of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(side * .135, .79, 0); body.add(leg);
    box(leg, black, 0, -.32, 0, .19, .62, .2); box(leg, sole, 0, -.7, .065, .2, .16, .35); box(leg, red, 0, -.74, .07, .21, .025, .35);
    const arm = new THREE.Group(); arm.position.set(side * .31, 1.24, 0); body.add(arm);
    box(arm, black, 0, -.22, 0, .17, .44, .19); box(arm, skin, 0, -.48, .025, .13, .16, .13); box(arm, gold, 0, -.38, 0, .18, .05, .2);
    limbs.push({ leg, arm, side });
  }
  const coat = new THREE.Group(); coat.position.set(0, 1.1, -.16); body.add(coat);
  for (const side of [-1, 1]) { const flap = box(coat, mat('#77152e'), side * .15, -.37, -.08, .28, .8, .055); flap.rotation.z = side * .12; }
  box(body, mat('#ac1b3a'), 0, 1.34, 0, .51, .12, .36);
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
    const paint = mat(c.body || c.color, .5); paint.userData.carOwned = true;
    box(group, paint, 0, .36, 0, l, .38, w);
    box(group, metal, -.1, .68, 0, l * .5, c.type === 'danfo' ? .6 : .32, w * .88);
    for (const side of [-1, 1]) {
      box(group, red, -l * .51, .42, side * w * .3, .03, .1, w * .25);
      box(group, white, l * .51, .42, side * w * .3, .03, .1, w * .25);
      for (const ax of [-1, 1]) { const tire = new THREE.Mesh(tireGeometry, sole); tire.rotation.x = Math.PI / 2; tire.position.set(ax * l * .32, .19, side * w * .51); group.add(tire); }
    }
    box(group, red, 0, .13, 0, l * .92, .035, w * 1.05);
    return group;
  }
  const walkersBody = new THREE.InstancedMesh(cube, mat('#ffffff'), 100), walkersHead = new THREE.InstancedMesh(sphere, skin, 100); scene.add(walkersBody, walkersHead);
  const droneMeshes = new Map();
  const markers = [];
  function label(text, color = '#ffb7c2', drawing) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(3,3,10,.85)'; g.fillRect(0, 0, 512, 128); g.strokeStyle = color; g.lineWidth = 3; g.strokeRect(3, 3, 506, 122);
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
  const welcome = label(welcomeText, '#ff4b64'); welcome.position.set(city.spawn.x * S, 4, city.spawn.y * S - 9); welcome.scale.set(6, 1.5, 1); scene.add(welcome);
  const waveMeshes = Array.from({ length: 12 }, () => ring(scene, auraMat.clone(), 0, .12, 0, 1));
  const ghostMeshes = Array.from({ length: 24 }, () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, .9, 3, 6), new THREE.MeshBasicMaterial({ color: '#ff5972', transparent: true, opacity: .3, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); return m; });

  const projectileMeshes = new Map();
  const artGeometries = { spark: new THREE.ConeGeometry(.2, .8, 6), pulse: new THREE.IcosahedronGeometry(.55, 1), disc: new THREE.TorusGeometry(.75, .06, 6, 24) };
  const artMaterials = { spark: glow('#8cf4ff'), pulse: glow('#ff4668'), disc: glow('#ffd07b') };
  let yaw = -Math.PI / 2, pitch = .16, distance = 6.4, previousTime = null, dragUntil = 0, initialized = false;
  const target = new THREE.Vector3(), desired = new THREE.Vector3();
  const lost = e => { e.preventDefault(); onLost(); }; canvas.addEventListener('webglcontextlost', lost);
  return {
    move: (x, y) => relativeMove(x, y, yaw),
    orbit(dx, dy) { yaw -= dx * .006; pitch = clamp(pitch + dy * .004, -.08, .9); dragUntil = performance.now() + 4000; },
    zoom(delta) { distance = clamp(distance + delta * .007, 3.2, 10); },
    recenter(a) { yaw = a; pitch = .16; },
    resize(w, h) { renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); },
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
      const gait = reduced ? 0 : Math.sin(player.step) * .62;
      for (const l of limbs) { l.leg.rotation.x = gait * l.side; l.arm.rotation.x = -gait * l.side; }
      body.position.y = dance > 0 && !reduced ? Math.abs(Math.sin(time * 9)) * .15 : 0;
      coat.rotation.x = !reduced ? -.12 - Math.sin(time * 5) * .07 : -.12;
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
      walkers.slice(0, 100).forEach((w, i) => {
        const bounce = w.dance > 0 ? Math.abs(Math.sin(t * 8)) * .13 : 0;
        dummy.position.set(w.x * S, .76 + bounce, w.y * S); dummy.scale.set(.34, 1.15, .27); dummy.rotation.set(0, -w.a, 0); dummy.updateMatrix(); walkersBody.setMatrixAt(i, dummy.matrix); walkersBody.setColorAt(i, new THREE.Color(w.c));
        dummy.position.y = 1.49 + bounce; dummy.scale.set(.17, .2, .17); dummy.updateMatrix(); walkersHead.setMatrixAt(i, dummy.matrix);
      });
      walkersBody.instanceMatrix.needsUpdate = walkersHead.instanceMatrix.needsUpdate = true; if (walkersBody.instanceColor) walkersBody.instanceColor.needsUpdate = true;
      walkersBody.computeBoundingSphere(); walkersHead.computeBoundingSphere();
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
      stars.position.set(target.x, 0, target.z); stars.rotation.y = t * .001;
      moon.position.set(target.x - 65, 60, target.z - 150);
      decoration?.render(state.battle);
      renderer.render(scene, camera);
    },
    inspect: () => ({ yaw, pitch, distance, camera: camera.position.toArray(), calls: renderer.info.render.calls, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries }),
    dispose() { canvas.removeEventListener('webglcontextlost', lost); const gs = new Set(), ms = new Set(), ts = new Set(); scene.traverse(o => { if (o.geometry) gs.add(o.geometry); if (o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) { ms.add(m); if (m.map) ts.add(m.map); } }); Object.values(artGeometries).forEach(g => gs.add(g)); Object.values(artMaterials).forEach(m => ms.add(m)); gs.forEach(g => g.dispose()); ms.forEach(m => m.dispose()); ts.forEach(t => t.dispose()); renderer.dispose(); }
  };
}
