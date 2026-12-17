// Roof paint, not collision geometry: a lacquer-black court with four open seams.
// Keep the near-floor heights below the existing sparring arcs and step cues.
export function createDojoFloor(THREE) {
  const floor = new THREE.Group();
  floor.name = 'Stillpoint lacquer court';
  const materials = new Map();
  const material = color => {
    if (!materials.has(color)) materials.set(color, new THREE.MeshBasicMaterial({ color, toneMapped: false }));
    return materials.get(color);
  };
  const surface = (name, geometry, color, height) => {
    const mesh = new THREE.Mesh(geometry, material(color));
    mesh.name = name;
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = height;
    floor.add(mesh);
    return mesh;
  };
  const ring = (name, inner, outer, color, height, start = 0, length = Math.PI * 2) =>
    surface(name, new THREE.RingGeometry(inner, outer, 64, 1, start, length), color, height);
  surface('Obsidian field', new THREE.CircleGeometry(7.12, 72), '#110f16', -.033);
  ring('Brushed collar', 5.98, 6.48, '#301d2b', -.02);
  ring('Inner hairline', 4.85, 4.92, '#684349', -.016);
  const quarter = Math.PI / 2;
  for (let side = 0; side < 4; side++) {
    const a = side * quarter;
    ring('Open boundary', 6.51, 6.68, '#e8e3d6', -.011, a + .11, quarter - .22);
    ring('Red edge', 6.76, 6.83, side % 2 ? '#a14c52' : '#d66d66', -.01, a + .32, quarter - .64);
  }
  // Two starter marks bookend the centre; the other axis is left open.
  const geometry = new THREE.PlaneGeometry(.11, 1.12);
  for (const side of [-1, 1]) {
    const strike = surface('Starting line', geometry, side < 0 ? '#b66f67' : '#c6ad85', -.012);
    strike.position.x = side * 3.72;
  }
  const center = surface('Still point', new THREE.PlaneGeometry(.42, .42), '#c5a583', -.009);
  center.rotation.z = Math.PI / 4;
  return floor;
}

// The rooftop figures are original background choreography, not combat actors.
// Merge the ink/trim planes into one draw call per figure.
export function createRoofSparrer(THREE, stance) {
  const ember = stance === 'ember';
  const ink = ember ? '#24151e' : '#18212c';
  const edge = ember ? '#df8878' : '#d9d3c5';
  const skin = ember ? '#ab705c' : '#a38778';
  const positions = [], colors = [];
  function piece(geo, center, rotation, tint) {
    const geometry = geo.toNonIndexed();
    if (rotation) geometry.applyQuaternion(rotation);
    geometry.translate(...center);
    const color = new THREE.Color(tint);
    for (const n of geometry.attributes.position.array) positions.push(n);
    for (let i = 0; i < geometry.attributes.position.count; i++) colors.push(color.r, color.g, color.b);
    geometry.dispose();
    geo.dispose();
  }
  const box = (center, size, tint) => piece(new THREE.BoxGeometry(...size), center, null, tint);
  function limb(from, to, width, tint) {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to);
    const delta = b.clone().sub(a), mid = a.clone().add(b).multiplyScalar(.5);
    const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize());
    piece(new THREE.BoxGeometry(width, delta.length() + .08, width * .9), mid.toArray(), rotation, tint);
  }
  const lead = ember ? 1 : -1;
  const rear = -lead;
  piece(new THREE.CylinderGeometry(.32, .23, .55, 5), [0, 1.22, 0], null, ink);
  box([0, .94, 0], [.43, .2, .28], ink);
  box([0, 1.44, .12], [.51, .075, .17], edge);
  piece(new THREE.SphereGeometry(.175, 6, 4), [0, 1.72, .04], null, skin);
  box([0, 1.82, .01], [.27, .08, .22], ink);
  const hip = [.16 * lead, .96, 0], knee = [.3 * lead, .52, .28], foot = [.32 * lead, .13, .47];
  const backHip = [.16 * rear, .96, 0], backKnee = [.25 * rear, .54, -.19], backFoot = [.44 * rear, .13, -.36];
  limb(hip, knee, .22, ink); limb(knee, foot, .15, ink);
  limb(backHip, backKnee, .21, ink); limb(backKnee, backFoot, .14, ink);
  box(foot, [.19, .14, .3], edge); box(backFoot, [.19, .14, .27], ink);
  const elbow = [.39 * lead, 1.24, .32], hand = [.17 * lead, 1.63, .64];
  const rearElbow = [.42 * rear, 1.27, .05], rearHand = [.14 * rear, 1.57, .29];
  limb([.24 * lead, 1.42, .02], elbow, .16, ink); limb(elbow, hand, .125, edge);
  limb([.24 * rear, 1.42, .01], rearElbow, .16, ink); limb(rearElbow, rearHand, .125, edge);
  box(hand, [.14, .15, .14], skin); box(rearHand, [.14, .15, .14], skin);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeBoundingSphere();
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
}
