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

  // ── Aura (Ben: "make sure I look max auraful"). All additive, all one-draw pieces.
  const add2 = o => { o.userData.ink = true; G.add(o); return o; };
  const fx = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  // A column of violet light rising from the ground, fading as it climbs.
  const colTex = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 64, 0, 0); gr.addColorStop(0, 'rgba(196,181,226,.9)'); gr.addColorStop(.35, 'rgba(105,83,154,.45)'); gr.addColorStop(1, 'rgba(126,249,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const column = add2(new THREE.Mesh(new THREE.CylinderGeometry(.55, 1.0, 3.4, 24, 1, true), new THREE.MeshBasicMaterial({ map: colTex, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
  column.position.y = 1.7;
  // A sigil on the ground: two rings and eight nodes, turning slowly.
  const sigil = add2(new THREE.Group()); sigil.position.y = .03; sigil.rotation.x = -Math.PI / 2;
  sigil.add(new THREE.Mesh(new THREE.RingGeometry(1.15, 1.2, 64), fx('#f2c46d', .9)), new THREE.Mesh(new THREE.RingGeometry(.78, .8, 48), fx('#7ef9ff', .7)));
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, n = new THREE.Mesh(new THREE.CircleGeometry(.06, 12), fx(i % 2 ? '#7ef9ff' : '#f2c46d', .95)); n.position.set(Math.cos(a) * 1.175, Math.sin(a) * 1.175, 0); sigil.add(n);
    const spoke = new THREE.Mesh(new THREE.PlaneGeometry(.012, .37), fx('#c4b5e2', .5)); spoke.position.set(Math.cos(a) * .99, Math.sin(a) * .99, 0); spoke.rotation.z = a - Math.PI / 2; sigil.add(spoke); }
  // A halo behind the head: a gold ring and twelve beads of light.
  const halo = new THREE.Group(); halo.position.set(0, 1.76, -.16); G.add(halo);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .007, 4, 64), fx('#f2c46d', 1)); ring.userData.ink = true; halo.add(ring);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, b = new THREE.Mesh(new THREE.SphereGeometry(.014, 6, 4), fx(i % 3 ? '#7ef9ff' : '#ffffff', 1)); b.position.set(Math.cos(a) * .36, Math.sin(a) * .36, 0); b.userData.ink = true; halo.add(b); }
  // The radiant of futures: rays from the Reckoning that fork twice, like paths that branch.
  const rv = [], rc = [], rr = rng2(1917), cA = new THREE.Color('#7ef9ff'), cB = new THREE.Color('#f2c46d');
  const seg = (a, b, k) => { rv.push(...a, ...b); const c1 = cA.clone().lerp(cB, k), c2 = c1.clone().multiplyScalar(.15); rc.push(c1.r, c1.g, c1.b, c2.r, c2.g, c2.b); };
  for (let i = 0; i < 18; i++) {
    const yaw = (i / 18 - .5) * Math.PI * 1.5, pitch = (rr() - .35) * .9, L = .35 + rr() * .25;
    const dir = [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)], p1 = dir.map(v => v * L);
    seg([0, 0, 0], p1, 0);
    for (const f of [-1, 1]) { const y2 = yaw + f * (.2 + rr() * .25), p2 = [p1[0] + Math.sin(y2) * L * .8, p1[1] + (rr() - .5) * .25, p1[2] + Math.cos(y2) * L * .8]; seg(p1, p2, .5);
      if (rr() < .6) { const y3 = y2 + (rr() - .5) * .6; seg(p2, [p2[0] + Math.sin(y3) * L * .6, p2[1] + (rr() - .5) * .2, p2[2] + Math.cos(y3) * L * .6], 1); } }
  }
  const rGeo = new THREE.BufferGeometry(); rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rGeo.setAttribute('color', new THREE.Float32BufferAttribute(rc, 3));
  const radiant = new THREE.LineSegments(rGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  radiant.userData.ink = true; R.add(radiant);
  const aura = new THREE.PointLight('#c4b5e2', .8, 5, 2); aura.position.set(0, 2.1, .3); G.add(aura);

  let near = false, line = 0, face = 0;
  function update(dt, clock, me, say, note) {
    const t = reduced ? 0 : clock;
    R.rotation.y = t * .5; core.rotation.x = t * .7; orbits.forEach((o, i) => { o.rotation.z = t * (.6 + i * .25); });
    R.position.y = 1.26 + (reduced ? 0 : Math.sin(clock * 1.3) * .025);
    const breath = reduced ? .5 : .5 + .5 * Math.sin(clock * .9);
    column.material.opacity = .22 + .18 * breath; radiant.material.opacity = .55 + .4 * breath; sigil.rotation.z = t * .12; halo.rotation.z = -t * .2;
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
function rng2(seed) { let x = seed >>> 0; return () => ((x = (x * 1664525 + 1013904223) >>> 0) / 4294967296); }
