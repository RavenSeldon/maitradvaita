// Original street architecture for ÌLÚ. Seeded, instanced and entirely local.
// Decoration follows the existing building footprint; it never changes navigation or roof heights.
import { TILE, T, rng } from '../world.js';

export function createCityDetail({ THREE, scene, city, S, coarse = false, reduced = false }) {
  const root = new THREE.Group(); root.name = 'Ilu architectural detail'; scene.add(root);
  const random = rng(city.seed ^ 0x31a7c4), batches = new Map(), resources = new Set();
  const geometry = new THREE.BoxGeometry(1, 1, 1), plane = new THREE.PlaneGeometry(1, 1);
  resources.add(geometry); resources.add(plane);
  const materials = {
    stone: new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#10131b', emissiveIntensity: .3 }),
    metal: new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: .4, roughness: .52 }),
    dark: new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#050608' }),
    glass: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    trim: new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
  };
  Object.values(materials).forEach(m => resources.add(m));
  // One illustrated interior texture for every bay: ceiling glow, receding wall and shelf shadows.
  // Instance colours carry the warm/cool palette, including unlit and shuttered businesses.
  const interiorCanvas = document.createElement('canvas'); interiorCanvas.width = 256; interiorCanvas.height = 384;
  const interior = interiorCanvas.getContext('2d'), roomGradient = interior.createLinearGradient(0, 0, 0, 384);
  roomGradient.addColorStop(0, '#30343e'); roomGradient.addColorStop(.16, '#ded9c6'); roomGradient.addColorStop(.48, '#a6a192'); roomGradient.addColorStop(1, '#2f343d');
  interior.fillStyle = roomGradient; interior.fillRect(0, 0, 256, 384);
  interior.fillStyle = '#252c38'; interior.beginPath(); interior.moveTo(0, 0); interior.lineTo(41, 56); interior.lineTo(41, 319); interior.lineTo(0, 384); interior.closePath(); interior.fill();
  interior.fillStyle = '#49505a'; interior.beginPath(); interior.moveTo(256, 0); interior.lineTo(225, 56); interior.lineTo(225, 319); interior.lineTo(256, 384); interior.closePath(); interior.fill();
  interior.fillStyle = '#eee7d4'; interior.fillRect(65, 40, 125, 5);
  interior.fillStyle = '#42464a'; interior.fillRect(44, 222, 181, 6); interior.fillRect(44, 298, 181, 6);
  for (let i = 0; i < 7; i++) { interior.fillStyle = i % 2 ? '#6b6c65' : '#555e65'; interior.fillRect(57 + i * 22, 185 + i % 3 * 7, 10 + i % 2 * 4, 37 - i % 3 * 7); }
  const interiorTexture = new THREE.CanvasTexture(interiorCanvas); interiorTexture.colorSpace = THREE.SRGBColorSpace; resources.add(interiorTexture); materials.glass.map = interiorTexture;
  const push = (type, x, y, z, w, h, d, color, rotation = 0) => {
    if (!batches.has(type)) batches.set(type, []);
    batches.get(type).push({ x, y, z, w, h, d, color, rotation });
  };
  const ambientColors = ['#393444', '#39404a', '#453b42', '#4e443c', '#303c43'];
  const warmColors = ['#b17c4f', '#87614d', '#736252', '#819092', '#9e6b7a'];
  const signSpecs = [
    ['NIGHT CLASS', 'OPEN PRACTICE · ALL WELCOME', '#9dcaca'],
    ['LATE PLATE', 'KITCHEN OPEN · TAKE YOUR TIME', '#ddac71'],
    ['SIDE A', 'RECORDS / LISTENING ROOM', '#d7a5bb'],
    ['COMMON GROUND', 'COFFEE · CONVERSATION', '#c3b591'],
    ['THREAD / 02', 'TAILOR · REPAIR · RETURN', '#9ab6c3'],
    ['PAPER MOON', 'BOOKS · USED & LOVED', '#c7b493'],
  ];
  const signRows = signSpecs.map(() => []);
  const exposed = (b, face) => {
    const x = face === 0 ? b.x0 - 2 : face === 1 ? b.x1 + 2 : (b.x0 + b.x1) / 2;
    const z = face === 2 ? b.y0 - 2 : face === 3 ? b.y1 + 2 : (b.y0 + b.y1) / 2;
    return city.tiles[Math.floor(z / TILE) * city.N + Math.floor(x / TILE)] !== T.BUILD;
  };
  // Façades get actual depth: lintels, inset dark frames, shallow balconies and terraced cornices.
  for (let index = 0; index < city.buildings.length; index++) {
    const b = city.buildings[index], x = (b.x0 + b.x1) * .5 * S, z = (b.y0 + b.y1) * .5 * S;
    const w = (b.x1 - b.x0) * S - .2, d = (b.y1 - b.y0) * S - .2, h = b.h * 4;
    const stone = ambientColors[index % ambientColors.length];
    // Keep the trim under the real roof plane so overlapping faces never shimmer.
    push('stone', x, h - .21, z, w + .12, .26, d + .12, stone);
    push('dark', x, .27, z, w + .08, .54, d + .08, '#23232c');
    for (let face = 0; face < 4; face++) {
      if (!exposed(b, face)) continue;
      const sideways = face < 2, length = sideways ? d : w, direction = face % 2 ? 1 : -1;
      const sx = sideways ? direction * (w / 2 + .025) : 0, sz = sideways ? 0 : direction * (d / 2 + .025);
      const at = (type, along, yy, span, hh, depth, color, outward = 0) => push(type,
        x + sx + (sideways ? direction * outward : along), yy,
        z + sz + (sideways ? along : direction * outward),
        sideways ? depth : span, hh, sideways ? span : depth, color);
      // Restrained horizontal rhythm and asymmetry replace the wire-box silhouette.
      for (let yy = 3.1; yy < h - .8; yy += 3.3) {
        at('stone', 0, yy, length + .05, .14, .24, stone, .05);
        if ((index + face) % 3 === 0 && yy > 5) {
          at('metal', length * .19, yy - .28, length * .33, .06, .38, '#38404a', .09);
          at('metal', length * .19, yy + .08, length * .33, .04, .055, '#52545c', .23);
        }
      }
      // Corner pilasters and dark drainpipes stay flush against an existing solid wall.
      for (const edge of [-1, 1]) at('stone', edge * (length / 2 - .17), h / 2, .19, h - .25, .17, stone, .045);
      if ((index + face) % 2 === 0) at('metal', -length * .36, h / 2, .045, h - .4, .07, '#5a565a', .09);
      // Shopfronts have a warm interior, mullions, door handles and a striped fabric canopy.
      if (h < 3 || length < 3.5) continue;
      const bays = Math.max(1, Math.min(coarse ? 3 : 5, Math.floor(length / 2.8))), bayWidth = Math.min(2.3, (length - .6) / bays);
      const warm = warmColors[(index + face) % warmColors.length];
      for (let bay = 0; bay < bays; bay++) {
        const along = (bay - (bays - 1) / 2) * (length - .6) / bays;
        const condition = ((b.seed >>> 0) + face * 17 + bay * 13) % 19;
        const unlit = condition < 4, shuttered = condition >= 4 && condition < 7;
        at('dark', along, 1.53, bayWidth + .15, 2.28, .08, '#12151f', .04);
        at('glass', along, 1.55, bayWidth, 2.09, .025, unlit ? '#303c4e' : shuttered ? '#52616d' : warm, .09);
        if (shuttered) {
          const slats = coarse ? 5 : 9;
          for (let slat = 0; slat < slats; slat++) at('metal', along, .65 + slat * 1.85 / slats, bayWidth, .045, .025, '#353e49', .115);
        }
        at('metal', along, 1.55, .055, 2.14, .05, '#36303a', .12);
        at('metal', along, 2.22, bayWidth, .05, .05, '#36303a', .12);
        at('dark', along, .7, bayWidth, .34, .05, '#3b3033', .12);
        at('trim', along + .18, 1.2, .025, .2, .035, '#b6a285', .14);
        // An interior shelf silhouette adds a lived-in scale without transparent layers.
        if (!coarse && !unlit && !shuttered && bay % 2 === 0) {
          at('dark', along, 1.25, bayWidth * .8, .055, .026, '#554944', .115);
          for (let bottle = 0; bottle < 3; bottle++) at('dark', along + (bottle - 1) * .34, 1.42, .08, .28, .026, '#5e5048', .117);
        }
      }
      at('stone', 0, 2.77, length - .2, .26, .12, stone, .05);
      if (index % 3 !== 0) {
        // Canopy has safe walking clearance; it extends less than half a metre.
        at('dark', 0, 2.99, length - .28, .09, .72, '#4b3040', .27);
        at('stone', 0, 2.87, length - .28, .22, .05, index % 2 ? '#6e4651' : '#405359', .6);
        const stripes = coarse ? 0 : Math.min(12, Math.floor(length / .6));
        for (let stripe = 0; stripe < stripes; stripe++) at('metal', (stripe - (stripes - 1) / 2) * .6, 2.87, .025, .22, .06, '#a4978d', .61);
      }
      // Select one prominent entrance per building, plus the near-spawn streets.
      const near = Math.hypot(x - city.spawn.x * S, z - city.spawn.y * S) < 70;
      if ((face === 3 || face === 0) && (near || index % (coarse ? 5 : 3) === 0)) {
        const signWidth = Math.min(4.7, length - .7), signY = Math.min(h - .5, 3.75);
        const row = { x: x + sx + (sideways ? direction * .16 : 0), y: signY, z: z + sz + (sideways ? 0 : direction * .16), w: signWidth, h: .88, rotation: sideways ? direction * Math.PI / 2 : direction < 0 ? Math.PI : 0 };
        signRows[(index + face) % signSpecs.length].push(row);
        at('dark', 0, signY, signWidth + .12, 1, .12, '#15141c', .09);
      }
    }
  }

  // Lamp housings and suspended cables add a recognisable human scale without occupying the road.
  const wirePositions = [];
  for (let i = 0; i < city.lamps.length; i++) {
    const l = city.lamps[i], x = l.x * S, z = l.y * S;
    // The tiny posts occupy the existing corner lamp locations, outside road lanes.
    push('metal', x, 1.64, z, .065, 3.28, .065, '#43434c');
    push('dark', x, 3.35, z, .38, .2, .38, '#292733');
    push('trim', x, 3.23, z, .22, .025, .22, '#cfb39c');
    if (i % 4 === 0 && i + 1 < city.lamps.length) {
      const next = city.lamps[i + 1], ex = next.x * S, ez = next.y * S;
      const segments = coarse ? 8 : 14;
      for (let j = 0; j < segments; j++) {
        for (const t of [j / segments, (j + 1) / segments]) wirePositions.push(x + (ex - x) * t, 4.3 - Math.sin(t * Math.PI) * .5, z + (ez - z) * t);
      }
      push('metal', x, 3.8, z, .045, 1.1, .045, '#43434c');
      push('metal', ex, 3.8, ez, .045, 1.1, .045, '#43434c');
    }
  }
  if (wirePositions.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(wirePositions, 3));
    const m = new THREE.LineBasicMaterial({ color: '#252330', transparent: true, opacity: .85 }); resources.add(g); resources.add(m);
    const wires = new THREE.LineSegments(g, m); root.add(wires);
  }

  const matrix = new THREE.Matrix4(), quaternion = new THREE.Quaternion(), axis = new THREE.Vector3(0, 1, 0), position = new THREE.Vector3(), scale = new THREE.Vector3(), color = new THREE.Color();
  let instanceCount = 0;
  for (const [key, rows] of batches) {
    const mesh = new THREE.InstancedMesh(geometry, materials[key], rows.length); mesh.name = `city-detail-${key}`;
    rows.forEach((r, i) => { position.set(r.x, r.y, r.z); scale.set(r.w, r.h, r.d); quaternion.setFromAxisAngle(axis, r.rotation); matrix.compose(position, quaternion, scale); mesh.setMatrixAt(i, matrix); mesh.setColorAt(i, color.set(r.color)); });
    mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.computeBoundingSphere(); root.add(mesh); instanceCount += rows.length;
  }

  for (let i = 0; i < signSpecs.length; i++) {
    const rows = signRows[i]; if (!rows.length) continue;
    const [name, description, ink] = signSpecs[i], c = document.createElement('canvas'); c.width = 768; c.height = 144; const g = c.getContext('2d');
    g.fillStyle = '#14151c'; g.fillRect(0, 0, c.width, c.height); g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(8, 8, c.width - 16, c.height - 16);
    g.fillStyle = ink; g.textAlign = 'center'; g.font = '700 54px sans-serif'; g.fillText(name, c.width / 2, 70); g.font = '18px monospace'; g.fillStyle = '#d4c9ba'; g.fillText(description, c.width / 2, 109);
    const texture = new THREE.CanvasTexture(c); texture.colorSpace = THREE.SRGBColorSpace; resources.add(texture);
    const mat = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false }); resources.add(mat);
    const mesh = new THREE.InstancedMesh(plane, mat, rows.length); mesh.name = `city-sign-${name}`;
    rows.forEach((r, j) => { position.set(r.x, r.y, r.z); scale.set(r.w, r.h, 1); quaternion.setFromAxisAngle(axis, r.rotation); matrix.compose(position, quaternion, scale); mesh.setMatrixAt(j, matrix); });
    mesh.computeBoundingSphere(); root.add(mesh); instanceCount += rows.length;
  }

  // Faux wet-road bounce is a local illustrated light texture, not a planar reflection pass.
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height);
  for (let i = 0; i < 130; i++) {
    const yy = random() * c.height, fade = 1 - Math.abs(yy / c.height * 2 - 1), ww = (15 + random() * 50) * fade;
    g.fillStyle = `rgba(255,255,255,${(.03 + random() * .1) * fade})`; g.fillRect(64 - ww * .5 + (random() - .5) * 15, yy, ww, 1 + random() * 3);
  }
  const reflectionTexture = new THREE.CanvasTexture(c); resources.add(reflectionTexture);
  const reflectionMaterial = new THREE.MeshBasicMaterial({ map: reflectionTexture, transparent: true, opacity: .6, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -1, toneMapped: false }); resources.add(reflectionMaterial);
  const reflectionRows = city.lamps.filter((_, i) => i % (coarse ? 3 : 2) === 0), reflections = new THREE.InstancedMesh(plane, reflectionMaterial, reflectionRows.length);
  quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  reflectionRows.forEach((l, i) => { position.set(l.x * S, .022, l.y * S); scale.set(4.5, 6.5, 1); matrix.compose(position, quaternion, scale); reflections.setMatrixAt(i, matrix); reflections.setColorAt(i, color.set(l.c).multiplyScalar(.6)); });
  reflections.computeBoundingSphere(); reflections.name = 'city wet-light patches'; root.add(reflections);
  return {
    root,
    stats: { drawCalls: root.children.length, instances: instanceCount + reflectionRows.length, signTextures: signSpecs.length },
    update({ time = 0 } = {}) { reflectionMaterial.opacity = reduced ? .56 : .56 + Math.sin(time * .6) * .015; },
    dispose() { root.removeFromParent(); root.traverse(object => { if (object.isInstancedMesh) object.dispose(); }); for (const resource of resources) resource.dispose(); },
  };
}
