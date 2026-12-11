// Raven Seldon · the Reckoner of ÌLÚ (Baracus, 2026-12-11 †). Ben: "make me look more like Hari Raven Seldon … #KILLUASTEPUP".
// Ben's own figure in the city: a calm robed reckoner of probabilities. The look is original: no book cover, show or
// film design is used. Its signs are Ben's own: the violet of benamuwo.com, the atom orbits of that site's mark,
// and the 道 gold of the palace. In front of their hands floats the Reckoning, a small light-model of the city's
// futures: a core of possibility inside three orbits, with a slow spiral of data rising round them.
// createSeldon({THREE, scene, groundAt, x, z}) -> {group, update(dt, clock, me, say, note)}

const LINES = [
  'Every street here is a probability, daughter. You are the deviation.',
  'I can’t predict one person. I can only love the whole city.',
  'Run. The math works better when you’re laughing.',
  'Ten thousand futures, and in most of them you come back to say hi.',
];

export function createSeldon({ THREE, scene, groundAt = () => 0, x, z, reduced = false }) {
  const G = new THREE.Group(); G.name = 'Raven Seldon'; G.position.set(x, groundAt(x, z), z); scene.add(G);
  const lam = (color, emissive = '#000000', ei = .15) => new THREE.MeshLambertMaterial({ color, emissive, emissiveIntensity: ei });
  const mats = {
    robe: lam('#15162a', '#07081a', .3), stole: lam('#69539a', '#2a1c48', .35), skin: lam('#6b4130', '#24110a', .2),
    hair: lam('#14111a'), grey: lam('#b9b4c4'), shoe: lam('#0c0c12'),
    gold: new THREE.MeshBasicMaterial({ color: '#f2c46d' }), cyan: new THREE.MeshBasicMaterial({ color: '#7ef9ff' }),
  };
  const add = (geo, mat, p, s, parent = G) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); if (s) m.scale.set(...s); parent.add(m); return m; };

  // Robe: one lathe from hem to collar, flared at the floor; a gold hem line and a second inner hem of violet.
  const prof = [[.0, 0], [.46, 0], [.44, .1], [.36, .6], [.3, 1.05], [.27, 1.3], [.25, 1.42], [.16, 1.5], [.0, 1.52]].map(([r, y]) => new THREE.Vector2(r, y));
  add(new THREE.LatheGeometry(prof, 20), mats.robe, [0, 0, 0]);
  add(new THREE.TorusGeometry(.455, .014, 4, 32), mats.gold, [0, .04, 0]).rotation.x = Math.PI / 2;
  // Stole: two violet bands from the shoulders to the knees, gold-edged at the ends.
  for (const s of [-1, 1]) {
    const band = add(new THREE.BoxGeometry(.1, .9, .03), mats.stole, [s * .11, 1.02, .27]); band.rotation.x = -.12;
    add(new THREE.BoxGeometry(.1, .02, .035), mats.gold, [s * .11, .58, .325]);
  }
  // High standing collar.
  add(new THREE.CylinderGeometry(.15, .2, .16, 16, 1, true), mats.stole, [0, 1.5, 0]).material.side = THREE.DoubleSide;
  add(new THREE.TorusGeometry(.152, .01, 4, 24), mats.gold, [0, 1.58, 0]).rotation.x = Math.PI / 2;
  // Sleeves, forearms forward, hands meeting under the Reckoning.
  for (const s of [-1, 1]) {
    const sl = add(new THREE.CylinderGeometry(.07, .11, .5, 10), mats.robe, [s * .28, 1.22, .08]); sl.rotation.set(-.55, 0, s * .2);
    const fa = add(new THREE.CylinderGeometry(.075, .1, .3, 10), mats.robe, [s * .2, 1.04, .3]); fa.rotation.set(-1.25, 0, s * .5);
    add(new THREE.SphereGeometry(.04, 8, 6), mats.skin, [s * .07, 1.03, .43]);
  }
  // Head: calm, a short beard with grey at the chin, locs tied back, round gold spectacles.
  const head = new THREE.Group(); head.position.set(0, 1.72, 0); G.add(head);
  add(new THREE.SphereGeometry(.12, 16, 12), mats.skin, [0, 0, 0], [1, 1.12, 1], head);
  add(new THREE.SphereGeometry(.125, 16, 10, 0, Math.PI * 2, 0, Math.PI * .36), mats.hair, [0, .02, -.005], [1, 1.1, 1.02], head);
  add(new THREE.SphereGeometry(.13, 14, 10, Math.PI, Math.PI, 0, Math.PI * .8), mats.hair, [0, .0, -.02], [1, 1.1, 1], head);
  add(new THREE.SphereGeometry(.05, 8, 6), mats.hair, [0, -.04, -.15], [1, 1, 1.3], head);                 // the tie
  const tail = add(new THREE.CylinderGeometry(.025, .015, .32, 6), mats.hair, [0, -.2, -.17], null, head); tail.rotation.x = .25;
  add(new THREE.SphereGeometry(.123, 12, 8, Math.PI * .1, Math.PI * .8, Math.PI * .66, Math.PI * .3), mats.hair, [0, -.005, .006], [1, 1.12, 1.04], head); // beard, jaw and chin only
  add(new THREE.SphereGeometry(.03, 8, 6), mats.grey, [0, -.135, .085], [1.2, .8, .8], head);              // grey at the chin
  for (const s of [-1, 1]) {
    add(new THREE.TorusGeometry(.028, .004, 4, 16), mats.gold, [s * .042, .02, .118], null, head);
    add(new THREE.SphereGeometry(.009, 6, 4), mats.hair, [s * .042, .02, .112], null, head);
  }
  add(new THREE.BoxGeometry(.03, .004, .004), mats.gold, [0, .022, .12], null, head);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(.06, .3, .08), mats.shoe, [s * .1, .04, .12], [1, .25, 1]);

  // The Reckoning: a core of possibility in three orbits (after the atom mark of Ben's own site), cyan and gold.
  const R = new THREE.Group(); R.position.set(0, 1.26, .52); G.add(R);
  const core = add(new THREE.IcosahedronGeometry(.09, 0), new THREE.MeshBasicMaterial({ color: '#c4b5e2', wireframe: true }), [0, 0, 0], null, R);
  add(new THREE.SphereGeometry(.035, 10, 8), mats.cyan, [0, 0, 0], null, R);
  const orbits = [0, 1, 2].map(i => { const o = add(new THREE.TorusGeometry(.2, .005, 4, 48), i === 1 ? mats.gold : mats.cyan, [0, 0, 0], null, R); o.rotation.set(Math.PI / 2 + i * 1.05, i * .6, 0); return o; });
  const glow = new THREE.PointLight('#7ef9ff', .9, 4, 2); R.add(glow);

  // A slow spiral of data rising round them: one Points cloud.
  const n = 140, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), seeds = [], c = new THREE.Color();
  for (let i = 0; i < n; i++) { seeds.push([i / n, (i * 2.399) % (Math.PI * 2)]); c.set(i % 4 ? '#7ef9ff' : '#f2c46d'); col.set([c.r, c.g, c.b], i * 3); }
  const pGeo = new THREE.BufferGeometry(); pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const cloud = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: .035, vertexColors: true, transparent: true, opacity: .7, blending: THREE.AdditiveBlending, depthWrite: false }));
  cloud.userData.ink = true; G.add(cloud);
  const spiral = t => { for (let i = 0; i < n; i++) { const [f, a] = seeds[i], k = (f + t * .05) % 1, ang = a + t * .4 + k * 6; pos[i * 3] = Math.cos(ang) * (.7 + k * .35); pos[i * 3 + 1] = .1 + k * 2.6; pos[i * 3 + 2] = Math.sin(ang) * (.7 + k * .35); } pGeo.attributes.position.needsUpdate = true; };
  spiral(0);

  let near = false, line = 0, face = 0;
  function update(dt, clock, me, say, note) {
    const t = reduced ? 0 : clock;
    R.rotation.y = t * .5; core.rotation.x = t * .7; orbits.forEach((o, i) => { o.rotation.z = t * (.6 + i * .25); });
    R.position.y = 1.26 + (reduced ? 0 : Math.sin(clock * 1.3) * .025);
    if (!reduced) spiral(clock);
    if (!me) return;
    const dx = me.x - G.position.x, dz = me.z - G.position.z, d = Math.hypot(dx, dz);
    if (d < 14) { let da = Math.atan2(dx, dz) - face; da = Math.atan2(Math.sin(da), Math.cos(da)); face += Math.sign(da) * Math.min(Math.abs(da), dt * 1.5); G.rotation.y = face; }
    if (d < 8 && !near) { near = true; say?.('RAVEN SELDON', '#c4b5e2', LINES[line++ % LINES.length], 5200); note?.(392, .5, 'sine', .04); note?.(587, .6, 'sine', .03, .12); note?.(784, .8, 'sine', .025, .26); }
    if (d > 12) near = false;
  }
  return { group: G, update, lines: LINES };
}
export const SELDON_LINES = LINES;
