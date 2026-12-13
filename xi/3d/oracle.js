// The Eight-Ball Oracle (Baracus, Dec 13). "an Author's mischief · Ben Amuwo": "do smth a lil naughty".
// A small neon 8-ball shrine just past the AKA gate. Walk up and it gives you a cheeky fortune. The secret:
// flash step around it three times and, for eight seconds, the moon becomes a winking 8-ball and every red
// lantern grows tiny glowing devil horns. Then it all resets. Kid-safe trickery; nothing is harmed.

export const FORTUNES = Object.freeze([
  'Outlook hazy. Try paying the lantern tax.',
  'Yes, but not before snacks.',
  'Ask Baal. Oh wait.',
  'The Author says no. The Author also says yes.',
  'Signs point to a flash step.',
  'Reply hazy. The orca is listening.',
  'Without a doubt. With a little doubt.',
  'Concentrate and ask again, louder, in Yoruba.',
]);
export const ORACLE = Object.freeze({ near: 5, loop: 14, steps: 3, within: 10, mischief: 8, gift: 8, key: 'ilu.oracle.found',
  cut: ['AN AUTHOR’S MISCHIEF · BEN AMUWO', 'NAUGHTY · 8 · ∞', 'Not two, not one, not zero.'] });

export const fortuneFor = n => FORTUNES[((n % FORTUNES.length) + FORTUNES.length) % FORTUNES.length];
// Three flash steps near the oracle inside ten seconds opens the secret.
export const oracleSecret = (stepTimes, now) => stepTimes.filter(t => now - t <= ORACLE.within).length >= ORACLE.steps;

function ballTexture(THREE, wink) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(48, 44, 6, 64, 64, 64); gr.addColorStop(0, '#3a3550'); gr.addColorStop(.5, '#0d0b16'); gr.addColorStop(1, '#000'); g.fillStyle = gr; g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#f4f1fb'; g.beginPath(); g.arc(64, 60, 26, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0d0b16'; g.font = '700 34px "Space Grotesk", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', 64, 62);
  if (wink) { g.strokeStyle = '#ff2a6d'; g.lineWidth = 4; g.beginPath(); g.moveTo(86, 92); g.quadraticCurveTo(98, 100, 110, 90); g.stroke(); g.fillStyle = '#f7ef6a'; g.fillRect(94, 30, 4, 4); g.fillRect(100, 24, 3, 3); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createOracle({ THREE, scene, camera, at, strings = [], per = 7 }) {
  const shrine = new THREE.Group(); shrine.position.set(at.x, 0, at.z); scene.add(shrine);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(.55, .7, 1.1, 8), new THREE.MeshBasicMaterial({ color: '#0b0910' })); base.position.y = .55; shrine.add(base);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(.5, 20, 14), new THREE.MeshBasicMaterial({ map: ballTexture(THREE, false) })); ball.position.y = 1.65; ball.rotation.y = -Math.PI / 2; shrine.add(ball);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.78, .03, 6, 40), new THREE.MeshBasicMaterial({ color: '#ff2a6d', toneMapped: false })); ring.position.y = 1.65; shrine.add(ring);
  const ring2 = ring.clone(); ring2.material = new THREE.MeshBasicMaterial({ color: '#7ef9ff', toneMapped: false }); ring2.rotation.x = Math.PI / 2; shrine.add(ring2);
  // Devil horns: two tiny glowing cones on every red lantern, one instanced mesh, hidden until the secret.
  const spots = [];
  for (const s of strings) for (let j = 0; j < per; j++) { const t = (j + 1) / (per + 1); spots.push([s.x0 + (s.x1 - s.x0) * t, s.y - 4.4 * t * (1 - t) - .55 + .42, s.z]); }
  const horns = new THREE.InstancedMesh(new THREE.ConeGeometry(.07, .26, 6), new THREE.MeshBasicMaterial({ color: '#ff2a6d', toneMapped: false }), Math.max(1, spots.length * 2));
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  spots.forEach(([x, y, z], i) => { for (const side of [-1, 1]) { e.set(0, 0, -side * .45); q.setFromEuler(e); m.compose(p.set(x + side * .14, y, z), q, one); horns.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), m); } });
  horns.visible = false; horns.frustumCulled = false; scene.add(horns);
  // The moon becomes a winking 8-ball (same direction as the sky dome's moon).
  const moonBall = new THREE.Sprite(new THREE.SpriteMaterial({ map: ballTexture(THREE, true), fog: false, depthWrite: false, toneMapped: false }));
  moonBall.scale.setScalar(26); moonBall.visible = false; moonBall.renderOrder = -3; scene.add(moonBall);
  const md = new THREE.Vector3(-.45, .38, -.8).normalize();
  return {
    shrine, horns, moonBall,
    update(clock, mischief, reduced) {
      if (!reduced) { ball.position.y = 1.65 + Math.sin(clock * 1.6) * .06; ring.rotation.z = clock * .6; ring2.rotation.y = clock * .4; }
      horns.visible = moonBall.visible = mischief > 0;
      if (mischief > 0) { moonBall.position.copy(camera.position).addScaledVector(md, 300); if (!reduced) moonBall.material.rotation = Math.sin(clock * 3) * .15; }
    },
  };
}
