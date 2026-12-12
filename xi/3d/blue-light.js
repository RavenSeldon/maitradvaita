// BLUE LIGHT · 青光, the partner of RED LIGHT · 赤光 (Baracus, Dec 12). Ben's own paired motif: red pushes
// out, blue draws in. Original rules, no franchise technique copied.
// The condition that makes it a technique: blue only answers stillness. Stand still for 0.6 s, and the
// Red Light control becomes Blue Light while something is in reach ahead: a lantern, the duel target, or
// a roof edge within 24 m along a clear line. The light draws you to it. It costs 25 Àṣẹ, and push and
// pull can't share a breath: Red Light is locked for 1.2 s afterwards.

export const BLUE_RULES = Object.freeze({
  cost: 25,        // Àṣẹ
  still: .6,       // seconds without movement input before blue answers
  range: 24,       // metres
  redLock: 1.2,    // seconds after a pull before Red Light can fire
  halfAngle: .45,  // cone for lanterns and the duel target (radians either side of facing)
  arrive: 2.6,     // stop this far short of a lantern or the duel target, in strike range
  maxRise: 14,     // the highest roof it can draw you up to, metres above your feet
});

export function blueReady({ stillFor, ase, flare = 0, redCd = 0, busy = false }) {
  return !busy && stillFor >= BLUE_RULES.still && (flare > 0 || ase >= BLUE_RULES.cost) && redCd <= 0;
}

// origin: {x, y, z, yaw}; targets: [{x, z, kind}] (lanterns, duel); hAt(x, z) -> roof height (999 off-map).
// Returns {x, y, z, kind, distance} or null. Points the player could not stand on are never returned.
export function pickPullTarget(origin, targets, hAt) {
  const R = BLUE_RULES, fx = Math.sin(origin.yaw), fz = Math.cos(origin.yaw);
  let best = null;
  for (const t of targets || []) {
    const dx = t.x - origin.x, dz = t.z - origin.z, d = Math.hypot(dx, dz);
    if (d < R.arrive + 1 || d > R.range) continue;
    if ((fx * dx + fz * dz) / d < Math.cos(R.halfAngle)) continue;
    const k = (d - R.arrive) / d, x = origin.x + dx * k, z = origin.z + dz * k, y = hAt(x, z);
    if (y >= 900 || y - origin.y > R.maxRise) continue;
    if (!best || d < best.distance) best = { x, y, z, kind: t.kind || 'target', distance: d, ref: t.ref };
  }
  if (best) return clearLine(origin, best, hAt) ? best : null;
  // No target: look for a roof edge ahead, a surface higher than where you stand or across a drop.
  let sawDrop = false;
  for (let s = 3; s <= R.range; s += .5) {
    const x = origin.x + fx * s, z = origin.z + fz * s, h = hAt(x, z);
    if (h >= 900) break;
    if (h < origin.y - 1) { sawDrop = true; continue; }
    if (h > origin.y + .45 || (sawDrop && h >= origin.y - 1)) {
      if (h - origin.y > R.maxRise) return null;
      const ix = x + fx * .9, iz = z + fz * .9, ih = hAt(ix, iz);
      if (Math.abs(ih - h) > .3) return null; // too thin a ledge to land on
      const edge = { x: ix, y: h, z: iz, kind: 'roof', distance: s + .9 };
      return clearLine(origin, edge, hAt) ? edge : null;
    }
  }
  return null;
}

// The line you travel rises with you (an arc 1.5 m above the straight line); nothing taller may stand in it.
export function clearLine(a, b, hAt) {
  const d = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.ceil(d / .5));
  for (let i = 1; i < n; i++) {
    const p = i / n, x = a.x + (b.x - a.x) * p, z = a.z + (b.z - a.z) * p;
    const y = pullHeight(a.y, b.y, p);
    if (hAt(x, z) > y + .1 && p < .96) return false;
  }
  return true;
}
export function pullHeight(y0, y1, p) { const e = p * p * (3 - 2 * p); return y0 + (y1 - y0) * Math.min(1, e * 1.25) + Math.sin(Math.PI * p) * 1.5; }

// Light that propagates toward you: a ring that leaves the target, shrinks and brightens as it arrives.
export function createBlueFX({ THREE, scene, reduced }) {
  const mat = (o = 0) => new THREE.MeshBasicMaterial({ color: '#3a7bff', transparent: true, opacity: o, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const ring = new THREE.Mesh(new THREE.RingGeometry(.88, 1, 48), mat()); scene.add(ring);
  const anchor = new THREE.Mesh(new THREE.RingGeometry(.55, .62, 40), mat()); anchor.rotation.x = -Math.PI / 2; scene.add(anchor);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, 1, 8, 1, true), mat()); scene.add(line);
  const cyan = new THREE.Color('#7ef9ff'), blue = new THREE.Color('#3a7bff');
  let age = 9, from = null, to = null;
  const LIFE = .45;
  return {
    fire(a, b) { from = { ...a }; to = { ...b }; age = 0; },
    update(dt, me) {
      age += dt; const on = age < LIFE && from; ring.visible = anchor.visible = line.visible = Boolean(on); if (!on) return;
      const k = age / LIFE, fade = 1 - k;
      anchor.position.set(to.x, to.y + .05, to.z); anchor.scale.setScalar(reduced ? 1 : 1.6 - k * .9); anchor.material.opacity = (reduced ? .35 : .8) * fade;
      // The front travels from the target back toward you along the line.
      const p = reduced ? 0 : Math.min(1, k * 1.6), cx = to.x + (me.x - to.x) * p, cy = to.y + 1.2 + (me.y - to.y) * p, cz = to.z + (me.z - to.z) * p;
      ring.position.set(cx, cy, cz); ring.lookAt(me.x, me.y + 1.2, me.z); ring.scale.setScalar(reduced ? .6 : 1.4 - p * 1.05);
      ring.material.color.copy(blue).lerp(cyan, p); ring.material.opacity = (reduced ? .3 : .85) * (1 - Math.max(0, k - .6) / .4);
      const ax = me.x, ay = me.y + 1.2, az = me.z, bx = to.x, by = to.y + 1.2, bz = to.z, len = Math.hypot(bx - ax, by - ay, bz - az);
      line.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2); line.scale.set(1, Math.max(.01, len), 1); line.lookAt(bx, by, bz); line.rotateX(Math.PI / 2);
      line.material.color.copy(cyan); line.material.opacity = (reduced ? .3 : .7) * fade;
    },
  };
}
