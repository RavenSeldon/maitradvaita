// Operation Crystal Fidelity · Stillpoint Cyber Dojo 3D Rooftop Sanctuary.
// Monumental Cyberafrofuturist + Buddhist rooftop architecture:
// stepped obsidian corner parapets (preserving the 4 open cardinal seams),
// 4 corner bronze-and-obsidian lantern monoliths with motivated warm amber braziers,
// and a ceremonial north Stillpoint Gate silhouetted against the black starfield.
// 100% original procedural Three.js geometry; zero external runtime assets.

import { CRYSTAL_PALETTE } from './crystal-materials.js';

export function createDojoSanctuary(THREE) {
  const group = new THREE.Group();
  group.name = 'Stillpoint Cyber Dojo sanctuary';

  const pbr = (opts) => {
    const m = new THREE.MeshStandardMaterial(opts);
    m.userData.ink = true;
    return m;
  };

  const obsidian = pbr({ color: '#14151e', roughness: 0.72, metalness: 0.14 });
  const stone = pbr({ color: '#222430', roughness: 0.82, metalness: 0.08 });
  const bronze = pbr({ color: '#785e3a', roughness: 0.34, metalness: 0.82 });
  const crimsonLacquer = pbr({ color: '#8f1b30', roughness: 0.32, metalness: 0.25, emissive: '#29050c', emissiveIntensity: 0.4 });
  const amberCore = new THREE.MeshBasicMaterial({ color: '#f5c782', toneMapped: false });
  const crimsonGlow = new THREE.MeshBasicMaterial({ color: '#d9364f', toneMapped: false });

  const box = (parent, geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    m.userData.ink = true;
    parent.add(m);
    return m;
  };

  // ── 1. Four Corner Lantern-Monoliths (at 45°, framing the 7.1m court without blocking the 4 cardinal seams)
  const cornerDist = 7.45;
  const plinthGeo = new THREE.BoxGeometry(0.92, 0.36, 0.92);
  const shaftGeo = new THREE.BoxGeometry(0.42, 2.35, 0.42);
  const ribGeo = new THREE.BoxGeometry(0.48, 0.06, 0.48);
  const lanternGeo = new THREE.BoxGeometry(0.28, 0.56, 0.28);
  const capGeo = new THREE.BoxGeometry(0.76, 0.10, 0.76);
  const finialGeo = new THREE.OctahedronGeometry(0.14, 0);

  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * (Math.PI / 2);
    const px = Math.cos(a) * cornerDist;
    const pz = Math.sin(a) * cornerDist;
    const pillar = new THREE.Group();
    pillar.position.set(px, 0, pz);
    pillar.rotation.y = -a + Math.PI / 4;

    box(pillar, plinthGeo, obsidian, 0, 0.18, 0);
    box(pillar, shaftGeo, stone, 0, 1.48, 0);
    // Horizontal bronze collar ribs
    box(pillar, ribGeo, bronze, 0, 0.65, 0);
    box(pillar, ribGeo, bronze, 0, 1.95, 0);
    // Warm recessed amber brazier core + crimson lacquer frame
    box(pillar, lanternGeo, amberCore, 0, 2.86, 0);
    for (const sx of [-0.16, 0.16]) {
      for (const sz of [-0.16, 0.16]) {
        box(pillar, new THREE.BoxGeometry(0.05, 0.60, 0.05), bronze, sx, 2.86, sz);
      }
    }
    // Stepped cantilevered cap & crimson-bronze finial
    box(pillar, capGeo, obsidian, 0, 3.22, 0);
    box(pillar, new THREE.BoxGeometry(0.84, 0.05, 0.84), crimsonLacquer, 0, 3.30, 0);
    box(pillar, finialGeo, bronze, 0, 3.48, 0);

    group.add(pillar);
  }

  // ── 2. Low Stepped Obsidian Corner Parapets (framing the court corners while keeping all 4 cardinal seams open)
  const wallLen = 3.2;
  const wallGeo = new THREE.BoxGeometry(wallLen, 0.42, 0.28);
  const copingGeo = new THREE.BoxGeometry(wallLen + 0.08, 0.06, 0.34);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * (Math.PI / 2);
    const r = 7.75;
    const wx = Math.cos(a) * r;
    const wz = Math.sin(a) * r;
    const seg = new THREE.Group();
    seg.position.set(wx, 0, wz);
    seg.rotation.y = -a + Math.PI / 2;
    box(seg, wallGeo, obsidian, 0, 0.21, 0);
    box(seg, copingGeo, bronze, 0, 0.45, 0);
    group.add(seg);
  }

  // ── 3. Ceremonial North Stillpoint Gate (Torii-meets-Cyberwakanda obsidian & crimson arch)
  const gate = new THREE.Group();
  gate.position.set(0, 0, -7.85);
  const colGeo = new THREE.CylinderGeometry(0.16, 0.22, 4.6, 12);
  for (const side of [-1, 1]) {
    box(gate, new THREE.BoxGeometry(0.68, 0.36, 0.68), obsidian, side * 2.35, 0.18, 0);
    box(gate, colGeo, obsidian, side * 2.35, 2.48, 0);
    box(gate, new THREE.TorusGeometry(0.21, 0.025, 6, 16), bronze, side * 2.35, 1.25, 0, Math.PI / 2);
    box(gate, new THREE.TorusGeometry(0.18, 0.025, 6, 16), bronze, side * 2.35, 3.85, 0, Math.PI / 2);
  }
  // Swept double lintel (lower bronze tie beam + monumental crimson-lacquered upper kasagi beam)
  box(gate, new THREE.BoxGeometry(5.6, 0.18, 0.26), bronze, 0, 3.92, 0);
  box(gate, new THREE.BoxGeometry(6.6, 0.26, 0.42), obsidian, 0, 4.72, 0);
  box(gate, new THREE.BoxGeometry(6.9, 0.10, 0.48), crimsonLacquer, 0, 4.90, 0);
  // Central golden split-ring crest between beams (Maitrādvaita non-duality seal)
  box(gate, new THREE.TorusGeometry(0.28, 0.032, 8, 24), bronze, 0, 4.32, 0);
  box(gate, new THREE.BoxGeometry(0.04, 0.42, 0.04), crimsonGlow, 0, 4.32, 0);
  group.add(gate);

  // ── 4. Soft Volumetric Brazier Haze (true black-to-white alphaMap + soft floor pool, zero hard edges) & Constellation Ring
  let coneAlpha = null;
  let poolMap = null;
  if (typeof document !== 'undefined') {
    const cc = document.createElement('canvas');
    cc.width = 64; cc.height = 128;
    const cg = cc.getContext('2d');
    cg.fillStyle = '#000000';
    cg.fillRect(0, 0, 64, 128);
    const gr = cg.createLinearGradient(0, 0, 0, 128);
    gr.addColorStop(0, '#909090');
    gr.addColorStop(0.28, '#383838');
    gr.addColorStop(0.68, '#0c0c0c');
    gr.addColorStop(1, '#000000');
    cg.fillStyle = gr;
    cg.fillRect(0, 0, 64, 128);
    coneAlpha = new THREE.CanvasTexture(cc);

    const pc = document.createElement('canvas');
    pc.width = 128; pc.height = 128;
    const pg = pc.getContext('2d');
    pg.fillStyle = '#000000';
    pg.fillRect(0, 0, 128, 128);
    const pr = pg.createRadialGradient(64, 64, 2, 64, 64, 62);
    pr.addColorStop(0, '#b0b0b0');
    pr.addColorStop(0.45, '#303030');
    pr.addColorStop(1, '#000000');
    pg.fillStyle = pr;
    pg.fillRect(0, 0, 128, 128);
    poolMap = new THREE.CanvasTexture(pc);
  }
  const coneGeo = new THREE.ConeGeometry(1.55, 2.75, 24, 1, true);
  const coneMat = new THREE.MeshBasicMaterial({
    color: '#e8aa62',
    alphaMap: coneAlpha,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.FrontSide,
  });
  const poolGeo = new THREE.PlaneGeometry(3.6, 3.6);
  const poolMat = new THREE.MeshBasicMaterial({
    color: '#e8aa62',
    alphaMap: poolMap,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * (Math.PI / 2);
    const cx = Math.cos(a) * cornerDist;
    const cz = Math.sin(a) * cornerDist;
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(cx, 1.48, cz);
    group.add(cone);
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.rotation.x = -Math.PI / 2;
    pool.position.set(cx, 0.04, cz);
    group.add(pool);
  }
  const astralRingMat = new THREE.MeshBasicMaterial({
    color: CRYSTAL_PALETTE.gold,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(6.55, 6.62, 64), astralRingMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.03;
  group.add(outerRing);

  // ── 5. Motivated Warm Sanctuary Lighting (subtle warm key over the sparring court, zero washout)
  const courtLight = new THREE.PointLight('#f0b670', 26, 26, 1.8);
  courtLight.position.set(0, 4.2, 0);
  group.add(courtLight);

  const rimLight = new THREE.PointLight('#d9364f', 14, 20, 1.8);
  rimLight.position.set(0, 3.4, -7.2);
  group.add(rimLight);

  return group;
}

// Sleek obsidian-and-gold architectural stelae replacing the giant translucent orange cylinder at the roof stair.
export function createStairGate(THREE) {
  const gate = new THREE.Group();
  gate.name = 'Stillpoint roof access gate';

  const obsidian = new THREE.MeshStandardMaterial({ color: '#14151e', roughness: 0.55, metalness: 0.4 });
  obsidian.userData.ink = true;
  const bronze = new THREE.MeshStandardMaterial({ color: CRYSTAL_PALETTE.gold, roughness: 0.3, metalness: 0.85 });
  bronze.userData.ink = true;
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#e5a181',
    transparent: true,
    opacity: 0.18,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  for (const side of [-1, 1]) {
    const stele = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.24), obsidian);
    stele.position.set(side * 1.15, 1.7, 0);
    stele.userData.ink = true;
    gate.add(stele);

    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.04, 2.9, 0.26), bronze);
    inlay.position.set(side * 1.15, 1.75, 0);
    inlay.userData.ink = true;
    gate.add(inlay);
  }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.14, 0.28), obsidian);
  lintel.position.set(0, 3.45, 0);
  lintel.userData.ink = true;
  gate.add(lintel);

  // Restrained vertical thread of warm light (not a fat orange tube)
  const thread = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 6.2, 12, 1, true), beamMat);
  thread.position.set(0, 3.1, 0);
  gate.add(thread);

  return gate;
}
