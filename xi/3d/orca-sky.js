// The Galactic Orca over ÌLÚ (Baracus, Dec 13). Ben's Nigerian Galactic Orca, the constellation Astra (Codex)
// drew for the palace home page, hung in the 3D city's sky so you can look up from the Long Street and see it
// swim: the same star thread, a green-white-green band across its body, and a faint emerald wake.
// Original symbolic star art, not an astronomical claim. One Points cloud and one line set, no fog, no loop
// beyond a slow drift (none under reduced motion).

// Star thread in the home-page artwork's 780×360 frame (closed: the last point repeats the first).
export const ORCA_STARS = [[115,184],[146,141],[229,111],[300,106],[349,26],[373,115],[464,135],[547,169],[609,149],[657,106],[650,170],[691,204],[627,205],[575,216],[488,230],[417,243],[365,297],[330,252],[235,253],[164,230],[115,184]];
const BAND_X = [443, 462, 481]; // green, white, green, tilted like the artwork
const BAND_COL = ['#008751', '#f4f4e9', '#008751'];

// Map an artwork point onto the sky: x across, y up (the SVG's y points down). Pure, tested.
export function skyPoint([x, y], { width = 560, cx = 390, cy = 180 } = {}) {
  const k = width / 780;
  return { x: (x - cx) * k, y: (cy - y) * k };
}

export function createOrcaSky({ THREE, scene, camera, reduced = false, distance = 400, height = 260, bearing = Math.PI }) {
  const group = new THREE.Group(); group.name = 'GalacticOrcaSky'; scene.add(group);
  const sky = new THREE.Group(); group.add(sky);
  // Place it ahead of where you start (you face -z) and well above the roofs, facing back at the street.
  sky.position.set(Math.sin(bearing) * distance, height, Math.cos(bearing) * distance); sky.lookAt(0, height * .55, 0);
  const pts = ORCA_STARS.map(p => skyPoint(p));
  const nodes = pts.slice(0, -1);
  const pos = [], col = [], c = new THREE.Color();
  nodes.forEach((p, i) => { pos.push(p.x, p.y, 0); c.set(i % 3 === 0 ? '#f1f8e8' : '#bdf0d2'); col.push(c.r, c.g, c.b); });
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); starGeo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 7, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: .95, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  sky.add(stars);
  const line = [];
  for (let i = 0; i < pts.length - 1; i++) line.push(pts[i].x, pts[i].y, 0, pts[i + 1].x, pts[i + 1].y, 0);
  // The band: three short strokes across the body, tilted -12° like the artwork; and a curved wake below.
  const lineCol = []; const thread = new THREE.Color('#a6e8cc');
  for (let i = 0; i < line.length / 6; i++) lineCol.push(thread.r, thread.g, thread.b, thread.r, thread.g, thread.b);
  const tilt = -12 * Math.PI / 180, rot = (x, y, ox, oy) => [ox + (x - ox) * Math.cos(tilt) - (y - oy) * Math.sin(tilt), oy + (x - ox) * Math.sin(tilt) + (y - oy) * Math.cos(tilt)];
  BAND_X.forEach((bx, i) => { const a = skyPoint(rot(bx, 128, 480, 170)), b = skyPoint(rot(bx, 222, 480, 170)); line.push(a.x, a.y, 0, b.x, b.y, 0); c.set(BAND_COL[i]); lineCol.push(c.r, c.g, c.b, c.r, c.g, c.b); });
  const wake = new THREE.Color('#73e8b8');
  for (let i = 0; i < 24; i++) { const t0 = i / 24, t1 = (i + 1) / 24, q = t => { const x = 80 + (749 - 80) * t, y = 253 + 4 * 82 * t * (1 - t) - 19 * t; return skyPoint([x, y]); }, a = q(t0), b = q(t1);
    line.push(a.x, a.y, 0, b.x, b.y, 0); const f = Math.sin(Math.PI * (t0 + t1) / 2) * .55; lineCol.push(wake.r * f, wake.g * f, wake.b * f, wake.r * f, wake.g * f, wake.b * f); }
  const lineGeo = new THREE.BufferGeometry(); lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(line, 3)); lineGeo.setAttribute('color', new THREE.Float32BufferAttribute(lineCol, 3));
  sky.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })));
  group.traverse(o => { o.frustumCulled = false; o.renderOrder = -4; });
  return {
    group,
    // Follow the camera (it is sky, not a building), and swim: a slow rise and fall, a little drift.
    update(clock) { group.position.set(camera.position.x, 0, camera.position.z); if (reduced) return;
      sky.position.y = height + Math.sin(clock * .12) * 6; sky.rotation.z = Math.sin(clock * .09) * .04; },
  };
}
