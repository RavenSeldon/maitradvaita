import { CENTRE, RADIUS } from './core.js';
import { N, TILE, T } from '../world.js';
export function arenaCity() {
  const tiles = new Uint8Array(N * N).fill(T.ROAD), buildings = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot((x + .5) * TILE - CENTRE.x, (y + .5) * TILE - CENTRE.y) < RADIUS + 40) tiles[y * N + x] = T.PLAZA;
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, x = CENTRE.x + Math.cos(a) * 490, y = CENTRE.y + Math.sin(a) * 490;
    buildings.push({ x0: x - 26, x1: x + 26, y0: y - 26, y1: y + 26, h: 2 + i % 3, wall: '#170d1a', neon: '#f1b65a', seed: i, roof: 'spire' }); }
  return { tiles, buildings, trees: [], lamps: [], puddles: [], threads: [], jobs: [], shrines: [],
    spawn: { x: CENTRE.x, y: CENTRE.y - 40 }, tower: { x: CENTRE.x, y: CENTRE.y - 600 }, dojo: { x: -20000, y: -20000 }, golden: { x: -20000, y: -20000 } };
}
export function decorateArena({ scene, THREE }) {
  const S = .05, colours = ['#92f7ff', '#ff4564', '#c2a1ff'];
  const material = colour => new THREE.MeshBasicMaterial({ color: colour, toneMapped: false });
  function ring(x, z, r, colour, height = .13) { const m = new THREE.Mesh(new THREE.TorusGeometry(r, .035, 6, 96), material(colour)); m.rotation.x = Math.PI / 2; m.position.set(x * S, height, z * S); scene.add(m); return m; }
  ring(CENTRE.x, CENTRE.y, RADIUS * S, '#ff3c61'); ring(CENTRE.x, CENTRE.y, RADIUS * S + .2, '#57382c');
  ring(CENTRE.x, CENTRE.y, 1.2, '#ffd07a');
  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(.65), material('#ffd07a')); beacon.position.set(CENTRE.x * S, 5, CENTRE.y * S); scene.add(beacon);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, 35, 8), material('#8f6a34')); beam.position.set(CENTRE.x * S, 18, CENTRE.y * S); beam.material.transparent = true; beam.material.opacity = .4; scene.add(beam);
  const pathRing = ring(CENTRE.x, CENTRE.y, 1, '#ffe4a2', .2); pathRing.material.transparent = true;
  const enemies = Array.from({ length: 4 }, () => {
    const group = new THREE.Group(), body = new THREE.Mesh(new THREE.IcosahedronGeometry(.85), material('#ff4564'));
    group.add(body); const halo = new THREE.Mesh(new THREE.TorusGeometry(1.1, .04, 6, 32), material('#ff4564')); group.add(halo); scene.add(group);
    const health = Array.from({ length: 4 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.26, .1, .08), material('#fff3dc')); m.position.set((i - 1.5) * .33, 1.5, 0); group.add(m); return m; });
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#ff657b', transparent: true, opacity: .65 })); scene.add(line);
    return { group, body, halo, health, line };
  });
  const shots = Array.from({ length: 40 }, () => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(1), material('#ff4564')); scene.add(m); return m; });
  const guard = ring(CENTRE.x, CENTRE.y, 1.65, '#a9f6ff', 1.1); guard.rotation.x = .1;
  const lock = ring(CENTRE.x, CENTRE.y, 1.4, '#fff4d8');
  return { render(s) {
    if (!s) return; const time = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : s.time;
    beacon.rotation.y = time * .5; beacon.material.color.set(s.beacon <= 2 ? '#ff4564' : '#ffd07a');
    beam.material.color.set(s.ultimate > 0 ? '#fff4ba' : '#8f6a34');
    pathRing.visible = s.ultimate > 0; pathRing.scale.setScalar(1 + (1.1 - s.ultimate) / 1.1 * RADIUS * S); pathRing.material.opacity = s.ultimate / 1.1;
    enemies.forEach((v, i) => {
      const e = s.enemies[i]; v.group.visible = !!e?.hp; v.line.visible = !!(e?.hp && e.aim);
      if (!e) return;
      v.group.position.set(e.x * S, 1.15, e.y * S); v.body.rotation.set(time * .3, time * .6, 0); v.halo.rotation.set(time * .4, .5, time * .2);
      v.body.material.color.set(e.hit > 0 ? '#ffffff' : colours[e.type]); v.halo.material.color.set(colours[e.type]);
      v.health.forEach((m, j) => { m.visible = j < e.hp; });
      if (e.aim) { const a = v.line.geometry.attributes.position; a.setXYZ(0, e.x * S, .2, e.y * S); a.setXYZ(1, e.aim.x * S, .2, e.aim.y * S); a.needsUpdate = true; v.line.geometry.computeBoundingSphere(); }
    });
    shots.forEach((m, i) => { const p = s.shots[i]; m.visible = !!p; if (p) { m.position.set(p.x * S, 1.15, p.y * S); m.scale.setScalar(p.radius * S); m.rotation.y = time * 2; m.material.color.set(colours[p.type]); } });
    guard.visible = s.guard > 0; guard.position.set(s.player.x * S, 1.1, s.player.y * S); guard.rotation.y = Math.PI / 2 - s.player.a;
    const alive = s.enemies.filter(e => e.hp > 0), target = alive[s.target % Math.max(1, alive.length)]; lock.visible = !!target;
    if (target) lock.position.set(target.x * S, .14, target.y * S);
  } };
}
export function drawOverhead(canvas, s) {
  const dpr = Math.min(2, devicePixelRatio || 1), w = innerWidth, h = innerHeight;
  if (canvas.width !== w * dpr || canvas.height !== h * dpr) { canvas.width = w * dpr; canvas.height = h * dpr; }
  const g = canvas.getContext('2d'), z = Math.min(w, h) / (RADIUS * 2 + 120);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#010103'; g.fillRect(0, 0, w, h);
  const skyTime = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : s.time; g.fillStyle = '#b5b1d3';
  for (let i = 0; i < 100; i++) g.fillRect((i * 137.3 + skyTime * .8) % w, (i * 89.7 + skyTime * .25) % h, i % 4 ? 1 : 1.5, 1);
  g.setTransform(dpr * z, 0, 0, dpr * z, dpr * (w / 2 - CENTRE.x * z), dpr * (h / 2 - CENTRE.y * z));
  const circle = (p, r, colour) => { g.fillStyle = colour; g.beginPath(); g.arc(p.x, p.y, r, 0, Math.PI * 2); g.fill(); };
  g.strokeStyle = '#b72f4b'; g.lineWidth = 3; g.beginPath(); g.arc(CENTRE.x, CENTRE.y, RADIUS, 0, Math.PI * 2); g.stroke();
  circle(CENTRE, 16, '#ffd07a');
  for (const e of s.enemies) if (e.hp) {
    if (e.aim) { g.strokeStyle = '#ff456499'; g.beginPath(); g.moveTo(e.x, e.y); g.lineTo(e.aim.x, e.aim.y); g.stroke(); }
    circle(e, 18, ['#92f7ff', '#ff4564', '#c2a1ff'][e.type]); g.fillStyle = '#ffffff'; g.font = '18px monospace'; g.textAlign = 'center'; g.fillText(String(e.hp), e.x, e.y - 26);
  }
  for (const p of s.shots) circle(p, p.radius, '#ff4564');
  for (const p of s.projectiles) circle(p, p.art.radius, p.art.color);
  circle(s.player, s.guard > 0 ? 34 : 9, s.guard > 0 ? '#92f7ff' : '#fff3da');
}
