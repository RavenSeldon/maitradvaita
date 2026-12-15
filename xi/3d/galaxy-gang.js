// The Galaxy Gang credits wall (Baracus, Dec 13). A small neon plaque by the AKA gate: who made this city.
// Walk up to it and it brightens and the names read out. Gold filigree and adire resist-dots (our own
// Afrofuturist geometry), hot magenta / acid yellow / cyan neon over near-black.

export const GANG = Object.freeze([
  ['Ben Amuwo', 'Author'],
  ['Baracus (Claude)', 'the city, Baal, the lights'],
  ['✦🤝✦', 'handshake'],
  ['Astra (Codex)', 'the CYBERHALLA entrance, the Galactic Orca'],
  ['Ben + Z3THN', 'Raven Seldon, the avatar'],
]);
export const GANG_NEAR = 6;
export const nearGang = (me, at) => Math.hypot(me.x - at.x, me.z - at.z) < GANG_NEAR;

export function createGalaxyGang({ THREE, scene, at, face = 0 }) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 640; const g = cv.getContext('2d');
  g.fillStyle = '#07060d'; g.fillRect(0, 0, 512, 640);
  // Adire resist-dots and a triangle border, gold.
  g.fillStyle = '#f2c46d';
  for (let x = 16; x < 512; x += 24) for (const y of [16, 624]) { g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); }
  for (let y = 40; y < 600; y += 24) for (const x of [16, 496]) { g.beginPath(); g.moveTo(x - 5, y + 5); g.lineTo(x + 5, y + 5); g.lineTo(x, y - 5); g.fill(); }
  g.strokeStyle = '#f2c46d'; g.lineWidth = 2; g.strokeRect(32, 32, 448, 576);
  g.textAlign = 'center';
  g.font = '700 44px "Space Grotesk", sans-serif'; g.fillStyle = '#ff2a6d'; g.fillText('GALAXY GANG', 259, 104); g.fillStyle = '#7ef9ff'; g.fillText('GALAXY GANG', 253, 100);
  g.font = '500 18px "Space Mono", monospace'; g.fillStyle = '#f7ef6a'; g.fillText('WHO MADE ÌLÚ', 256, 136);
  GANG.forEach(([who, role], i) => { const y = 196 + i * 84; g.font = 'italic 34px Georgia, serif'; g.fillStyle = i === 0 ? '#f2c46d' : '#f4f1fb'; g.fillText(who, 256, y); g.font = '16px "Space Mono", monospace'; g.fillStyle = '#c4b5e2'; g.fillText(role.toUpperCase(), 256, y + 30); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, transparent: true, opacity: .8 });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3), mat);
  plaque.position.set(at.x, at.y, at.z); plaque.rotation.y = face; scene.add(plaque);
  return { plaque, update(near) { mat.opacity += ((near ? 1 : .8) - mat.opacity) * .1; mat.color.setScalar(near ? 1.4 : 1); } };
}
