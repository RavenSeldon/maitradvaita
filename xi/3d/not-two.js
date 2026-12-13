// 不二光 · NOT-TWO LIGHT (Baracus, Dec 13). Ben: "Ad aka, aoi". Red Light pushes out, Blue Light draws in;
// answer a Blue Light pull with Red Light inside the window and the two stop being two: one violet line,
// longer than Red Light, the colour of Baal's outline. Our own technique and look, named for the palace's
// 不二; no anime move's name, chant or look is copied.
// Rules are pure (tested); createNotTwoFX draws the fusion: a red and a blue ribbon spiral into one another
// along the line and turn violet, then a shockwave ring where you land.

export const NOT_TWO = Object.freeze({
  window: .8,     // seconds after a Blue Light pull lands
  cost: 40,       // Àṣẹ (free during a flare)
  cooldown: 3,    // seconds
  reach: 1.6,     // × Red Light's 30 m line
  dance: 1.2,     // seconds the street dances after it lands
});

export function notTwoReady({ sinceBlue, ase, flare = 0, cd = 0, busy = false }) {
  return !busy && Number.isFinite(sinceBlue) && sinceBlue >= 0 && sinceBlue <= NOT_TWO.window && cd <= 0 && (flare > 0 || ase >= NOT_TWO.cost);
}

// The blade that cuts ignorance, not people (Ben, Dec 13: "think about the ethics of that"). Not-Two Light
// lands only on a willing contest: the duel opponent, the practice lantern, Baal. Walkers, cars, Stitch,
// the orca, children's scenes and buildings are never in the hit list; at most they glow as it passes.
export const NOT_TWO_TARGETS = Object.freeze(['duel', 'lantern', 'baal']);
export function notTwoHits(candidates) { return candidates.filter(t => t && NOT_TWO_TARGETS.includes(t.kind)); }

export function createNotTwoFX({ THREE, scene, reduced = false }) {
  const N = 48, mat = hex => new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const strand = hex => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3)); const l = new THREE.Line(g, mat(hex)); l.frustumCulled = false; scene.add(l); return l; };
  const red = strand('#ff2a3a'), blue = strand('#3a7bff');
  const core = new THREE.Mesh(new THREE.CylinderGeometry(.16, .16, 1, 10, 1, true), new THREE.MeshBasicMaterial({ color: '#9b6bff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  core.frustumCulled = false; scene.add(core);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.9, 1, 64), new THREE.MeshBasicMaterial({ color: '#c7adff', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.frustumCulled = false; scene.add(ring);
  // Shards with character: eight flat violet triangles that fly on slow arcs, hang, then vanish (no soft dust).
  const shardGeo = new THREE.BufferGeometry(); shardGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, .5, 0, -.18, -.3, 0, .18, -.3, 0], 3));
  const shardMat = new THREE.MeshBasicMaterial({ color: '#b99bff', transparent: true, opacity: 0, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const shards = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(shardGeo, shardMat); m.frustumCulled = false; m.visible = false; scene.add(m); return { m, v: [0, 0, 0], s: 0 }; });
  const gold = new THREE.Color('#f2c46d'), violet = new THREE.Color('#9b6bff'), cr = new THREE.Color('#ff2a3a'), cb = new THREE.Color('#3a7bff');
  let age = 9, a = null, b = null;
  const LIFE = .7;
  function lay(k) {
    // Two helices around the line; their radius shrinks to zero as k grows, so they wind into one.
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, len = Math.hypot(dx, dy, dz) || 1;
    const ux = -dz / len, uz = dx / len; // horizontal normal
    const rad = (reduced ? .25 : 1.1) * Math.max(0, 1 - k * 1.6), turns = 7;
    for (const [line, phase] of [[red, 0], [blue, Math.PI]]) {
      const p = line.geometry.attributes.position;
      for (let i = 0; i < N; i++) { const t = i / (N - 1), w = t * turns * Math.PI * 2 + phase + (reduced ? 0 : k * 9), s = Math.sin(w) * rad, c = Math.cos(w) * rad;
        p.setXYZ(i, a.x + dx * t + ux * s, a.y + dy * t + c, a.z + dz * t + uz * s); }
      p.needsUpdate = true;
    }
  }
  return {
    fire(from, to) { a = { ...from }; b = { ...to }; age = 0;
      const len = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
      core.position.set((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2); core.scale.set(1, len, 1); core.lookAt(b.x, b.y, b.z); core.rotateX(Math.PI / 2);
      ring.position.set(b.x, Math.max(.05, b.y - 1.15), b.z);
      shards.forEach((sh, i) => { const a2 = i / shards.length * Math.PI * 2 + Math.random() * .4; sh.m.position.set(b.x, b.y, b.z); sh.v = [Math.cos(a2) * 4.5, 3 + Math.random() * 2.5, Math.sin(a2) * 4.5]; sh.s = .6 + Math.random() * .7; sh.m.scale.setScalar(sh.s); sh.m.rotation.set(Math.random() * 3, Math.random() * 3, 0); }); },
    update(dt) {
      age += dt; const on = a && age < LIFE; red.visible = blue.visible = core.visible = ring.visible = Boolean(on); if (!on) return;
      const k = age / LIFE, fade = 1 - k;
      // Held on twos: the fusion steps at 12 fps, like the body.
      const kk = reduced ? .5 : Math.floor(k * LIFE * 12) / (LIFE * 12);
      lay(kk);
      red.material.color.copy(cr).lerp(violet, Math.min(1, kk * 1.8)); blue.material.color.copy(cb).lerp(violet, Math.min(1, kk * 1.8));
      red.material.opacity = blue.material.opacity = (reduced ? .5 : .95) * fade;
      core.material.opacity = (reduced ? .4 : .9) * Math.min(1, kk * 2.5) * fade;
      core.material.color.set('#9b6bff').lerp(gold, Math.max(0, kk - .55) * 1.6); // a vibranium-like violet-to-gold glint as it fades
      // Shards move only on the 12 fps steps, then hang for the last frames.
      const showShards = !reduced && k < .85; shardMat.opacity = showShards ? .95 : 0;
      for (const sh of shards) { sh.m.visible = showShards; if (!showShards || k > .7) continue; const st = kk * LIFE; sh.m.position.set(b.x + sh.v[0] * st, b.y + sh.v[1] * st - 4 * st * st, b.z + sh.v[2] * st); sh.m.lookAt(b.x, b.y + 6, b.z); }
      ring.scale.setScalar(reduced ? 4 : 1 + kk * 14); ring.material.opacity = (reduced ? .3 : .8) * fade;
    },
    get active() { return Boolean(a) && age < LIFE; },
  };
}
