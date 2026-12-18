// Maitrādvaita · Operation Crystal Fidelity — Reusable procedural PBR material & texture kit.
// 100% original procedural canvas textures and Three.js materials; zero external runtime assets.
// Palette anchored to the frozen front page: obsidian negative space, ivory contours,
// restrained crimson, brushed gold, and warm inhabited amber interiors.

export const CRYSTAL_PALETTE = Object.freeze({
  voidBlack: '#030307',
  obsidian: '#0b0c12',
  basalt: '#181a24',
  slate: '#252836',
  concrete: '#2e303c',
  ivory: '#e6dfd1',
  bone: '#cfc5b2',
  crimson: '#b8223c',
  crimsonDeep: '#5e1120',
  crimsonGlow: '#e83852',
  gold: '#cfa663',
  bronze: '#6b5332',
  amberWarm: '#f0b166',
  amberSoft: '#c98848',
  interiorCool: '#263846',
});

function seededRng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// Procedural wet asphalt puddle roughness + bump maps (mirror-smooth rain puddles + damp coarse tarmac).
export function createWetAsphaltMaps(THREE, { coarse = false } = {}) {
  const size = coarse ? 256 : 512;
  const roughC = document.createElement('canvas');
  roughC.width = roughC.height = size;
  const rg = roughC.getContext('2d');

  const bumpC = document.createElement('canvas');
  bumpC.width = bumpC.height = size;
  const bg = bumpC.getContext('2d');

  // Damp asphalt base roughness (~0.66)
  rg.fillStyle = '#a8a8a8';
  rg.fillRect(0, 0, size, size);
  bg.fillStyle = '#808080';
  bg.fillRect(0, 0, size, size);

  const rand = seededRng(207712);
  // Organic irregular rain puddles & longitudinal tire-track sheen (zero polka dots)
  for (let i = 0; i < (coarse ? 28 : 56); i++) {
    const x = rand() * size;
    const y = rand() * size;
    const angle = (rand() - 0.5) * 0.6 + (rand() > 0.5 ? 0 : Math.PI / 2);
    const rx = (0.06 + rand() * 0.16) * size;
    const ry = (0.02 + rand() * 0.05) * size;
    for (const ox of [-size, 0, size]) {
      for (const oy of [-size, 0, size]) {
        const px = x + ox, py = y + oy;
        if (px + rx < 0 || px - rx > size || py + rx < 0 || py - rx > size) continue;
        rg.save();
        rg.translate(px, py);
        rg.rotate(angle);
        rg.scale(1, ry / rx);
        const grad = rg.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
        grad.addColorStop(0, 'rgba(18,18,18,0.72)');
        grad.addColorStop(0.5, 'rgba(54,54,54,0.45)');
        grad.addColorStop(1, 'rgba(168,168,168,0)');
        rg.fillStyle = grad;
        rg.beginPath();
        rg.arc(0, 0, rx, 0, Math.PI * 2);
        rg.fill();
        rg.restore();
      }
    }
  }
  // Fine asphalt mineral grain & subtle micro-roughness breakup
  for (let i = 0; i < (coarse ? 3200 : 9000); i++) {
    const x = rand() * size;
    const y = rand() * size;
    bg.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.18)';
    bg.fillRect(x, y, 1.5, 1.5);
    if (i % 3 === 0) {
      rg.fillStyle = rand() > 0.5 ? 'rgba(200,200,200,0.08)' : 'rgba(20,20,20,0.08)';
      rg.fillRect(x, y, 2, 2);
    }
  }

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(10, 10);
  const bumpMap = new THREE.CanvasTexture(bumpC);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(10, 10);
  return { roughnessMap, bumpMap };
}

export function createCrystalMaterials(THREE, { coarse = false } = {}) {
  const resources = new Set();
  const track = r => { resources.add(r); return r; };

  // 1. Fluted architectural basalt-concrete (albedo + bump + roughness)
  const concreteSize = coarse ? 256 : 512;
  const concAlbedoC = document.createElement('canvas');
  concAlbedoC.width = concAlbedoC.height = concreteSize;
  const ca = concAlbedoC.getContext('2d');
  const concBumpC = document.createElement('canvas');
  concBumpC.width = concBumpC.height = concreteSize;
  const cb = concBumpC.getContext('2d');

  ca.fillStyle = '#242632';
  ca.fillRect(0, 0, concreteSize, concreteSize);
  cb.fillStyle = '#808080';
  cb.fillRect(0, 0, concreteSize, concreteSize);

  const rand = seededRng(202612);
  const flutes = 16;
  const fw = concreteSize / flutes;
  for (let i = 0; i < flutes; i++) {
    const x = i * fw;
    const gA = ca.createLinearGradient(x, 0, x + fw, 0);
    gA.addColorStop(0, '#181a23');
    gA.addColorStop(0.18, '#2b2d3a');
    gA.addColorStop(0.5, '#313342');
    gA.addColorStop(0.85, '#222430');
    gA.addColorStop(1, '#14161e');
    ca.fillStyle = gA;
    ca.fillRect(x, 0, fw, concreteSize);

    const gB = cb.createLinearGradient(x, 0, x + fw, 0);
    gB.addColorStop(0, '#303030');
    gB.addColorStop(0.25, '#c8c8c8');
    gB.addColorStop(0.5, '#dcdcdc');
    gB.addColorStop(0.85, '#909090');
    gB.addColorStop(1, '#282828');
    cb.fillStyle = gB;
    cb.fillRect(x, 0, fw, concreteSize);
  }
  for (let row = 0; row < 4; row++) {
    const y = Math.floor(row * (concreteSize / 4));
    ca.fillStyle = 'rgba(7, 8, 13, 0.65)';
    ca.fillRect(0, y, concreteSize, 3);
    ca.fillStyle = 'rgba(210, 200, 185, 0.06)';
    ca.fillRect(0, y + 3, concreteSize, 1);
    cb.fillStyle = '#181818';
    cb.fillRect(0, y, concreteSize, 3);
  }
  for (let i = 0; i < (coarse ? 1800 : 4500); i++) {
    const x = rand() * concreteSize;
    const y = rand() * concreteSize;
    const v = rand() > 0.5 ? 'rgba(235,228,215,0.035)' : 'rgba(5,6,10,0.08)';
    ca.fillStyle = v;
    ca.fillRect(x, y, 1 + rand() * 2, 1 + rand() * 3);
    cb.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.08)';
    cb.fillRect(x, y, 1.5, 1.5);
  }

  const concreteMap = track(new THREE.CanvasTexture(concAlbedoC));
  concreteMap.colorSpace = THREE.SRGBColorSpace;
  concreteMap.wrapS = concreteMap.wrapT = THREE.RepeatWrapping;
  const concreteBump = track(new THREE.CanvasTexture(concBumpC));
  concreteBump.wrapS = concreteBump.wrapT = THREE.RepeatWrapping;

  // 2. Warm inhabited interior bay texture (deep room perspective, warm pendant, shelves, blinds)
  const intC = document.createElement('canvas');
  intC.width = 256; intC.height = 384;
  const ig = intC.getContext('2d');
  const backGrad = ig.createLinearGradient(0, 0, 0, 384);
  backGrad.addColorStop(0, '#161215');
  backGrad.addColorStop(0.16, '#483426');
  backGrad.addColorStop(0.36, '#d9ad78');
  backGrad.addColorStop(0.60, '#9a6e45');
  backGrad.addColorStop(0.84, '#3b2920');
  backGrad.addColorStop(1, '#120f12');
  ig.fillStyle = backGrad;
  ig.fillRect(0, 0, 256, 384);

  // Recessed side walls for 3D interior illusion
  ig.fillStyle = '#18151d';
  ig.beginPath(); ig.moveTo(0, 0); ig.lineTo(38, 46); ig.lineTo(38, 336); ig.lineTo(0, 384); ig.closePath(); ig.fill();
  ig.fillStyle = '#221c22';
  ig.beginPath(); ig.moveTo(256, 0); ig.lineTo(218, 46); ig.lineTo(218, 336); ig.lineTo(256, 384); ig.closePath(); ig.fill();
  ig.fillStyle = '#121017';
  ig.beginPath(); ig.moveTo(0, 0); ig.lineTo(256, 0); ig.lineTo(218, 46); ig.lineTo(38, 46); ig.closePath(); ig.fill();

  // Warm pendant lamp fixture + soft radial halo (balanced so ACES bloom doesn't clip to white)
  const lampGlow = ig.createRadialGradient(128, 92, 4, 128, 96, 118);
  lampGlow.addColorStop(0, 'rgba(255, 232, 188, 0.92)');
  lampGlow.addColorStop(0.28, 'rgba(228, 162, 92, 0.50)');
  lampGlow.addColorStop(0.68, 'rgba(150, 84, 42, 0.16)');
  lampGlow.addColorStop(1, 'rgba(18, 12, 14, 0)');
  ig.fillStyle = lampGlow;
  ig.fillRect(28, 32, 200, 210);
  ig.strokeStyle = '#121016'; ig.lineWidth = 3;
  ig.beginPath(); ig.moveTo(128, 22); ig.lineTo(128, 76); ig.stroke();
  ig.fillStyle = '#1f191d';
  ig.beginPath(); ig.moveTo(106, 86); ig.lineTo(120, 74); ig.lineTo(136, 74); ig.lineTo(150, 86); ig.closePath(); ig.fill();
  ig.fillStyle = '#ffecc2';
  ig.fillRect(116, 86, 24, 5);

  // Interior shelves, bottles/books, and counter silhouette
  ig.fillStyle = '#1c1517';
  ig.fillRect(42, 204, 172, 7);
  ig.fillRect(42, 266, 172, 8);
  ig.fillRect(36, 324, 184, 60);
  for (let i = 0; i < 8; i++) {
    const bx = 50 + i * 20;
    const bh = 22 + ((i * 13) % 24);
    ig.fillStyle = i % 3 === 0 ? '#322320' : i % 3 === 1 ? '#221c22' : '#402c22';
    ig.fillRect(bx, 204 - bh, 11, bh);
  }
  ig.fillStyle = 'rgba(10, 9, 16, 0.46)';
  for (let y = 8; y < 56; y += 8) ig.fillRect(0, y, 256, 3);
  const sheen = ig.createLinearGradient(0, 0, 256, 384);
  sheen.addColorStop(0, 'rgba(140, 185, 220, 0.09)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(0.52, 'rgba(165, 205, 235, 0.07)');
  sheen.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ig.fillStyle = sheen;
  ig.fillRect(0, 0, 256, 384);

  const interiorMap = track(new THREE.CanvasTexture(intC));
  interiorMap.colorSpace = THREE.SRGBColorSpace;

  // 2b. Multi-pane upper-story apartment window texture (eliminates flat solid pastel rectangles)
  const aptC = document.createElement('canvas');
  aptC.width = 128; aptC.height = 192;
  const ag = aptC.getContext('2d');
  const aptGrad = ag.createLinearGradient(0, 0, 0, 192);
  aptGrad.addColorStop(0, '#2a2220');
  aptGrad.addColorStop(0.28, '#e6c28e');
  aptGrad.addColorStop(0.68, '#a4794d');
  aptGrad.addColorStop(1, '#261e1c');
  ag.fillStyle = aptGrad;
  ag.fillRect(0, 0, 128, 192);
  // Subtle slatted venetian blinds at top third
  ag.fillStyle = 'rgba(10, 10, 16, 0.45)';
  for (let y = 6; y < 62; y += 7) ag.fillRect(0, y, 128, 3);
  // Interior furniture / bookshelf shadow at bottom
  ag.fillStyle = 'rgba(14, 12, 18, 0.72)';
  ag.fillRect(0, 148, 128, 44);
  ag.fillRect(14, 122, 34, 28);
  // Crisp dark bronze window frame & cross mullions
  ag.fillStyle = '#0e1017';
  ag.fillRect(0, 0, 128, 10);
  ag.fillRect(0, 182, 128, 10);
  ag.fillRect(0, 0, 10, 192);
  ag.fillRect(118, 0, 10, 192);
  ag.fillRect(61, 0, 6, 192);
  ag.fillRect(0, 82, 128, 6);
  const aptWindowMap = track(new THREE.CanvasTexture(aptC));
  aptWindowMap.colorSpace = THREE.SRGBColorSpace;

  // 3. Geometric Adire / Afrofuturist architectural bronze lattice screen
  const latC = document.createElement('canvas');
  latC.width = latC.height = 256;
  const lg = latC.getContext('2d');
  lg.fillStyle = '#0e0f16';
  lg.fillRect(0, 0, 256, 256);
  lg.strokeStyle = '#9a7a47';
  lg.lineWidth = 4;
  for (let y = 0; y < 256; y += 64) {
    for (let x = 0; x < 256; x += 64) {
      lg.strokeRect(x + 6, y + 6, 52, 52);
      lg.beginPath();
      lg.moveTo(x + 32, y + 6); lg.lineTo(x + 58, y + 32);
      lg.lineTo(x + 32, y + 58); lg.lineTo(x + 6, y + 32);
      lg.closePath();
      lg.stroke();
      lg.strokeStyle = '#4b3b25';
      lg.beginPath(); lg.arc(x + 32, y + 32, 10, 0, Math.PI * 2); lg.stroke();
      lg.strokeStyle = '#9a7a47';
    }
  }
  const latticeMap = track(new THREE.CanvasTexture(latC));
  latticeMap.colorSpace = THREE.SRGBColorSpace;
  latticeMap.wrapS = latticeMap.wrapT = THREE.RepeatWrapping;

  // 4. Woven twill cloth bump texture for character garments & awnings
  const clothC = document.createElement('canvas');
  clothC.width = clothC.height = 128;
  const cg = clothC.getContext('2d');
  cg.fillStyle = '#808080';
  cg.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      const diag = ((x + y) >> 2) & 1;
      cg.fillStyle = diag ? '#9a9a9a' : '#666666';
      cg.fillRect(x, y, 2, 2);
    }
  }
  const clothBump = track(new THREE.CanvasTexture(clothC));
  clothBump.wrapS = clothBump.wrapT = THREE.RepeatWrapping;
  clothBump.repeat.set(6, 6);

  // 5. Soft directional light pool texture (clean downward falloff, zero harsh circles)
  const poolC = document.createElement('canvas');
  poolC.width = poolC.height = 128;
  const pg = poolC.getContext('2d');
  const pGrad = pg.createRadialGradient(64, 64, 2, 64, 64, 62);
  pGrad.addColorStop(0, 'rgba(255,255,255,0.65)');
  pGrad.addColorStop(0.28, 'rgba(255,255,255,0.28)');
  pGrad.addColorStop(0.62, 'rgba(255,255,255,0.07)');
  pGrad.addColorStop(1, 'rgba(255,255,255,0)');
  pg.fillStyle = pGrad;
  pg.fillRect(0, 0, 128, 128);
  const lightPoolMap = track(new THREE.CanvasTexture(poolC));

  // 6. Soft vertical mist/steam wisp texture for Cyberpunk night street atmosphere
  const mistC = document.createElement('canvas');
  mistC.width = 128; mistC.height = 256;
  const mg = mistC.getContext('2d');
  const mGrad = mg.createRadialGradient(64, 150, 8, 64, 130, 110);
  mGrad.addColorStop(0, 'rgba(220,210,235,0.55)');
  mGrad.addColorStop(0.45, 'rgba(180,165,205,0.22)');
  mGrad.addColorStop(1, 'rgba(0,0,0,0)');
  mg.fillStyle = mGrad;
  mg.fillRect(0, 0, 128, 256);
  const mistMap = track(new THREE.CanvasTexture(mistC));

  // Shared PBR materials
  const materials = {
    concrete: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: concreteMap,
      bumpMap: concreteBump,
      bumpScale: 0.045,
      roughness: 0.84,
      metalness: 0.08,
    })),
    darkBronze: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.36,
      metalness: 0.78,
    })),
    obsidianMetal: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.42,
      metalness: 0.65,
    })),
    brushedGold: track(new THREE.MeshStandardMaterial({
      color: CRYSTAL_PALETTE.gold,
      roughness: 0.28,
      metalness: 0.88,
      emissive: '#3a2910',
      emissiveIntensity: 0.25,
    })),
    fabric: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      bumpMap: clothBump,
      bumpScale: 0.02,
      roughness: 0.86,
      metalness: 0.04,
    })),
    lattice: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: latticeMap,
      roughness: 0.42,
      metalness: 0.72,
    })),
    glassWarm: track(new THREE.MeshStandardMaterial({
      color: '#e8d8c2',
      map: interiorMap,
      emissive: '#ffffff',
      emissiveMap: interiorMap,
      emissiveIntensity: 0.54,
      roughness: 0.16,
      metalness: 0.22,
    })),
    aptWindow: track(new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: aptWindowMap,
      emissive: '#ffffff',
      emissiveMap: aptWindowMap,
      emissiveIntensity: 0.52,
      roughness: 0.22,
      metalness: 0.25,
    })),
    emissiveWarm: track(new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })),
    lightPool: track(new THREE.MeshBasicMaterial({
      map: lightPoolMap,
      color: '#ffffff',
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      toneMapped: false,
    })),
    mist: track(new THREE.MeshBasicMaterial({
      map: mistMap,
      color: '#c8b8d8',
      transparent: true,
      opacity: 0.09,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    })),
  };

  function makeEditorialSign(title, subtitle, accent = CRYSTAL_PALETTE.gold, glyph = '') {
    const c = document.createElement('canvas');
    c.width = 768; c.height = 160;
    const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 0, 160);
    bg.addColorStop(0, '#0a0b11');
    bg.addColorStop(1, '#12131c');
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.strokeStyle = accent;
    g.globalAlpha = 0.75;
    g.lineWidth = 2;
    g.strokeRect(10, 10, c.width - 20, c.height - 20);
    g.globalAlpha = 1;
    g.fillStyle = accent;
    for (const [cx, cy] of [[10, 10], [c.width - 24, 10], [10, c.height - 14], [c.width - 24, c.height - 14]]) {
      g.fillRect(cx, cy, 14, 4);
    }
    if (glyph) {
      g.strokeStyle = accent;
      g.lineWidth = 1.5;
      g.strokeRect(32, 34, 92, 92);
      g.fillStyle = accent;
      g.font = '600 44px Georgia, serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(glyph, 78, 82);
    }
    const textX = glyph ? 430 : c.width / 2;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = CRYSTAL_PALETTE.ivory;
    g.font = '600 50px Georgia, "Times New Roman", serif';
    g.fillText(title, textX, 66);
    g.fillStyle = accent;
    g.font = '500 18px ui-monospace, "SF Mono", monospace';
    g.fillText(subtitle, textX, 118);

    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = track(new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
    return mat;
  }

  // Overhead Cyberpunk-meets-Maitrādvaita luminous street-canyon archway sign (translucent dark glass + neon calligraphy)
  function makeArchSign(mainText, subText, glowColor = '#e83852') {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 192;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);
    // Subtle dark smoked glass backing bar
    g.fillStyle = 'rgba(6, 7, 13, 0.56)';
    g.fillRect(24, 24, c.width - 48, c.height - 48);
    // Hairline glowing top & bottom rail
    g.strokeStyle = glowColor;
    g.lineWidth = 2.5;
    g.shadowColor = glowColor;
    g.shadowBlur = 16;
    g.beginPath();
    g.moveTo(24, 26); g.lineTo(c.width - 24, 26);
    g.moveTo(24, c.height - 26); g.lineTo(c.width - 24, c.height - 26);
    g.stroke();
    // Main luminous calligraphy
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = glowColor;
    g.shadowBlur = 24;
    g.font = '600 66px Georgia, "Hiragino Mincho ProN", serif';
    g.fillText(mainText, c.width / 2, 82);
    g.shadowBlur = 0;
    g.fillStyle = '#fff3e6';
    g.globalAlpha = 0.72;
    g.fillText(mainText, c.width / 2, 82);
    // Subtitle in restrained ivory monospace
    g.globalAlpha = 0.85;
    g.fillStyle = CRYSTAL_PALETTE.gold;
    g.font = '500 20px ui-monospace, "SF Mono", monospace';
    g.fillText(subText, c.width / 2, 140);

    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = track(new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.94,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }));
    mat.userData.ink = true;
    return mat;
  }

  // Towering holographic astral constellation art panel echoing the frozen front page's Two Crowns & star-lines
  function makeConstellationHolo() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 768;
    const g = c.getContext('2d');
    g.clearRect(0, 0, c.width, c.height);

    // Subtle crimson astral sweep behind constellation
    const sweep = g.createLinearGradient(0, 120, 512, 520);
    sweep.addColorStop(0, 'rgba(216, 36, 68, 0)');
    sweep.addColorStop(0.45, 'rgba(216, 36, 68, 0.28)');
    sweep.addColorStop(0.75, 'rgba(207, 166, 99, 0.14)');
    sweep.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = sweep;
    g.fillRect(0, 0, 512, 768);

    // Outer orbital rings
    g.strokeStyle = 'rgba(230, 223, 209, 0.36)';
    g.lineWidth = 1.5;
    g.beginPath(); g.arc(256, 356, 178, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(207, 166, 99, 0.48)';
    g.beginPath(); g.arc(256, 356, 148, 0.15, Math.PI * 1.85); g.stroke();

    // Sculptural Two Crowns astral emblem at top
    g.strokeStyle = '#cfa663';
    g.lineWidth = 2.5;
    g.shadowColor = '#cfa663';
    g.shadowBlur = 12;
    g.beginPath();
    g.moveTo(212, 134); g.lineTo(222, 104); g.lineTo(240, 122);
    g.lineTo(256, 96); g.lineTo(272, 122); g.lineTo(290, 104); g.lineTo(300, 134);
    g.closePath();
    g.stroke();

    // Constellation diamond & vertical non-duality meridian
    g.strokeStyle = 'rgba(238, 232, 219, 0.72)';
    g.shadowColor = '#e83852';
    g.shadowBlur = 14;
    g.lineWidth = 1.8;
    const pts = [
      [256, 176], [344, 272], [326, 412], [256, 526], [186, 412], [168, 272],
      [256, 260], [296, 356], [256, 444], [216, 356],
    ];
    const edges = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,7],[7,8],[8,9],[9,6],[1,7],[5,9],[2,8],[4,8],[3,8]];
    g.beginPath();
    for (const [a, b] of edges) {
      g.moveTo(pts[a][0], pts[a][1]);
      g.lineTo(pts[b][0], pts[b][1]);
    }
    g.stroke();

    // Crimson vertical axis
    g.strokeStyle = '#e83852';
    g.lineWidth = 2.4;
    g.beginPath(); g.moveTo(256, 160); g.lineTo(256, 548); g.stroke();

    // Star nodes
    g.shadowColor = '#ffffff';
    g.shadowBlur = 10;
    for (const [px, py] of pts) {
      g.fillStyle = '#fff5e4';
      g.beginPath(); g.arc(px, py, 3.6, 0, Math.PI * 2); g.fill();
    }

    // Minimalist typography footer
    g.shadowBlur = 0;
    g.textAlign = 'center';
    g.fillStyle = 'rgba(230, 223, 209, 0.85)';
    g.font = '600 26px Georgia, serif';
    g.fillText('如 實 · 不 二', 256, 616);
    g.fillStyle = 'rgba(207, 166, 99, 0.75)';
    g.font = '500 15px ui-monospace, monospace';
    g.fillText('MAITRĀDVAITA · ÌLÚ', 256, 654);

    // Subtle holographic scanlines
    g.fillStyle = 'rgba(0, 0, 0, 0.24)';
    for (let y = 0; y < 768; y += 6) g.fillRect(0, y, 512, 2);

    const tex = track(new THREE.CanvasTexture(c));
    tex.colorSpace = THREE.SRGBColorSpace;
    const mat = track(new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }));
    mat.userData.ink = true;
    return mat;
  }

  for (const m of Object.values(materials)) m.userData.ink = true;

  return {
    materials,
    textures: { concreteMap, concreteBump, interiorMap, aptWindowMap, latticeMap, clothBump, lightPoolMap, mistMap },
    makeEditorialSign,
    makeArchSign,
    makeConstellationHolo,
    dispose() {
      for (const r of resources) r.dispose?.();
    },
  };
}
