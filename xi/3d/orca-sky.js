// The Galactic Orca over ÌLÚ (Baracus, Dec 13). Ben's Nigerian Galactic Orca, the constellation Astra (Codex)
// drew for the palace home page, hung in the 3D city's sky so you can look up from the Long Street and see it
// swim: the same star thread, a green-white-green band across its body, and a faint wake.
// Look (Ben, Dec 13: "in line with the artistic direction of benamuwo.com, benamuwo.me, schrodingers_civ"):
// a precise diagram, not a neon sign. Hairline lavender links, small white nodes with cyan halos, the key
// stars drawn as ringed nodes, three atom-orbit ellipses in violet around the body with a node riding each,
// and the eye as an eight-node ring sigil in gold. Original symbolic star art, not an astronomical claim.
// Two Points clouds and one line set, no fog; slow drift only (none under reduced motion).

// Star thread in the home-page artwork's 780×360 frame (closed: the last point repeats the first).
export const ORCA_STARS = [[115,184],[146,141],[229,111],[300,106],[349,26],[373,115],[464,135],[547,169],[609,149],[657,106],[650,170],[691,204],[627,205],[575,216],[488,230],[417,243],[365,297],[330,252],[235,253],[164,230],[115,184]];
const BAND_X = [443, 462, 481]; // green, white, green, tilted like the artwork
const BAND_COL = ['#2fbf7f', '#eef0f7', '#2fbf7f'];
export const ORCA_LOOK = Object.freeze({ link: '#c4b5e2', node: '#f4f1fb', halo: '#7ef9ff', orbit: '#69539a', sigil: '#e1be83', wake: '#51dbea', glow: '#f3f99d' });

// Map an artwork point onto the sky: x across, y up (the SVG's y points down). Pure, tested.
export function skyPoint([x, y], { width = 560, cx = 390, cy = 180 } = {}) {
  const k = width / 780;
  return { x: (x - cx) * k, y: (cy - y) * k };
}

export function createOrcaSky({ THREE, scene, camera, reduced = false, distance = 400, height = 260, bearing = Math.PI }) {
  const L = ORCA_LOOK, c = new THREE.Color();
  const group = new THREE.Group(); group.name = 'GalacticOrcaSky'; scene.add(group);
  const sky = new THREE.Group(); group.add(sky);
  // Place it ahead of where you start (you face -z) and well above the roofs, facing back at the street.
  sky.position.set(Math.sin(bearing) * distance, height, Math.cos(bearing) * distance); sky.lookAt(0, height * .55, 0);
  // One soft round dot texture for every node (no square points).
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; const dg = dc.getContext('2d'), gr = dg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.85)'); gr.addColorStop(.5, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); dg.fillStyle = gr; dg.fillRect(0, 0, 64, 64);
  const dot = new THREE.CanvasTexture(dc);
  const pointsMat = (size, opacity) => new THREE.PointsMaterial({ size, map: dot, sizeAttenuation: true, vertexColors: true, transparent: true, opacity, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const cloud = (list, size, opacity) => { const pos = [], col = []; for (const [p, hex, k = 1] of list) { pos.push(p.x, p.y, p.z || 0); c.set(hex).multiplyScalar(k); col.push(c.r, c.g, c.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const m = new THREE.Points(g, pointsMat(size, opacity)); sky.add(m); return m; };
  const line = [], lineCol = [], seg = (a, b, hex, k = 1) => { line.push(a.x, a.y, 0, b.x, b.y, 0); c.set(hex).multiplyScalar(k); lineCol.push(c.r, c.g, c.b, c.r, c.g, c.b); };
  const ring = (cx, cy, rx, ry, rot, hex, k, n = 64) => { const at = t => { const x = Math.cos(t) * rx, y = Math.sin(t) * ry; return { x: cx + x * Math.cos(rot) - y * Math.sin(rot), y: cy + x * Math.sin(rot) + y * Math.cos(rot) }; };
    for (let i = 0; i < n; i++) seg(at(i / n * Math.PI * 2), at((i + 1) / n * Math.PI * 2), hex, k); return at; };

  const pts = ORCA_STARS.map(p => skyPoint(p)), nodes = pts.slice(0, -1);
  // Hairline links between stars, lavender, quiet.
  for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1], L.link, .3);
  // Key stars (every third) are ringed nodes, like the sigils on schrodingers_civ.
  nodes.forEach((p, i) => { if (i % 3 === 0) ring(p.x, p.y, 3.4, 3.4, 0, L.link, .6, 20); });
  // Nigerian band: three thin parallel lines of light, tilted like Astra's artwork.
  const tilt = -12 * Math.PI / 180, rot = (x, y, ox, oy) => [ox + (x - ox) * Math.cos(tilt) - (y - oy) * Math.sin(tilt), oy + (x - ox) * Math.sin(tilt) + (y - oy) * Math.cos(tilt)];
  BAND_X.forEach((bx, i) => seg(skyPoint(rot(bx, 128, 480, 170)), skyPoint(rot(bx, 222, 480, 170)), BAND_COL[i], .8));
  // Atom orbits (benamuwo.com): three fine ellipses around the body's centre, crossing.
  const body = skyPoint([405, 190]), orbits = [[230, 70, -.2], [210, 82, .55], [190, 60, -.85]].map(([rx, ry, r]) => ring(body.x, body.y, rx, ry, r, L.orbit, .35, 96));
  // The eye: an eight-node ring sigil in gold (schrodingers_civ), with a cross of hairlines.
  const eye = skyPoint([163, 166]), eyeR = 9;
  ring(eye.x, eye.y, eyeR, eyeR, 0, L.sigil, .9, 40); ring(eye.x, eye.y, eyeR * .45, eyeR * .45, 0, L.sigil, .7, 24);
  seg({ x: eye.x - eyeR * 1.5, y: eye.y }, { x: eye.x + eyeR * 1.5, y: eye.y }, L.sigil, .45); seg({ x: eye.x, y: eye.y - eyeR * 1.5 }, { x: eye.x, y: eye.y + eyeR * 1.5 }, L.sigil, .45);
  // Wake: one cyan hairline arc beneath.
  for (let i = 0; i < 32; i++) { const q = t => skyPoint([80 + 669 * t, 253 + 328 * t * (1 - t) - 19 * t]); seg(q(i / 32), q((i + 1) / 32), L.wake, Math.sin(Math.PI * (i + .5) / 32) * .5); }
  const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));
  sky.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .9, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  // Nodes: cyan/yellow halos (benamuwo.me glass glow), then small bright cores; the eye's eight gold nodes.
  cloud(nodes.map((p, i) => [p, i % 2 ? L.halo : L.glow, .5]), 16, .5);
  cloud(nodes.map((p, i) => [p, L.node, i % 3 === 0 ? 1 : .8]), 5, 1);
  cloud(Array.from({ length: 8 }, (_, i) => [{ x: eye.x + Math.cos(i / 8 * Math.PI * 2) * eyeR, y: eye.y + Math.sin(i / 8 * Math.PI * 2) * eyeR }, L.sigil, 1]), 4.5, 1);
  // Made OF stars (Astra's final Astral Tides direction): fine dust inside the silhouette, ivory underside,
  // green-white-green currents through the flank. Deterministic, so it is the same orca every night.
  let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const inside = (x, y) => { let c2 = false; for (let i = 0, j = ORCA_STARS.length - 2; i < ORCA_STARS.length - 1; j = i++) { const [xi, yi] = ORCA_STARS[i], [xj, yj] = ORCA_STARS[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c2 = !c2; } return c2; };
  const dust = [];
  for (let n = 0; n < 4000 && dust.length < 700; n++) { const x = 110 + rnd() * 590, y = 20 + rnd() * 280; if (!inside(x, y)) continue;
    const [bx] = rot(x, y, 480, 170), band = BAND_X.findIndex(b => Math.abs(bx - b) < 8) , under = y > 225;
    const hex = band >= 0 ? BAND_COL[band] : under ? '#f4f1fb' : rnd() < .5 ? L.link : L.halo;
    dust.push([{ ...skyPoint([x, y]), z: (rnd() - .5) * 6 }, hex, band >= 0 ? .9 : under ? .55 : .22 + rnd() * .3]); }
  cloud(dust, 2.6, .9);
  // A node riding each orbit, the only thing that moves besides the slow drift.
  const riders = cloud(orbits.map(() => [{ x: 0, y: 0 }, L.halo, 1]), 6, 1), rp = riders.geometry.attributes.position;
  const placeRiders = t => { orbits.forEach((at, i) => { const p = at(t * (.05 + i * .017) + i * 2.1); rp.setXYZ(i, p.x, p.y, 0); }); rp.needsUpdate = true; };
  placeRiders(0);
  group.traverse(o => { o.frustumCulled = false; o.renderOrder = -4; });
  return {
    group,
    // Follow the camera (it is sky, not a building); drift slowly, and let one node ride each orbit.
    sky, home: { x: sky.position.x, y: height, z: sky.position.z },
    // Astral Tides takes the orca for a moment: pose = { x, y, z, s } in the same camera-relative frame.
    pose: null, dipT: -1,
    // When Baal turns to light, the orca dips once over the dawn, then returns.
    dip() { if (!reduced) this.dipT = 0; },
    update(clock) { group.position.set(camera.position.x, 0, camera.position.z);
      if (this.pose) { const p = this.pose; sky.position.set(p.x, p.y, p.z); sky.scale.setScalar(p.s); if (!reduced) placeRiders(clock); return; }
      sky.scale.setScalar(1); sky.position.x = this.home.x; sky.position.z = this.home.z; sky.position.y = height; if (reduced) return;
      if (this.dipT >= 0) { this.dipT += 1 / 60; sky.position.y -= Math.sin(Math.min(1, this.dipT / 3) * Math.PI) * 45; if (this.dipT > 3) this.dipT = -1; return; }
      sky.position.y = height + Math.sin(clock * .12) * 6; placeRiders(clock); },
  };
}
