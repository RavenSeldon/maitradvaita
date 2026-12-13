// 愛 Love Beacon (Baracus, Dec 13). Ben: "love beacon at blackest midnight type beat". When Raven Midnight is
// at its blackest, one light still burns: a thin rose-to-gold shaft rising from Persephone herself, a tiny
// 愛 glinting at its top. The one light Midnight can't take. Same additive-shaft technique as Baal's beacon;
// no new lights.
export const LOVE = Object.freeze({ at: .85, line: 'Love stays lit.' });
export const loveLevel = dark => Math.max(0, Math.min(1, (dark - LOVE.at) / (1 - LOVE.at) * 1.6));

export function createLoveBeacon({ THREE, scene, reduced = false }) {
  const c = document.createElement('canvas'); c.width = 8; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 256, 0, 0);
  gr.addColorStop(0, 'rgba(233,185,206,.95)'); gr.addColorStop(.6, 'rgba(242,196,109,.55)'); gr.addColorStop(1, 'rgba(242,196,109,0)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 256);
  const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.05, .14, 40, 8, 1, true), mat); shaft.frustumCulled = false; scene.add(shaft);
  const gc = document.createElement('canvas'); gc.width = gc.height = 96; const gg = gc.getContext('2d');
  gg.font = '64px serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.shadowColor = '#f2c46d'; gg.shadowBlur = 16; gg.fillStyle = '#ffe9c4'; gg.fillText('愛', 48, 50);
  const glyph = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); glyph.scale.setScalar(2.4); scene.add(glyph);
  return {
    update(me, dark, clock) {
      const k = loveLevel(dark); shaft.visible = glyph.visible = k > 0; if (!k) return;
      shaft.position.set(me.x, me.y + 22.6, me.z); glyph.position.set(me.x, me.y + 42 + (reduced ? 0 : Math.sin(clock * 2) * .4), me.z);
      mat.opacity = k * (reduced ? .45 : .45 + Math.sin(clock * 3) * .06); glyph.material.opacity = k;
    },
  };
}
