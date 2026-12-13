// Baal · the shadow on the roofs (Baracus, Dec 12). Ben: "pull out Baal … befuddle that first … then
// convert it into an aka". An original figure: a tall drift of black cloth made of the light the city
// hides, with a cold violet rim and two pale ember eyes. Not a demon design, no religious iconography.
// Shadow and light are not two (不二): befuddle it with three flash steps from different sides, then
// answer it with Red Light, and it unravels into red light that pours into you.
// Rules are pure functions (tested in Node); createBaal draws it.

export const BAAL_RULES = Object.freeze({
  sides: 3,            // flash steps must end on three different sides of Baal…
  sideRadius: 8,       // …each within 8 m of it…
  befuddleWindow: 4,   // …all inside 4 seconds.
  convertWindow: 3,    // Then Red Light must pass through it within 3 seconds.
  convertRadius: 2.6,  // How close the red line must pass (metres).
  reward: 40,          // Àṣẹ poured back into you.
  touchRadius: 1.6,    // Closer than this, Baal pushes you gently away. No damage.
});

export function freshBaal() { return { mode: 'drift', steps: [], until: 0 }; }

// Which side of Baal a point is on: four quadrants around it, 0..3.
export function baalSide(baal, p) {
  const a = Math.atan2(p.x - baal.x, p.z - baal.z);
  return ((Math.round(a / (Math.PI / 2)) % 4) + 4) % 4;
}

const segDistance = (a, b, p) => {
  const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz;
  const t = L2 ? Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / L2)) : 0;
  return Math.hypot(a.x + dx * t - p.x, a.z + dz * t - p.z);
};

// event: {type:'tick', t} | {type:'step', t, at:{x,z}} | {type:'red', t, from:{x,z}, to:{x,z}}; baal: {x,z}.
// Returns {state, change} where change is null, 'befuddled', 'recovered' or 'converted'.
export function baalStep(state, event, baal) {
  const R = BAAL_RULES;
  if (!state || state.mode === 'converted' || !event || !Number.isFinite(event.t)) return { state, change: null };
  const t = event.t;
  if (state.mode === 'befuddled' && t > state.until) { const r = baalStep(freshBaal(), event, baal); return { state: r.state, change: r.change || 'recovered' }; }
  if (event.type === 'step' && state.mode === 'drift' && event.at) {
    if (Math.hypot(event.at.x - baal.x, event.at.z - baal.z) > R.sideRadius) return { state, change: null };
    const steps = [...state.steps.filter(s => t - s.t <= R.befuddleWindow), { t, side: baalSide(baal, event.at) }];
    if (new Set(steps.map(s => s.side)).size >= R.sides) return { state: { mode: 'befuddled', steps: [], until: t + R.convertWindow }, change: 'befuddled' };
    return { state: { ...state, steps }, change: null };
  }
  if (event.type === 'red' && state.mode === 'befuddled' && event.from && event.to && segDistance(event.from, event.to, baal) <= R.convertRadius)
    return { state: { mode: 'converted', steps: [], until: 0 }, change: 'converted' };
  if (event.type === 'tick' && state.mode === 'drift' && state.steps.length && t - state.steps[0].t > R.befuddleWindow)
    return { state: { ...state, steps: state.steps.filter(s => t - s.t <= R.befuddleWindow) }, change: null };
  return { state, change: null };
}

export function createBaal({ THREE, scene, x, y, z, reduced = false }) {
  const G = new THREE.Group(); G.name = 'Baal'; G.position.set(x, y, z); G.scale.setScalar(1.8); scene.add(G);
  const home = { x, z };
  const cloth = new THREE.MeshBasicMaterial({ color: '#040308' });
  const rim = new THREE.MeshBasicMaterial({ color: '#7a4cff', transparent: true, opacity: .55, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false });
  const prof = [[0, 0], [.75, 0], [.62, .6], [.48, 1.5], [.42, 2.3], [.5, 2.75], [.38, 3.15], [.18, 3.4], [0, 3.45]].map(([r, h]) => new THREE.Vector2(r, h));
  const body = new THREE.Mesh(new THREE.LatheGeometry(prof, 18), cloth); G.add(body);
  const halo = new THREE.Mesh(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(v.x * 1.08 + .02, v.y * 1.01)), 18), rim); G.add(halo);
  // Loose cloth: six tatters that hang from the shoulders and move like smoke.
  const tatters = Array.from({ length: 6 }, (_, i) => {
    const a = i / 6 * Math.PI * 2, p = new THREE.Mesh(new THREE.PlaneGeometry(.34, 1.6), new THREE.MeshBasicMaterial({ color: '#07050d', side: THREE.DoubleSide }));
    p.geometry.translate(0, -.8, 0); p.position.set(Math.sin(a) * .46, 2.6, Math.cos(a) * .46); p.rotation.y = a; G.add(p); return p;
  });
  // Eyes: pale embers; when befuddled they become turning spirals.
  const emberMat = new THREE.MeshBasicMaterial({ color: '#ffd9a8' });
  const eyes = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.055, 8, 6), emberMat); e.position.set(s * .12, 3.05, .36); G.add(e); return e; });
  const spirals = [-1, 1].map(s => { const sp = new THREE.Mesh(new THREE.TorusGeometry(.07, .012, 4, 18, Math.PI * 1.7), emberMat); sp.position.set(s * .12, 3.05, .37); sp.visible = false; G.add(sp); return sp; });
  // Beacon (Ben, 2026-12-12: "no Baal?"): it stands taller now (about 6 m) and a thin violet shaft of light
  // rises from it, fading upward, so it reads from the far end of the street. It goes when Baal does.
  const bc = document.createElement('canvas'); bc.width = 4; bc.height = 128; const bg = bc.getContext('2d'), grad = bg.createLinearGradient(0, 128, 0, 0);
  grad.addColorStop(0, 'rgba(155,107,255,.9)'); grad.addColorStop(.35, 'rgba(255,42,61,.35)'); grad.addColorStop(1, 'rgba(155,107,255,0)'); bg.fillStyle = grad; bg.fillRect(0, 0, 4, 128);
  const beaconMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(bc), transparent: true, opacity: .75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(.55, .9, 46, 12, 1, true), beaconMat); beacon.position.y = 26.6; G.add(beacon); // starts above its head, so the black body stays black inside the light
  // Ground seal: an adire-style ring under Baal (indigo cloth, resist dots and stitched lines in violet and
  // gold), our own pattern, so the shadow stands on Yorùbá cloth in a city of neon. It turns slowly.
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sg = sc.getContext('2d');
  sg.translate(128, 128); sg.strokeStyle = 'rgba(155,107,255,.95)'; sg.lineWidth = 5; sg.beginPath(); sg.arc(0, 0, 118, 0, Math.PI * 2); sg.stroke();
  sg.lineWidth = 2; sg.beginPath(); sg.arc(0, 0, 96, 0, Math.PI * 2); sg.stroke(); sg.beginPath(); sg.arc(0, 0, 60, 0, Math.PI * 2); sg.stroke();
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; sg.fillStyle = i % 2 ? 'rgba(242,196,109,.95)' : 'rgba(155,107,255,.95)'; sg.beginPath(); sg.arc(Math.cos(a) * 107, Math.sin(a) * 107, i % 2 ? 4 : 6, 0, Math.PI * 2); sg.fill(); }
  sg.strokeStyle = 'rgba(242,196,109,.8)'; sg.lineWidth = 2;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; sg.beginPath(); sg.moveTo(Math.cos(a) * 64, Math.sin(a) * 64); sg.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); sg.stroke(); }
  const seal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  seal.rotation.x = -Math.PI / 2; seal.position.y = .04; G.add(seal);
  const rimHome = new THREE.Color('#7a4cff'), rimDazed = new THREE.Color('#ff7ad9'), rimRed = new THREE.Color('#ff2a3a');
  let face = 0, mode = 'drift', fade = 1, spin = 0;
  return {
    group: G,
    get position() { return G.position; },
    setMode(m) { mode = m; },
    update(dt, clock, me) {
      if (!G.visible) return;
      const t = reduced ? 0 : clock;
      for (let i = 0; i < tatters.length; i++) tatters[i].rotation.x = Math.sin(t * 1.6 + i * 1.3) * (mode === 'befuddled' ? .55 : .22);
      if (mode === 'converted') {
        fade = Math.max(0, fade - dt / .6); G.scale.setScalar((.3 + fade * .7) * 1.8); beaconMat.opacity = fade * .75; rim.color.copy(rimRed); rim.opacity = fade * .9;
        if (fade <= 0) G.visible = false; return;
      }
      const dazed = mode === 'befuddled';
      seal.rotation.z = reduced ? 0 : -t * (dazed ? 1.6 : .25);
      eyes.forEach(e => { e.visible = !dazed; }); spirals.forEach((s, i) => { s.visible = dazed; s.rotation.z = reduced ? 0 : t * (i ? -9 : 9); });
      rim.color.copy(dazed ? rimDazed : rimHome); rim.opacity = dazed ? .8 : .45 + (reduced ? 0 : Math.sin(t * 1.3) * .1); beaconMat.opacity = me && Math.hypot(me.x - G.position.x, me.z - G.position.z) < 8 ? .2 : .75;
      if (dazed) { if (!reduced) { spin += dt * 5; G.rotation.y = face + Math.sin(spin) * .9; G.rotation.z = Math.sin(spin * 1.7) * .12; } return; }
      G.rotation.z = 0;
      if (!me) return;
      // Drift: turn toward you and follow slowly, but never leave its own roof.
      const dx = me.x - G.position.x, dz = me.z - G.position.z, d = Math.hypot(dx, dz);
      if (d < 34) {
        let da = Math.atan2(dx, dz) - face; da = Math.atan2(Math.sin(da), Math.cos(da)); face += Math.sign(da) * Math.min(Math.abs(da), dt * 1.2); G.rotation.y = face;
        if (d > 2.4) { const k = Math.min(1, dt * .35); const nx = G.position.x + dx * k * .25, nz = G.position.z + dz * k * .25; if (Math.hypot(nx - home.x, nz - home.z) < 6) G.position.set(nx, G.position.y, nz); }
      }
      G.position.y = (G.userData.floor ?? G.position.y) + (reduced ? 0 : Math.sin(t * .9) * .08);
    },
  };
}
