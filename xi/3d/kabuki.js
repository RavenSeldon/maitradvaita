// The Aka Lantern Row (Baracus, 2026-12-12 †). Ben: "a little bit of #CYBERKABUKI redlight district flare".
// Read as the Red Light (赤光 · aka) of this city, not as anything for adults: a theatre-quarter street of red
// paper lanterns, kabuki-style stage masks painted fresh (no real troupe, crest or film is copied) with an adire
// band for the city they live in, and tall neon banners. The row runs from where you start, up the Long Street,
// to the place where Baal waits, so the lanterns are also the way there. Static: built once, no loop, one texture.

const MASKS = { aka: ['#ff2a3d', '#f2c46d'], kin: ['#f2c46d', '#ff2a3d'], kage: ['#9b6bff', '#ff2a3d'] };
const BANNERS = ['赤光', '不二', '道', '愛'];

// Pure plan (tested): where the strings, banners and masks go. tiles/heightAt are the city's own grids.
export function planLanternRow({ tiles, heightAt, N, BUILD, U, spawnTile, endTz, every = 3, reach = 6 }) {
  const [sx, sz] = spawnTile, isB = (x, z) => x >= 0 && z >= 0 && x < N && z < N && tiles[z * N + x] === BUILD;
  const strings = [], banners = []; let k = 0, last = Infinity, run = 0;
  for (let tz = sz - 2; tz >= endTz; tz--) {
    let w = -1, e = -1;
    for (let d = 1; d <= reach && w < 0; d++) if (isB(sx - d, tz)) w = sx - d;
    for (let d = 1; d <= reach && e < 0; d++) if (isB(sx + d, tz)) e = sx + d;
    if (w < 0 || e < 0) { run = 0; continue; }
    run++;
    const hw = heightAt[tz * N + w], he = heightAt[tz * N + e], z = (tz + .5) * U;
    if (last - tz >= every) last = tz, strings.push({ x0: (w + 1) * U, x1: e * U, z, y: Math.max(5, Math.min(8, Math.min(hw, he) - 1.5)) });
    if (run === 3) { const west = (k++ % 2) === 0; banners.push({ x: west ? (w + 1) * U + .35 : e * U - .35, z, face: west ? 1 : -1, y: Math.min(west ? hw : he, 14) * .55 + 2, glyph: BANNERS[k % BANNERS.length] }); }
  }
  return { strings, banners };
}

function paintAtlas(document) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#07060b'; g.fillRect(0, 0, 1024, 512);
  // Three masks, 256×320 cells on the top row.
  Object.entries(MASKS).forEach(([, [stroke, eye]], i) => {
    const ox = i * 256 + 128, oy = 170;
    g.save(); g.translate(ox, oy);
    g.shadowColor = stroke; g.shadowBlur = 22; g.strokeStyle = stroke; g.lineWidth = 6;
    g.beginPath(); g.ellipse(0, 0, 92, 124, 0, 0, Math.PI * 2); g.fillStyle = '#f4efe6'; g.fill(); g.stroke(); g.shadowBlur = 0;
    // adire crown band: indigo with resist circles
    g.save(); g.beginPath(); g.ellipse(0, 0, 92, 124, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = '#1c2a6b'; g.fillRect(-100, -130, 200, 46);
    g.fillStyle = '#c9d4ff'; for (let j = -4; j <= 4; j++) { g.beginPath(); g.arc(j * 22, -106, 6, 0, Math.PI * 2); g.fill(); }
    // sweeping stage strokes from the eyes up and out, and under the cheekbones
    g.strokeStyle = stroke; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      g.lineWidth = 11; g.beginPath(); g.moveTo(s * 18, -18); g.quadraticCurveTo(s * 58, -40, s * 84, -78); g.stroke();
      g.lineWidth = 7; g.beginPath(); g.moveTo(s * 26, 12); g.quadraticCurveTo(s * 62, 20, s * 80, -6); g.stroke();
      g.lineWidth = 6; g.beginPath(); g.moveTo(s * 12, -46); g.quadraticCurveTo(s * 40, -62, s * 66, -56); g.stroke();
    }
    g.restore();
    for (const s of [-1, 1]) { g.fillStyle = '#0a0a0f'; g.beginPath(); g.ellipse(s * 34, -14, 20, 9, s * .25, 0, Math.PI * 2); g.fill(); g.fillStyle = eye; g.shadowColor = eye; g.shadowBlur = 14; g.beginPath(); g.arc(s * 34, -14, 4.5, 0, Math.PI * 2); g.fill(); g.shadowBlur = 0; }
    g.fillStyle = stroke; g.beginPath(); g.ellipse(0, 58, 18, 7, 0, 0, Math.PI * 2); g.fill();
    g.restore();
  });
  // Gate plate (768..1024, 0..320): 赤光 · AKA
  g.fillStyle = '#12060a'; g.fillRect(776, 60, 240, 200); g.strokeStyle = '#f2c46d'; g.lineWidth = 4; g.strokeRect(786, 70, 220, 180);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff2a3d'; g.shadowColor = '#ff2a3d'; g.shadowBlur = 18;
  g.font = 'bold 88px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif'; g.fillText('赤光', 896, 140);
  g.font = 'bold 34px "Space Mono", monospace'; g.fillStyle = '#f2c46d'; g.shadowColor = '#f2c46d'; g.fillText('A K A', 896, 216); g.shadowBlur = 0;
  // Four vertical banners, 128×192 cells on the bottom row.
  BANNERS.forEach((t, i) => {
    const x = i * 128, y = 320; g.fillStyle = '#0d0507'; g.fillRect(x + 8, y + 4, 112, 184);
    g.strokeStyle = '#f2c46d'; g.lineWidth = 3; g.strokeRect(x + 14, y + 10, 100, 172);
    g.fillStyle = '#ff2a3d'; g.shadowColor = '#ff2a3d'; g.shadowBlur = 16; g.font = 'bold 64px "Hiragino Mincho ProN", "Noto Serif CJK JP", serif';
    [...t].forEach((ch, j, a) => g.fillText(ch, x + 64, y + 96 + (j - (a.length - 1) / 2) * 70)); g.shadowBlur = 0;
  });
  return c;
}

export function createLanternRow({ THREE, scene, city, heightAt, N, T, U, TILE, baalSpot, coarse = false, document = globalThis.document }) {
  const spawnTile = [Math.floor(city.spawn.x / TILE), Math.floor(city.spawn.y / TILE)];
  const endTz = Math.floor(baalSpot.z / U) - 3;
  const plan = planLanternRow({ tiles: city.tiles, heightAt, N, BUILD: T.BUILD, U, spawnTile, endTz, every: coarse ? 4 : 3 });
  const group = new THREE.Group(); group.name = 'AkaLanternRow'; scene.add(group);

  // Lanterns: one instanced body, one instanced pair of black caps, one line set for the wires.
  const per = coarse ? 5 : 7, count = plan.strings.length * per;
  const body = new THREE.InstancedMesh(new THREE.SphereGeometry(.32, 10, 8).scale(1, 1.35, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), count);
  const caps = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .2, .7, 8, 1, true), new THREE.MeshBasicMaterial({ color: '#0b0709' }), count);
  const wire = [], m = new THREE.Matrix4(), col = new THREE.Color(); let i = 0;
  for (const s of plan.strings) {
    const sag = 1.1, pt = t => [s.x0 + (s.x1 - s.x0) * t, s.y - sag * 4 * t * (1 - t), s.z];
    for (let j = 0; j < 12; j++) wire.push(...pt(j / 12), ...pt((j + 1) / 12));
    for (let j = 0; j < per; j++) {
      const [x, y, z] = pt((j + 1) / (per + 1));
      m.makeTranslation(x, y - .55, z); body.setMatrixAt(i, m); caps.setMatrixAt(i, m);
      body.setColorAt(i, col.set((i % 4 === 3) ? '#ffb347' : '#ff2f2a').multiplyScalar((i % 4 === 3) ? 1.05 : 1.35)); i++;
    }
  }
  body.count = caps.count = i; group.add(body, caps);
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  group.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#1a1014' })));

  // Signs: every plane in one geometry, one atlas texture, one draw call.
  const tex = new THREE.CanvasTexture(paintAtlas(document)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const pos = [], uv = [], idx = [];
  const quad = (cx, cy, cz, w, h, face, u0, v0, u1, v1, along = 'x') => {
    const b = pos.length / 3, hw = w / 2, hh = h / 2;
    const c = along === 'x' ? [[cx - hw * face, cy - hh, cz], [cx + hw * face, cy - hh, cz], [cx + hw * face, cy + hh, cz], [cx - hw * face, cy + hh, cz]]
      : [[cx, cy - hh, cz + hw * face], [cx, cy - hh, cz - hw * face], [cx, cy + hh, cz - hw * face], [cx, cy + hh, cz + hw * face]];
    c.forEach(p => pos.push(...p)); uv.push(u0, v0, u1, v0, u1, v1, u0, v1); idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  };
  const cell = (px, py, pw, ph) => [px / 1024, 1 - (py + ph) / 512, (px + pw) / 1024, 1 - py / 512];
  for (const bn of plan.banners) { const k = BANNERS.indexOf(bn.glyph); quad(bn.x, bn.y, bn.z, 1.6, 2.4, bn.face, ...cell(k * 128, 320, 128, 192), 'z'); }
  // The gate over the road, about 20 m ahead of where you start, so it frames the row whole; mask above the plate, facing you.
  const first = plan.strings[1] || plan.strings[0], gz = first ? first.z + 2 : city.spawn.y / TILE * U - 12, gx0 = first ? first.x0 : 140, gx1 = first ? first.x1 : 156, gy = 7.4, mid = (gx0 + gx1) / 2;
  quad(mid, gy, gz + .3, 4.2, 3.5, 1, ...cell(776, 60, 240, 200));
  quad(mid, gy + 3.4, gz + .3, 2.6, 3.25, 1, ...cell(0, 0, 256, 320));
  // Baal's house: a tall shadow mask on the face of its building that looks onto the row.
  const bx = Math.floor(baalSpot.x / U); let face = bx; while (face < N - 1 && heightAt[Math.floor(baalSpot.z / U) * N + face + 1] === heightAt[Math.floor(baalSpot.z / U) * N + bx]) face++;
  const fx = (face + 1) * U + .3, mh = Math.max(6, baalSpot.h * .42);
  quad(fx, mh, baalSpot.z, 5, 6.25, 1, ...cell(512, 0, 256, 320), 'z');
  quad(fx, mh - 6.4, baalSpot.z - 3.8, 1.6, 2.4, 1, ...cell(0, 320, 128, 192), 'z');
  quad(fx, mh - 6.4, baalSpot.z + 3.8, 1.6, 2.4, 1, ...cell(0, 320, 128, 192), 'z');
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.setIndex(idx);
  group.add(new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, toneMapped: false })));

  // Gate posts: two vermilion pillars and a beam, merged into one box mesh each.
  const red = new THREE.MeshStandardMaterial({ color: '#c8231c', emissive: '#5a0806', roughness: .45, metalness: .2 });
  for (const x of [gx0 + .35, gx1 - .35]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.5, gy + 1.8, .5), red); p.position.set(x, (gy + 1.8) / 2, gz); group.add(p); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(gx1 - gx0 + 1.2, .45, .6), red); beam.position.set(mid, gy + 1.9, gz); group.add(beam);
  return { group, plan, lanterns: i };
}
