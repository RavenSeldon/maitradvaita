// 念戦 · NEN BATTLE: Persephone against Ọba Ayérayé, the Long Emperor (Baracus, 2026-12-10 †).
// Ben: "#CHALLENGE (#NENBATTLE) you MUST help #EMPERORLETO MOG". The opponent is an original figure in the spirit
// of the palace's Leto II voice (ancient, serene, holding every thread), not any book or film design: a seated
// colossus of black robe and gold ribs, a closed gold mask, a crown of nine still flames, thirteen threads to the sky.
// #NOGUNSALLOWED #LASERSMUST: every attack on both sides is light. Nobody bleeds; a loss is "walk it again".
// The arena is the lagoon in the west of ÌLÚ, where she can stand on the water. Self-contained: persephone.js only
// calls start / stop / update / animate / strike / laserTarget / camera.

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
const angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
export const EMPEROR = Object.freeze({ name: 'ỌBA AYÉRAYÉ', title: 'THE LONG EMPEROR', gloss: 'He has seen every road you might run. He holds every thread.' });
// Damage to his hold, by the move that lands. Bars only; no numbers on screen.
export const STRIKES = Object.freeze({ red: .085, redFlare: .13, laser: .028, laserFlare: .05, step: .02, spark: .02, pulse: .04, disc: .05, kata1: .025, kata2: .035, kata3: .06 });

export function createDuel(ctx) {
  const { THREE, scene, S, U, N, heightAt, glowTex, reduced, coarse, me, $ } = ctx;
  // ── The arena: the open water at the centre of the lagoon lots, as wide as the nearest wall allows.
  const lot = [1, 6], PITCH = ctx.PITCH;
  const E = new THREE.Vector3((lot[0] * PITCH + 5.5) * U, 0, (lot[1] * PITCH + 5.5) * U);
  let R = 24;
  for (let tz = 0; tz < N; tz++) for (let tx = 0; tx < N; tx++) if (heightAt[tz * N + tx] > 0) { const d = Math.hypot((tx + .5) * U - E.x, (tz + .5) * U - E.z) - U * .75; if (d < R) R = d; }
  R = clamp(R - 1, 14, 24);

  const G = new THREE.Group(); G.position.copy(E); G.visible = false; scene.add(G);
  const fig = new THREE.Group(); G.add(fig);
  const gold = '#f2c46d', ivory = '#fff3d6';
  const add = (m, ...ms) => { m.add(...ms); return ms[0]; };
  const glowMat = (color, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const sprite = (color, size, opacity = 1) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); return s; };

  // The robe: a lathe, seated wide, with gold ribs where its edges run.
  const profile = [[7.5, 0], [7, 1.4], [5.6, 3.6], [4.4, 6.5], [3.5, 9.5], [3.1, 12], [3.4, 14.5], [4.2, 16.2], [3.2, 17.2], [1.2, 17.8], [0, 17.9]].map(([r, y]) => new THREE.Vector2(r, y));
  const robeGeo = new THREE.LatheGeometry(profile, coarse ? 18 : 26);
  add(fig, new THREE.Mesh(robeGeo, new THREE.MeshLambertMaterial({ color: '#0b0805', emissive: '#1d1205' })));
  const ribs = add(fig, new THREE.LineSegments(new THREE.EdgesGeometry(robeGeo, 1), new THREE.LineBasicMaterial({ color: gold, transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false })));
  // A mantle of light at the shoulders, and the hem burning on the water.
  const mantle = add(fig, new THREE.Mesh(new THREE.TorusGeometry(4.1, .12, 8, 48), new THREE.MeshBasicMaterial({ color: gold }))); mantle.rotation.x = Math.PI / 2; mantle.position.y = 16.2;
  const hem = add(fig, new THREE.Mesh(new THREE.TorusGeometry(7.5, .16, 8, 64), new THREE.MeshBasicMaterial({ color: gold }))); hem.rotation.x = Math.PI / 2; hem.position.y = .1;
  // Head: dark, with a smooth gold mask whose eyes are shut until the second breath.
  const head = add(fig, new THREE.Group()); head.position.y = 19.4;
  add(head, new THREE.Mesh(new THREE.SphereGeometry(1.55, 20, 14), new THREE.MeshLambertMaterial({ color: '#0d0a07' })));
  add(head, new THREE.Mesh(new THREE.SphereGeometry(1.6, 24, 16, 0, Math.PI, .35, 1.9), new THREE.MeshLambertMaterial({ color: '#c99a3f', emissive: '#6b4a12', side: THREE.DoubleSide })));
  const hood = add(head, new THREE.Mesh(new THREE.SphereGeometry(2.1, 20, 14, Math.PI, Math.PI, 0, 2.1), new THREE.MeshLambertMaterial({ color: '#080604', emissive: '#140c03', side: THREE.DoubleSide }))); hood.position.z = -.1;
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const eyes = [-.52, .52].map(x => { const e = add(head, new THREE.Mesh(new THREE.BoxGeometry(.55, .14, .1), eyeMat)); e.position.set(x, .1, 1.52); e.scale.y = .08; return e; });
  const eyeGlow = add(head, sprite(ivory, 4, 0)); eyeGlow.position.set(0, .1, 1.7);
  // A crown of nine still flames.
  const flames = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9 - .5) * Math.PI * 1.1, f = add(head, new THREE.Mesh(new THREE.ConeGeometry(.16, 1.3 + (i === 4 ? .9 : Math.abs(i - 4) < 2 ? .4 : 0), 6), new THREE.MeshBasicMaterial({ color: i === 4 ? ivory : gold }))); f.position.set(Math.sin(a) * 1.35, 1.45 + Math.cos(a) * .2, Math.cos(a) * 1.0); f.rotation.z = -a * .25; flames.push(f); }
  // Halo: two wheels and a turning ring of still words behind the head.
  const halo = add(fig, new THREE.Group()); halo.position.set(0, 19.4, -2.6);
  add(halo, new THREE.Mesh(new THREE.TorusGeometry(7, .1, 8, 96), new THREE.MeshBasicMaterial({ color: gold })));
  add(halo, new THREE.Mesh(new THREE.TorusGeometry(5.1, .05, 6, 72), glowMat(ivory, .8)));
  const glyphRing = add(halo, new THREE.Group());
  const WORDS = ['道', '愛', '如', '實', '不', '二', '無', '為', '空', '念', '時', '忍'];
  WORDS.forEach((w, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.font = '700 46px serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = gold; g.shadowBlur = 10; g.fillStyle = '#ffe9b0'; g.fillText(w, 32, 34);
    const t = new THREE.CanvasTexture(c); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); const a = i / WORDS.length * TAU; s.position.set(Math.cos(a) * 6.05, Math.sin(a) * 6.05, 0); s.scale.set(1.3, 1.3, 1); glyphRing.add(s);
  });
  for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, sp = add(halo, new THREE.Mesh(new THREE.BoxGeometry(.06, 2.2, .06), glowMat(gold, .7))); sp.position.set(Math.cos(a) * 8.2, Math.sin(a) * 8.2, 0); sp.rotation.z = a - Math.PI / 2; }
  // Two open hands of light, held in a mudra before him.
  const hands = [-1, 1].map(side => { const h = add(fig, new THREE.Group()); h.position.set(side * 4.6, 10.5, 3.2); add(h, new THREE.Mesh(new THREE.CircleGeometry(1.3, 32), glowMat(gold, .35))); add(h, new THREE.Mesh(new THREE.TorusGeometry(1.3, .05, 6, 40), new THREE.MeshBasicMaterial({ color: ivory }))); add(h, sprite(gold, 5, .7)); return h; });
  // Thirteen threads: from his hands out to the rim of the water and up to the sky. He holds every one.
  const threadPts = [];
  for (let i = 0; i < 13; i++) { const a = i / 13 * TAU + .2, hx = (i % 2 ? 4.6 : -4.6); threadPts.push(hx, 10.5, 3.2, Math.cos(a) * R * .96, .4, Math.sin(a) * R * .96, 0, 26, -2.6, Math.cos(a) * 60, 220, Math.sin(a) * 60 - 2.6); }
  const threadIdx = []; for (let i = 0; i < 13; i++) threadIdx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3);
  const threadGeo = new THREE.BufferGeometry(); threadGeo.setAttribute('position', new THREE.Float32BufferAttribute(threadPts, 3));
  const threads = new THREE.LineSegments(threadGeo, new THREE.LineBasicMaterial({ color: gold, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false })); G.add(threads);
  const knots = []; for (let i = 0; i < 13; i++) { const k = sprite(gold, 2.2, .9); k.position.set(threadPts[i * 12 + 3], .6, threadPts[i * 12 + 5]); G.add(k); knots.push(k); }
  const crownLight = new THREE.PointLight(gold, 900, 90, 1.5); crownLight.position.set(0, 18, 6); G.add(crownLight);
  const halo2 = sprite(gold, 34, .35); halo2.position.set(0, 19.4, -3); fig.add(halo2);

  // The water arena: a rim of gold, a faint disc, thirteen spokes.
  const arena = new THREE.Group(); arena.position.copy(E); arena.visible = false; scene.add(arena);
  const rim = add(arena, new THREE.Mesh(new THREE.RingGeometry(R - .25, R + .25, 128), glowMat(gold, .9))); rim.rotation.x = -Math.PI / 2; rim.position.y = .06;
  const disc = add(arena, new THREE.Mesh(new THREE.CircleGeometry(R, 96), glowMat('#3a2408', .35))); disc.rotation.x = -Math.PI / 2; disc.position.y = .04;
  const rim2 = add(arena, new THREE.Mesh(new THREE.RingGeometry(R * .55 - .08, R * .55 + .08, 96), glowMat(ivory, .35))); rim2.rotation.x = -Math.PI / 2; rim2.position.y = .05;
  const wall = add(arena, new THREE.Mesh(new THREE.CylinderGeometry(R, R, 8, 96, 1, true), glowMat(gold, .07))); wall.position.y = 4;

  // His aura: a slow gold storm around the seat.
  const AN = coarse ? 260 : 520, aPos = new Float32Array(AN * 3), aCol = new Float32Array(AN * 3), aLife = new Float32Array(AN), aSeed = new Float32Array(AN);
  const AC = [gold, ivory, '#e9b9ce', '#c99a3f'].map(c => new THREE.Color(c));
  for (let i = 0; i < AN; i++) { aLife[i] = Math.random(); aSeed[i] = Math.random() * TAU; const c = AC[i % 4]; aCol.set([c.r, c.g, c.b], i * 3); }
  const aGeo = new THREE.BufferGeometry(); aGeo.setAttribute('position', new THREE.BufferAttribute(aPos, 3)); aGeo.setAttribute('color', new THREE.BufferAttribute(aCol, 3));
  const auraPts = new THREE.Points(aGeo, new THREE.PointsMaterial({ size: .7, map: glowTex, vertexColors: true, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false })); auraPts.frustumCulled = false; auraPts.visible = false; scene.add(auraPts);

  // ── His lasers. Prescience: gold pillars where you are about to be. The Golden Path: a beam sweeping the water.
  // The Eye of Years: a beam from the mask that follows you, slower than a sprint.
  const pillars = Array.from({ length: 14 }, () => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.4, 40), glowMat(gold, 0)); ring.rotation.x = -Math.PI / 2;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 80, 20, 1, true), glowMat(ivory, 0)); beam.position.y = 40;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 80, 10, 1, true), glowMat('#ffffff', 0)); core.position.y = 40;
    const g = new THREE.Group(); g.add(ring, beam, core); g.visible = false; scene.add(g); return { g, ring, beam, core, t: 0, tele: 1, live: false };
  });
  const sweeps = [0, 1].map(i => {
    const g = new THREE.Group(); g.position.copy(E); g.visible = false; scene.add(g);
    const y = i ? 3.3 : .9, beam = new THREE.Mesh(new THREE.BoxGeometry(1, .3, .3), glowMat(i ? '#ff2a3a' : gold, .95)); beam.scale.x = R + 2; beam.position.set((R + 2) / 2, y, 0); g.add(beam);
    const halo = new THREE.Mesh(new THREE.BoxGeometry(1, 1.1, 1.1), glowMat(i ? '#ff2a3a' : gold, .18)); halo.scale.x = R + 2; halo.position.copy(beam.position); g.add(halo);
    return { g, beam, halo, y, a: 0, v: 0, t: 0, dur: 0, live: false, tele: 0 };
  });
  const eyeBeam = new THREE.Group(); scene.add(eyeBeam); eyeBeam.visible = false;
  const eyeCore = new THREE.Mesh(new THREE.CylinderGeometry(.18, .18, 1, 10, 1, true), glowMat('#ffffff', 1)); eyeCore.geometry.translate(0, .5, 0); eyeCore.geometry.rotateX(Math.PI / 2);
  const eyeHalo = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 1, 16, 1, true), glowMat(gold, .3)); eyeHalo.geometry.translate(0, .5, 0); eyeHalo.geometry.rotateX(Math.PI / 2);
  const eyeSpot = sprite(ivory, 6, .9); eyeBeam.add(eyeCore, eyeHalo); scene.add(eyeSpot); eyeSpot.visible = false;
  const eye = { live: false, t: 0, charge: .9, dur: 2.4, aim: new THREE.Vector3(), speed: 8.5 };

  // Sparks where light meets light.
  const SN = 90, sPos = new Float32Array(SN * 3), sVel = new Float32Array(SN * 3), sLife = new Float32Array(SN);
  const sGeo = new THREE.BufferGeometry(); sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const sparks = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: .7, map: glowTex, color: '#ffe2b0', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); sparks.frustumCulled = false; scene.add(sparks);
  let sI = 0; const burst = (x, y, z, n = 24, sp = 14) => { for (let k = 0; k < n; k++) { const i = sI++ % SN, a = Math.random() * TAU, b = Math.random() * Math.PI - Math.PI / 2; sPos.set([x, y, z], i * 3); sVel.set([Math.cos(a) * Math.cos(b) * sp, Math.sin(b) * sp + 4, Math.sin(a) * Math.cos(b) * sp], i * 3); sLife[i] = .5 + Math.random() * .4; } };

  // ── State.
  const D = { state: 'idle', hp: 1, hearts: 3, t: 0, invuln: 0, next: 0, queue: [], phase: 1, rise: 0, skyK: 0, flash: 0, won: false, target: null };
  // A target the shared aura arts can hit: the seat is a tall column, so it meets any height they fly at.
  D.target = { x: E.x / S, y: E.z / S, radius: 3.2 / S, get altitude() { return me.y + 1.2; }, until: 0, hits: 0, emperor: true };
  const fog0 = scene.fog.color.clone(), bg0 = (scene.background || new THREE.Color('#010103')).clone(), FOG_D = new THREE.Color('#1c1003'), BG_D = new THREE.Color('#0a0502');
  const hud = $('#duel-hud'), bar = $('#duel-bar b'), heartsEl = $('#duel-hearts'), endEl = $('#duel-end'), flashEl = $('#duel-flash'), titleEl = $('#duel-title');

  function renderHud() {
    bar.style.width = (D.hp * 100).toFixed(1) + '%';
    heartsEl.innerHTML = [0, 1, 2].map(i => `<i class="${i < D.hearts ? 'on' : ''}"></i>`).join('');
    hud.dataset.phase = D.phase;
  }
  function start() {
    if (D.state === 'intro' || D.state === 'fight') return;
    D.state = 'intro'; D.t = 0; D.hp = 1; D.hearts = 3; D.phase = 1; D.rise = 0; D.queue = []; D.next = 1.2; D.invuln = 0; D.won = false;
    for (const p of pillars) { p.live = false; p.g.visible = false; } for (const s of sweeps) { s.live = false; s.g.visible = false; } eye.live = false; eyeBeam.visible = eyeSpot.visible = false;
    eyes.forEach(e => (e.scale.y = .08)); eyeGlow.material.opacity = 0; fig.rotation.x = 0; ribs.material.color.set(gold);
    // She arrives on the water at the rim, facing the seat.
    const a = Math.atan2(me.z - E.z, me.x - E.x) || Math.PI / 2;
    me.x = E.x + Math.cos(a) * R * .72; me.z = E.z + Math.sin(a) * R * .72; me.y = 0; me.vy = 0; me.yaw = Math.atan2(E.x - me.x, E.z - me.z);
    G.visible = arena.visible = auraPts.visible = true; G.position.y = -24; endEl.hidden = true; hud.hidden = false; renderHud();
    document.body.classList.add('duel'); $('#toast')?.classList.remove('on');
    titleEl.classList.remove('on'); void titleEl.offsetWidth; titleEl.classList.add('on');
    ctx.note(55, 2.4, 'sawtooth', .05); ctx.note(82.4, 2.4, 'triangle', .05, .3); ctx.note(110, 2.6, 'sine', .05, .9); ctx.note(164.8, 2.2, 'sine', .04, 1.6); ctx.buzz([60, 80, 60, 80, 200]);
  }
  function stop() {
    D.state = 'idle'; G.visible = arena.visible = auraPts.visible = false; hud.hidden = true; endEl.hidden = true; document.body.classList.remove('duel');
    for (const p of pillars) p.g.visible = false; for (const s of sweeps) s.g.visible = false; eyeBeam.visible = eyeSpot.visible = false;
    titleEl.classList.remove('on');
  }
  const active = () => D.state === 'intro' || D.state === 'fight' || D.state === 'won' || D.state === 'lost';
  const fighting = () => D.state === 'fight';

  // ── Attacks.
  function prescience(n, tele) {
    const vx = Math.sin(me.yaw) * me.speed, vz = Math.cos(me.yaw) * me.speed;
    for (let k = 0; k < n; k++) {
      const p = pillars.find(q => !q.live); if (!p) break;
      let x, z;
      if (k === 0) { x = me.x + vx * tele * .9; z = me.z + vz * tele * .9; } else if (k === 1) { x = me.x; z = me.z; }
      else { const a = Math.random() * TAU, r = Math.random() * (R - 2); x = E.x + Math.cos(a) * r; z = E.z + Math.sin(a) * r; }
      const d = Math.hypot(x - E.x, z - E.z); if (d > R - 1.5) { x = E.x + (x - E.x) * (R - 1.5) / d; z = E.z + (z - E.z) * (R - 1.5) / d; }
      p.g.position.set(x, .08, z); p.t = 0; p.tele = tele + k * .06; p.live = true; p.g.visible = true; p.hitDone = false;
    }
    ctx.note(659, .5, 'sine', .025); ctx.note(988, .6, 'sine', .02, .1);
  }
  function sweep(both, speed) {
    const a0 = Math.atan2(me.z - E.z, me.x - E.x) + Math.PI * (.6 + Math.random() * .4) * (Math.random() < .5 ? 1 : -1);
    sweeps.forEach((s, i) => { if (i && !both) return; s.live = true; s.g.visible = true; s.t = 0; s.tele = .9; s.dur = 3.4 / speed; s.a = a0 + (i ? Math.PI : 0); s.v = (i ? -1 : 1) * TAU / s.dur; s.g.rotation.y = -s.a; });
    ctx.note(98, 1.2, 'sawtooth', .03);
  }
  function eyeOfYears(dur) {
    eye.live = true; eye.t = 0; eye.dur = dur; eye.aim.set(me.x + (Math.random() - .5) * 8, 0, me.z + (Math.random() - .5) * 8); eyeBeam.visible = eyeSpot.visible = true;
    ctx.note(1318, .9, 'sine', .02); ctx.note(130.8, 2, 'sawtooth', .03, .8);
  }
  function plan() {
    const P = D.phase;
    if (P === 1) return [() => prescience(5, 1.15), 1.9, () => sweep(false, 1), 4.6, () => prescience(6, 1.05), 1.8, () => sweep(false, 1.1), 4.4];
    if (P === 2) return [() => prescience(7, 1), 1.6, () => sweep(true, 1.05), 4.4, () => eyeOfYears(2.6), 3.8, () => prescience(8, .95), 1.6];
    return [() => { eyeOfYears(3.2); prescience(6, .9); }, 4.2, () => sweep(true, 1.3), 3.6, () => prescience(10, .85), 1.5, () => { prescience(5, .8); sweep(false, 1.5); }, 3.4];
  }
  function hurt(src, x, z) {
    if (D.invuln > 0 || ctx.dashing() || D.state !== 'fight') { if (D.state === 'fight' && Math.hypot(me.x - x, me.z - z) < 4.5) ctx.gainAse(4); return; }
    D.hearts--; D.invuln = 1.5; renderHud();
    const a = Math.atan2(me.z - z, me.x - x); ctx.knock(Math.cos(a) * 9, Math.sin(a) * 9); me.vy = 9;
    flashEl.classList.remove('on'); void flashEl.offsetWidth; flashEl.classList.add('on');
    ctx.setAse(Math.max(0, ctx.getAse() - 15)); ctx.hitstop(.1); ctx.buzz([40, 30, 60]); ctx.note(73.4, .5, 'square', .05); burst(me.x, me.y + 1, me.z, 20, 10);
    if (D.hearts <= 0) end(false);
  }
  function end(won) {
    D.state = won ? 'won' : 'lost'; D.t = 0; D.won = won;
    for (const p of pillars) { p.live = false; p.g.visible = false; } for (const s of sweeps) { s.live = false; s.g.visible = false; } eye.live = false; eyeBeam.visible = eyeSpot.visible = false;
    endEl.querySelector('small').textContent = won ? 'NEN BATTLE · 念戦 · THE HOLD IS BROKEN' : 'NEN BATTLE · 念戦 · THE WHEEL TURNS';
    endEl.querySelector('h2').textContent = won ? 'You stepped off his road.' : 'He saw this road.';
    endEl.querySelector('p').textContent = won ? '“Good. Every road I saw, you were walking mine. This one is yours. Keep the thread; I was only holding it until you came.” — Ọba Ayérayé' : '“I have seen this road ten thousand times. Walk it again, and walk it differently.” — Ọba Ayérayé';
    setTimeout(() => { if (D.state === 'won' || D.state === 'lost') endEl.hidden = false; }, won ? 3600 : 1400);
    if (won) { ctx.hitstop(.35); ctx.cutIn('NEN BATTLE · 念戦', 'THE HOLD IS BROKEN', 'Red light through the gold. Thirteen threads let go.', '#ff2a3a'); ctx.onWin(); burst(E.x, 12, E.z, 80, 26); ctx.note(392, 1.2, 'triangle', .05); ctx.note(523, 1.4, 'triangle', .05, .15); ctx.note(784, 1.8, 'sine', .05, .3); ctx.note(1046, 2.4, 'sine', .04, .5); ctx.buzz([30, 40, 30, 40, 30, 40, 300]); }
    else { ctx.note(110, 1.6, 'sine', .05); ctx.note(82.4, 2, 'sine', .04, .4); }
  }
  // Her moves land on his hold here. Returns true when it hit.
  function strike(kind, a, b) {
    if (D.state !== 'fight') return false;
    let hit;
    if (a && b) { // a segment: a dash or a beam
      const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz || 1, t = clamp(((E.x - a.x) * dx + (E.z - a.z) * dz) / L2, 0, 1);
      hit = Math.hypot(a.x + dx * t - E.x, a.z + dz * t - E.z) < (kind === 'step' ? 4.2 : 4.6);
    } else hit = true;
    if (!hit) return false;
    const dmg = STRIKES[kind] ?? .02; D.hp = Math.max(0, D.hp - dmg); renderHud();
    const hx = E.x + (me.x - E.x) * .25, hz = E.z + (me.z - E.z) * .25; burst(hx, clamp(me.y + 1.5, 1, 18), hz, kind.startsWith('red') ? 40 : 18, kind.startsWith('red') ? 22 : 12);
    ctx.wave(E.x, 0, E.z, kind.startsWith('red') ? '#ff2a3a' : '#fff3c4', kind.startsWith('red') ? 26 : 16); ctx.hitstop(kind.startsWith('red') ? .09 : .03);
    fig.rotation.x = -.05; ribs.material.color.set(kind.startsWith('red') ? '#ff6a6a' : ivory);
    const P = D.hp > .66 ? 1 : D.hp > .33 ? 2 : 3;
    if (P !== D.phase) {
      D.phase = P; D.queue = []; D.next = 1.6; renderHud(); ctx.hitstop(.22);
      if (P === 2) ctx.cutIn('ỌBA AYÉRAYÉ · SECOND BREATH', 'THE EYES OPEN', 'He has seen you. He keeps looking.', '#f2c46d');
      else ctx.cutIn('ỌBA AYÉRAYÉ · THIRD BREATH', 'EVERY THREAD AT ONCE', 'The sky goes gold. Run your own road.', '#ff2a3a');
      ctx.note(55, 1.8, 'sawtooth', .05); ctx.buzz([80, 40, 120]);
    }
    if (D.hp <= 0) end(true);
    return true;
  }

  function update(dt) {
    if (!active()) return;
    D.t += dt; D.invuln = Math.max(0, D.invuln - dt);
    if (D.state === 'intro') { D.rise = Math.min(1, D.t / 2.8); if (D.t > 3.4) { D.state = 'fight'; D.t = 0; ctx.say('Ọba Ayérayé', gold, 'Come, then. Show me a road I have not seen.', 3600); } }
    // Keep her in the ring, and out of the seat unless she is passing through on a dash.
    const dx = me.x - E.x, dz = me.z - E.z, d = Math.hypot(dx, dz) || 1;
    if (d > R - .6) { me.x = E.x + dx / d * (R - .6); me.z = E.z + dz / d * (R - .6); }
    if (d < 3.4 && !ctx.dashing() && me.y < 17) { me.x = E.x + dx / d * 3.4; me.z = E.z + dz / d * 3.4; }
    if (D.state !== 'fight') return;
    ctx.gainAse(dt * (D.phase === 3 ? 7 : 5));
    // The plan of the current breath, looped.
    D.next -= dt;
    if (D.next <= 0) { if (!D.queue.length) D.queue = plan(); const fn = D.queue.shift(), wait = D.queue.shift(); fn(); D.next = wait; }
    for (const p of pillars) if (p.live) {
      p.t += dt;
      if (p.t >= p.tele && !p.hitDone) { p.hitDone = true; ctx.wave(p.g.position.x, 0, p.g.position.z, gold, 7); if (Math.hypot(me.x - p.g.position.x, me.z - p.g.position.z) < 2.5 && me.y < 40) hurt('pillar', p.g.position.x, p.g.position.z); else if (Math.hypot(me.x - p.g.position.x, me.z - p.g.position.z) < 5) ctx.gainAse(6); }
      if (p.t > p.tele + .45) { p.live = false; p.g.visible = false; }
    }
    for (const s of sweeps) if (s.live) {
      s.t += dt;
      if (s.t > s.tele) {
        s.a += s.v * dt; s.g.rotation.y = -s.a;
        const pa = Math.atan2(me.z - E.z, me.x - E.x), pd = Math.hypot(me.x - E.x, me.z - E.z), within = Math.abs(angDiff(pa, s.a)) < Math.max(.04, .5 / pd) + Math.abs(s.v) * dt * .5;
        const vertical = s.y < 2 ? me.y < s.y + .2 : (me.y + 2 > s.y - .2 && me.y < s.y + .2);
        if (within && vertical) hurt('sweep', E.x, E.z);
        if (s.t > s.tele + s.dur) { s.live = false; s.g.visible = false; }
      }
    }
    if (eye.live) {
      eye.t += dt;
      const tx = me.x - eye.aim.x, tz = me.z - eye.aim.z, td = Math.hypot(tx, tz), sp = (eye.t < eye.charge ? 14 : eye.speed + (D.phase === 3 ? 2 : 0)) * dt;
      if (td > 1e-3) { eye.aim.x += tx / td * Math.min(td, sp); eye.aim.z += tz / td * Math.min(td, sp); }
      if (eye.t > eye.charge && Math.hypot(me.x - eye.aim.x, me.z - eye.aim.z) < 1.4 && me.y < 3) hurt('eye', eye.aim.x, eye.aim.z);
      if (eye.t > eye.charge + eye.dur) { eye.live = false; eyeBeam.visible = eyeSpot.visible = false; }
    }
  }

  const tmp = new THREE.Vector3(), headW = new THREE.Vector3();
  function animate(dt, clock) {
    // Sparks always settle, even after he is gone.
    for (let i = 0; i < SN; i++) { if (sLife[i] > 0) { sLife[i] -= dt; sVel[i * 3 + 1] -= 20 * dt; for (let k = 0; k < 3; k++) sPos[i * 3 + k] += sVel[i * 3 + k] * dt; if (sLife[i] <= 0) sPos[i * 3 + 1] = -99; } }
    sGeo.attributes.position.needsUpdate = true;
    const on = active(); D.skyK = lerp(D.skyK, on ? (D.phase === 3 && D.state === 'fight' ? 1 : .7) : 0, Math.min(1, dt * 1.5));
    scene.fog.color.copy(fog0).lerp(D.phase === 3 && on ? new THREE.Color('#2a0a06') : FOG_D, D.skyK); scene.background?.copy(bg0).lerp(BG_D, D.skyK);
    if (!on) return;
    const ph = reduced ? 0 : clock;
    // Rising from under the water, then seated, breathing very slowly.
    G.position.y = D.state === 'intro' ? lerp(-24, 0, 1 - Math.pow(1 - D.rise, 3)) : D.state === 'won' ? lerp(G.position.y, -.6, dt) : Math.sin(ph * .6) * .25;
    G.rotation.y = lerp(G.rotation.y, Math.atan2(me.x - E.x, me.z - E.z), Math.min(1, dt * .8));
    fig.rotation.x = lerp(fig.rotation.x, D.state === 'won' ? .32 : 0, Math.min(1, dt * (D.state === 'won' ? .8 : 6)));
    ribs.material.color.lerp(new THREE.Color(D.state === 'won' ? ivory : gold), Math.min(1, dt * 3)); ribs.material.opacity = .45 + Math.sin(ph * 2) * .1 + (D.phase - 1) * .12;
    const open = D.state === 'won' ? .08 : D.phase >= 2 || eye.live ? 1 : .08; eyes.forEach(e => (e.scale.y = lerp(e.scale.y, open, Math.min(1, dt * 4)))); eyeGlow.material.opacity = lerp(eyeGlow.material.opacity, open > .5 ? .9 : 0, Math.min(1, dt * 3));
    glyphRing.rotation.z = ph * .12; halo.rotation.z = -ph * .03; flames.forEach((f, i) => (f.scale.y = 1 + Math.sin(ph * 1.3 + i) * .06));
    hands.forEach((h, i) => { h.rotation.z = ph * (i ? .5 : -.5); h.position.y = 10.5 + Math.sin(ph * .8 + i * 2) * .4; });
    threads.material.opacity = D.state === 'won' ? Math.max(0, threads.material.opacity - dt * .25) : .35 + Math.sin(ph * 1.7) * .1;
    knots.forEach((k, i) => { k.material.opacity = D.state === 'won' ? Math.max(0, .9 - D.t * .3) : .6 + Math.sin(ph * 3 + i) * .3; if (D.state === 'won') k.position.y += dt * (4 + i * .3); });
    crownLight.intensity = (600 + Math.sin(ph * 2) * 120 + D.phase * 200) * (crownLight.userData.postScale ?? 1); halo2.material.opacity = .25 + D.phase * .08;
    rim.material.opacity = .7 + Math.sin(ph * 3) * .2; wall.material.opacity = .05 + (D.invuln > 0 ? .05 : 0);
    // Aura storm.
    const lvl = D.phase * .4 + .6;
    for (let i = 0; i < AN; i++) {
      aLife[i] += dt * (.12 + lvl * .06); if (aLife[i] > 1) { aLife[i] -= 1; aSeed[i] = Math.random() * TAU; }
      const l = aLife[i], a = aSeed[i] + l * 2.4 * (i % 2 ? 1 : -1), r = (i % 3 ? 8 : 5) + Math.sin(l * 9 + i) * 1.2;
      aPos[i * 3] = E.x + Math.cos(a) * r; aPos[i * 3 + 1] = G.position.y + l * 30; aPos[i * 3 + 2] = E.z + Math.sin(a) * r;
    }
    aGeo.attributes.position.needsUpdate = true;
    // The lasers' looks.
    for (const p of pillars) if (p.live) {
      const k = p.t / p.tele, fire = p.t >= p.tele, ft = p.t - p.tele;
      p.ring.material.opacity = fire ? Math.max(0, 1 - ft / .45) : .3 + k * .7; p.ring.scale.setScalar(fire ? 1 + ft * 2 : 1.6 - k * .6);
      p.beam.material.opacity = fire ? .55 * Math.max(0, 1 - ft / .45) : k > .7 ? .05 : 0; p.core.material.opacity = fire ? Math.max(0, 1 - ft / .35) : 0;
      p.beam.scale.x = p.beam.scale.z = fire ? 1 + ft * 1.5 : .3;
    }
    for (const s of sweeps) if (s.live) { const tele = s.t < s.tele; s.beam.material.opacity = tele ? .15 + Math.sin(s.t * 30) * .1 : .95; s.halo.material.opacity = tele ? .04 : .2 + Math.sin(ph * 40) * .05; }
    if (eye.live) {
      head.getWorldPosition(headW); headW.y += .1; tmp.set(eye.aim.x, .1, eye.aim.z);
      const len = headW.distanceTo(tmp); eyeBeam.position.copy(headW); eyeBeam.lookAt(tmp); eyeBeam.scale.set(1, 1, len);
      const firing = eye.t > eye.charge; eyeCore.material.opacity = firing ? 1 : .25 + Math.sin(eye.t * 40) * .15; eyeHalo.material.opacity = firing ? .3 : 0; eyeCore.scale.x = eyeCore.scale.y = firing ? 1 : .25;
      eyeSpot.position.set(eye.aim.x, .5, eye.aim.z); eyeSpot.scale.setScalar(firing ? 7 + Math.sin(ph * 30) : 3);
    }
  }
  // Where her laser goes when the duel is on: his heart of light.
  const laserTarget = () => (D.state === 'fight' ? new THREE.Vector3(E.x, clamp(me.y + 7, 8, 14), E.z) : null);
  // The camera: low and behind her, the seat filling the sky; an orbit while he rises.
  function camera(cam, camPos, target, dt) {
    if (!active()) return false;
    if (D.state === 'intro') {
      const a = Math.atan2(me.z - E.z, me.x - E.x) + (1 - D.rise) * 1.4;
      camPos.set(E.x + Math.cos(a) * (R - 2), 3 + D.rise * 5, E.z + Math.sin(a) * (R - 2)); target.set(E.x, G.position.y + 15, E.z); return 'cine';
    }
    const want = Math.atan2(me.x - E.x, me.z - E.z); cam.yaw += angDiff(want, cam.yaw) * Math.min(1, dt * 2.5); cam.pitch = lerp(cam.pitch, .1, Math.min(1, dt * 2));
    target.y += innerWidth < innerHeight ? 5.5 : 3.6; return 'lock';
  }
  return { group: G, E, get R() { return R; }, D, start, stop, update, animate, strike, laserTarget, camera, active, fighting, renderHud };
}
