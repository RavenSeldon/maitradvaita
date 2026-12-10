import { AWNING } from './story.js';
// Original code-built café prop; fixed cost, no assets, audio or independent animation loop.
export function createAwningArt({ scene, THREE, scale = .05 }) {
  const root = new THREE.Group(); root.position.set(AWNING.x * scale, 0, AWNING.y * scale); scene.add(root);
  const mat = (color, basic = false) => basic ? new THREE.MeshBasicMaterial({ color, toneMapped: false }) : new THREE.MeshStandardMaterial({ color, roughness: .7 });
  const plum = mat('#51283f'), brass = mat('#a8794b'), wood = mat('#2b1c26'), skin = mat('#885135'), hair = mat('#100c14'), amber = mat('#e4a46b', true);
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const box = (m, x, y, z, w, h, d) => { const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z); mesh.scale.set(w, h, d); root.add(mesh); return mesh; };
  box(wood, 0, 1.5, -1.5, 5.2, 3, .15); box(amber, 0, 1.7, -1.4, 4.7, 2, .04);
  for (const x of [-2.45, 0, 2.45]) box(brass, x, 1.7, -1.35, .06, 2.2, .08);
  box(plum, 0, 3, -.5, 5.8, .13, 2.5); box(plum, 0, 2.8, .72, 5.8, .4, .06);
  box(brass, 0, 2.58, .76, 5.8, .035, .04);
  for (const x of [-2.7, 2.7]) box(brass, x, 1.4, .55, .05, 2.8, .05);
  box(wood, .8, .82, 0, 1.5, .09, .85); box(brass, .8, .4, 0, .08, .8, .08);
  for (const x of [.1, 1.5]) { box(plum, x, .4, .7, .55, .08, .55); box(brass, x, .2, .7, .04, .4, .04); }
  for (const x of [.45, 1.15]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(.07, .055, .13, 12), mat('#f3d4ad')); cup.position.set(x, .93, 0); root.add(cup); }
  box(plum, -1.35, .85, 0, .4, .65, .26); box(wood, -1.45, .3, 0, .13, .6, .18); box(wood, -1.25, .3, 0, .13, .6, .18);
  const head = new THREE.Mesh(new THREE.SphereGeometry(.18, 12, 10), skin); head.position.set(-1.35, 1.4, 0); root.add(head);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(.11, 10, 8), hair); bun.position.set(-1.35, 1.6, -.08); root.add(bun);
  const lamp = new THREE.PointLight('#ffba7c', 10, 7, 2); lamp.position.set(0, 2.3, .1); root.add(lamp);
  const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#2b1024'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#f4ce9e'; g.font = 'italic 44px Georgia'; g.textAlign = 'center'; g.fillText('After the rain.', 256, 62);
  const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace;
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, .68), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })); sign.position.set(0, 2.83, .78); root.add(sign);
  return { render() {} };
}
