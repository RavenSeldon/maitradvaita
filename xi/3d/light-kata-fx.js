// Original light choreography. The body carries anticipation and recovery (hero.js poses);
// light appears only when the combat clock reports an actual contact, never on a miss.
// One streak along the strike line from the striking limb to the target, plus a short
// cross-flare where it lands: 0.14 s, one fade, no strobing, no lingering particles.
// Reduced motion: the same streak, dimmer, with no travel or growth.
const COLOURS = ['#a4f5ed', '#e9b9ce', '#fff0c1'];
const LIFE = .14;
export function createKataFX({ THREE, scene, reduced }) {
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const mat = () => new THREE.MeshBasicMaterial({ color: COLOURS[0], transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
  const streakGeo = new THREE.PlaneGeometry(1, 1); streakGeo.translate(0, 0, 0); streakGeo.rotateX(-Math.PI / 2); streakGeo.translate(0, 0, .5);
  const streak = new THREE.Mesh(streakGeo, mat()); root.add(streak);
  const core = new THREE.Mesh(streakGeo, mat()); root.add(core);
  const flare = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat()); root.add(flare);
  // Stage-specific strike heights (metres above the feet): palm at chest, elbow at shoulder, crescent at the head line.
  const HEIGHT = [1.3, 1.45, 1.6];
  let age = LIFE, len = 0, width = .1, stage = 0;
  return {
    // Called once, from the combat controller, at the moment a strike lands.
    contact({ from, to, stage: s = 0 }) {
      if (!from || !to || ![from.x, from.z, to.x, to.z].every(Number.isFinite)) return;
      stage = Math.max(0, Math.min(2, s | 0)); age = 0;
      const dx = to.x - from.x, dz = to.z - from.z; len = Math.max(.6, Math.hypot(dx, dz)); width = [.09, .13, .2][stage];
      root.position.set(from.x, (from.y || 0) + HEIGHT[stage], from.z); root.rotation.set(0, Math.atan2(dx, dz), 0);
      const c = COLOURS[stage]; streak.material.color.set(c); core.material.color.set('#ffffff'); flare.material.color.set(c);
      // The crescent is a sweep: tilt its streak across the line so it reads as an arc, not a jab.
      root.rotation.z = stage === 2 ? -.35 : stage === 1 ? .18 : 0;
      root.visible = true;
    },
    update({ dt = 0 } = {}) {
      if (!root.visible) return;
      age += Math.max(0, dt);
      if (age >= LIFE) { root.visible = false; return; }
      const k = age / LIFE, fade = 1 - k, peak = reduced ? .38 : .85;
      // The streak arrives from the striker to the target over the first third, then fades in place.
      const reach = reduced ? 1 : Math.min(1, .45 + k * 2.2);
      streak.scale.set(width * (reduced ? 1 : 1 + k * .6), 1, len * reach); streak.material.opacity = fade * peak * .7;
      core.scale.set(width * .28, 1, len * reach); core.material.opacity = fade * peak;
      const f = reduced ? .5 : .35 + k * .7; flare.position.set(0, 0, len * reach); flare.scale.set(f, f * .22, 1); flare.material.opacity = fade * peak;
    },
    inspect: () => ({ visible: root.visible, age, stage, length: len }),
  };
}
