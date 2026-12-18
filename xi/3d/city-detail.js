// Operation Crystal Fidelity · Reconstructed Ilú architectural detail & reference block.
// Seeded, instanced, 100% original procedural Three.js geometry and PBR canvas textures.
// Strictly preserves existing building footprints, collision boundaries, and roof heights.
import { TILE, T, rng } from '../world.js';
import { createCrystalMaterials, CRYSTAL_PALETTE } from './crystal-materials.js';

export function createCityDetail({ THREE, scene, city, S, coarse = false, reduced = false }) {
  const root = new THREE.Group();
  root.name = 'Ilu crystal architectural detail';
  scene.add(root);

  const random = rng(city.seed ^ 0x31a7c4);
  const crystal = createCrystalMaterials(THREE, { coarse });
  const batches = new Map();
  const resources = new Set();
  const track = r => { resources.add(r); return r; };

  const boxGeo = track(new THREE.BoxGeometry(1, 1, 1));
  const planeGeo = track(new THREE.PlaneGeometry(1, 1));
  const cylGeo = track(new THREE.CylinderGeometry(0.5, 0.5, 1, 12));
  const foliageGeo = track(new THREE.DodecahedronGeometry(0.5, 1));

  const materials = {
    concrete: crystal.materials.concrete,
    bronze: crystal.materials.darkBronze,
    obsidian: crystal.materials.obsidianMetal,
    gold: crystal.materials.brushedGold,
    fabric: crystal.materials.fabric,
    lattice: crystal.materials.lattice,
    glass: crystal.materials.glassWarm,
    glow: crystal.materials.emissiveWarm,
    foliage: track(new THREE.MeshStandardMaterial({ color: '#142620', roughness: 0.85, metalness: 0.05 })),
  };
  materials.foliage.userData.ink = true;

  const push = (type, x, y, z, w, h, d, color, rotation = 0) => {
    if (!batches.has(type)) batches.set(type, []);
    batches.get(type).push({ x, y, z, w, h, d, color, rotation });
  };

  const stoneTones = ['#2c2d38', '#262934', '#312c34', '#342e2b', '#232b32'];
  const warmInteriors = ['#e8b372', '#d9985a', '#c88c5e', '#d6b488', '#b87a6e'];
  const coolInteriors = ['#2e4352', '#263442', '#353a48'];
  const awningTones = ['#5e1c2a', '#26343c', '#3c2e28', '#2c2230'];

  const signSpecs = [
    ['LATE PLATE', 'KITCHEN OPEN · TAKE YOUR TIME', CRYSTAL_PALETTE.gold, '味'],
    ['SIDE A', 'RECORDS · LISTENING ROOM', CRYSTAL_PALETTE.crimsonGlow, '音'],
    ['COMMON GROUND', 'TEA · CONVERSATION · NIGHT', CRYSTAL_PALETTE.ivory, '道'],
    ['THREAD / 02', 'TAILOR · REPAIR · RETURN', CRYSTAL_PALETTE.gold, '織'],
    ['NIGHT CLASS', 'OPEN PRACTICE · ALL WELCOME', CRYSTAL_PALETTE.ivory, '如'],
    ['PAPER MOON', 'BOOKS · USED & LOVED', CRYSTAL_PALETTE.amberSoft, '月'],
  ];
  const signRows = signSpecs.map(() => []);

  const spawnX = city.spawn.x * S;
  const spawnZ = city.spawn.y * S;

  const exposed = (b, face) => {
    const x = face === 0 ? b.x0 - 2 : face === 1 ? b.x1 + 2 : (b.x0 + b.x1) / 2;
    const z = face === 2 ? b.y0 - 2 : face === 3 ? b.y1 + 2 : (b.y0 + b.y1) / 2;
    const tx = Math.floor(x / TILE), tz = Math.floor(z / TILE);
    if (tx < 0 || tz < 0 || tx >= city.N || tz >= city.N) return true;
    return city.tiles[tz * city.N + tx] !== T.BUILD;
  };

  // ── 1. Architectural Façades: Monumental Cyberafrofuturist Concrete, Balconies, Recessed Bays
  for (let index = 0; index < city.buildings.length; index++) {
    const b = city.buildings[index];
    const x = (b.x0 + b.x1) * 0.5 * S;
    const z = (b.y0 + b.y1) * 0.5 * S;
    const w = (b.x1 - b.x0) * S - 0.2;
    const d = (b.y1 - b.y0) * S - 0.2;
    const h = b.h * 4;
    const stone = stoneTones[index % stoneTones.length];
    const distFromSpawn = Math.hypot(x - spawnX, z - spawnZ);
    const isHeroBlock = distFromSpawn < 68;

    // Stepped monumental roof cornice & plinth base (flush below real roof plane)
    push('concrete', x, h - 0.24, z, w + 0.18, 0.34, d + 0.18, stone);
    push('bronze', x, h - 0.44, z, w + 0.24, 0.06, d + 0.24, '#3d3328');
    push('obsidian', x, 0.26, z, w + 0.12, 0.52, d + 0.12, '#14151d');

    for (let face = 0; face < 4; face++) {
      if (!exposed(b, face)) continue;
      const sideways = face < 2;
      const length = sideways ? d : w;
      const direction = face % 2 ? 1 : -1;
      const sx = sideways ? direction * (w / 2 + 0.025) : 0;
      const sz = sideways ? 0 : direction * (d / 2 + 0.025);
      const at = (type, along, yy, span, hh, depth, color, outward = 0) => push(
        type,
        x + sx + (sideways ? direction * outward : along),
        yy,
        z + sz + (sideways ? along : direction * outward),
        sideways ? depth : span,
        hh,
        sideways ? span : depth,
        color
      );

      // Vertical fluted architectural pilasters framing each structural bay
      for (const edge of [-1, 1]) {
        at('concrete', edge * (length / 2 - 0.22), h / 2, 0.34, h - 0.16, 0.24, stone, 0.07);
        if (isHeroBlock) {
          // Brushed bronze vertical reveal inlaid in hero-block corner pilasters
          at('bronze', edge * (length / 2 - 0.22), h / 2, 0.05, h - 0.6, 0.04, '#6b5332', 0.195);
        }
      }

      // Horizontal floor stringcourses, cantilevered balconies & Adire bronze lattice screens
      for (let yy = 3.2; yy < h - 0.8; yy += 3.3) {
        at('concrete', 0, yy, length + 0.10, 0.20, 0.28, stone, 0.07);
        if (isHeroBlock || (index + face) % 3 === 0) {
          if (yy > 5.0 && length > 5.5) {
            const balSpan = Math.min(length * 0.42, 4.6);
            const balOffset = ((index + Math.round(yy)) % 2 ? 1 : -1) * length * 0.16;
            // Cantilevered concrete balcony slab + dark bronze top rail + Adire lattice screen
            at('concrete', balOffset, yy - 0.12, balSpan, 0.14, 0.68, stone, 0.28);
            at('lattice', balOffset, yy + 0.42, balSpan - 0.08, 0.86, 0.06, '#a88856', 0.56);
            at('bronze', balOffset, yy + 0.88, balSpan, 0.06, 0.09, '#4c3e2c', 0.56);
            // Warm recessed interior terrace doorway behind balcony
            if (isHeroBlock && !coarse) {
              at('obsidian', balOffset, yy + 0.95, balSpan * 0.44, 1.9, 0.10, '#0a0b11', 0.05);
              at('glass', balOffset, yy + 0.95, balSpan * 0.38, 1.72, 0.03, warmInteriors[(index + face) % warmInteriors.length], 0.115);
            }
          }
        }
      }

      // Vertical architectural drainage/conduit rib
      if ((index + face) % 2 === 0) {
        at('obsidian', -length * 0.38, h / 2, 0.055, h - 0.5, 0.08, '#262832', 0.09);
      }

      // ── Ground-Floor Recessed Colonnade & Inhabited Shopfronts
      if (h < 3.2 || length < 3.6) continue;
      const bays = Math.max(1, Math.min(coarse ? 3 : 5, Math.floor(length / 3.0)));
      const bayPitch = (length - 0.8) / bays;
      const bayWidth = Math.min(2.35, bayPitch - 0.26);
      const warm = warmInteriors[(index + face) % warmInteriors.length];
      const cool = coolInteriors[(index + face) % coolInteriors.length];

      // Continuous dark recessed colonnade lintel & stone transoms
      at('concrete', 0, 2.86, length - 0.10, 0.34, 0.36, stone, 0.12);
      if (isHeroBlock) {
        at('bronze', 0, 2.68, length - 0.24, 0.05, 0.06, '#7a5f39', 0.29);
      }

      for (let bay = 0; bay < bays; bay++) {
        const along = (bay - (bays - 1) / 2) * bayPitch;
        const condition = ((b.seed >>> 0) + face * 17 + bay * 13) % 19;
        const unlit = condition < 4;
        const shuttered = condition >= 4 && condition < 7;

        // Deep obsidian recess frame + intermediate masonry pier
        at('obsidian', along, 1.48, bayWidth + 0.18, 2.38, 0.16, '#090a10', 0.05);
        // Illuminated warm inhabited interior placed proud of the obsidian backplate
        at('glass', along, 1.50, bayWidth, 2.16, 0.03, unlit ? cool : shuttered ? '#36414c' : warm, 0.138);

        if (shuttered) {
          const slats = coarse ? 5 : 8;
          for (let slat = 0; slat < slats; slat++) {
            at('obsidian', along, 0.58 + slat * (1.88 / slats), bayWidth, 0.05, 0.04, '#242934', 0.168);
          }
        }
        // Bronze vertical mullion, transom bar, lower stone bulkhead, and brass door pull
        at('bronze', along, 1.50, 0.065, 2.22, 0.08, '#2d282c', 0.168);
        at('bronze', along, 2.24, bayWidth + 0.04, 0.055, 0.08, '#2d282c', 0.168);
        at('concrete', along, 0.42, bayWidth + 0.06, 0.46, 0.10, '#1e202b', 0.168);
        at('glow', along + 0.22, 1.18, 0.028, 0.26, 0.035, CRYSTAL_PALETTE.gold, 0.205);
      }

      // Layered woven fabric awning with bronze brackets (safe walking clearance)
      if (index % 3 !== 0) {
        const awningColor = awningTones[(index + face) % awningTones.length];
        at('fabric', 0, 3.04, length - 0.36, 0.10, 0.86, awningColor, 0.38);
        at('fabric', 0, 2.90, length - 0.36, 0.24, 0.05, awningColor, 0.79);
        // Subtle bronze valance trim & structural support arms
        at('bronze', 0, 2.79, length - 0.38, 0.035, 0.04, '#7d623b', 0.80);
        for (const end of [-0.42, 0, 0.42]) {
          at('obsidian', end * (length - 0.5), 2.94, 0.04, 0.05, 0.78, '#1a1c24', 0.38);
        }
      }

      // Editorial architectural signage on Hero Block & prominent corners
      if ((face === 3 || face === 0) && (isHeroBlock || index % (coarse ? 5 : 3) === 0)) {
        const signWidth = Math.min(4.4, length - 0.8);
        const signY = Math.min(h - 0.7, 3.85);
        const row = {
          x: x + sx + (sideways ? direction * 0.22 : 0),
          y: signY,
          z: z + sz + (sideways ? 0 : direction * 0.22),
          w: signWidth,
          h: 0.92,
          rotation: sideways ? direction * Math.PI / 2 : direction < 0 ? Math.PI : 0,
        };
        signRows[(index + face) % signSpecs.length].push(row);
        at('obsidian', 0, signY, signWidth + 0.14, 1.04, 0.14, '#0c0d14', 0.12);
      }

      // ── Hero Block Street Furniture (Benches, Bollards, Planters on safe sidewalk apron)
      if (isHeroBlock && !coarse && length >= 7.5 && (face === 0 || face === 1 || face === 2 || face === 3)) {
        const benchAt = (along) => {
          // Carved obsidian stone bench with warm cedar-bronze seat slat & subtle under-glow
          at('obsidian', along, 0.24, 1.65, 0.46, 0.52, '#181a24', 1.18);
          at('bronze', along, 0.48, 1.72, 0.07, 0.58, '#5f4830', 1.18);
        };
        if ((index + face) % 2 === 0) benchAt(length * 0.22);
        // Architectural stone planter + dark sculpted foliage
        const planterAlong = -length * 0.26;
        at('concrete', planterAlong, 0.34, 0.96, 0.68, 0.96, '#232530', 1.15);
        at('bronze', planterAlong, 0.68, 1.02, 0.05, 1.02, '#695232', 1.15);
        push('foliage',
          x + sx + (sideways ? direction * 1.15 : planterAlong),
          1.22,
          z + sz + (sideways ? planterAlong : direction * 1.15),
          1.05, 1.25, 1.05, '#193129'
        );
        // Low bronze sidewalk bollards
        for (const bOff of [-length * 0.42, length * 0.42]) {
          push('cylBronze',
            x + sx + (sideways ? direction * 1.65 : bOff),
            0.38,
            z + sz + (sideways ? bOff : direction * 1.65),
            0.14, 0.76, 0.14, '#2a2832'
          );
          push('glow',
            x + sx + (sideways ? direction * 1.65 : bOff),
            0.70,
            z + sz + (sideways ? bOff : direction * 1.65),
            0.15, 0.04, 0.15, CRYSTAL_PALETTE.amberWarm
          );
        }
      }
    }
  }

  // ── 2. Architectural Hooded Streetlamps & Suspended Cateneries (NO Neon Lollipop Balls)
  const wirePositions = [];
  const poolRows = [];
  for (let i = 0; i < city.lamps.length; i++) {
    const l = city.lamps[i];
    const lx = l.x * S, lz = l.y * S;
    const isCrimsonAccent = i % 5 === 0;
    const lampTint = isCrimsonAccent ? '#d9364f' : '#f2c17e';

    // Fluted dark-bronze lamp base, tapered pole, cantilevered hood, and recessed downward emitter
    push('cylBronze', lx, 0.32, lz, 0.22, 0.64, 0.22, '#1c1d26');
    push('cylBronze', lx, 2.05, lz, 0.09, 3.60, 0.09, '#2b2c36');
    push('obsidian', lx, 3.88, lz, 0.56, 0.12, 0.24, '#14151e');
    push('bronze', lx, 3.96, lz, 0.60, 0.04, 0.28, '#6e5534');
    push('glow', lx, 3.80, lz, 0.40, 0.04, 0.14, lampTint);

    if (i % (coarse ? 3 : 2) === 0) {
      poolRows.push({ x: lx, z: lz, c: lampTint, w: isCrimsonAccent ? 4.2 : 5.2, d: isCrimsonAccent ? 4.8 : 6.0 });
    }

    if (i % 4 === 0 && i + 1 < city.lamps.length) {
      const next = city.lamps[i + 1], ex = next.x * S, ez = next.y * S;
      if (Math.hypot(ex - lx, ez - lz) < 38) {
        const segments = coarse ? 6 : 12;
        for (let j = 0; j < segments; j++) {
          for (const t of [j / segments, (j + 1) / segments]) {
            wirePositions.push(lx + (ex - lx) * t, 4.15 - Math.sin(t * Math.PI) * 0.42, lz + (ez - lz) * t);
          }
        }
      }
    }
  }

  if (wirePositions.length) {
    const g = track(new THREE.BufferGeometry());
    g.setAttribute('position', new THREE.Float32BufferAttribute(wirePositions, 3));
    const m = track(new THREE.LineBasicMaterial({ color: '#1b1d28', transparent: true, opacity: 0.72 }));
    root.add(new THREE.LineSegments(g, m));
  }

  // ── 2b. Hanging Crimson & Amber Lacquer Lanterns under Hero-Block Eaves
  for (let i = 0; i < city.lamps.length; i++) {
    const l = city.lamps[i];
    const lx = l.x * S, lz = l.y * S;
    if (Math.hypot(lx - spawnX, lz - spawnZ) > 58) continue;
    const sideOff = lx < spawnX ? -1.4 : 1.4;
    const isRed = i % 2 === 0;
    push('cylBronze', lx + sideOff, 3.05, lz, 0.03, 0.36, 0.03, '#2d2520');
    push('glow', lx + sideOff, 2.74, lz, 0.24, 0.34, 0.24, isRed ? '#e0304a' : '#f0b66c');
    push('obsidian', lx + sideOff, 2.93, lz, 0.28, 0.05, 0.28, '#12121a');
    push('obsidian', lx + sideOff, 2.55, lz, 0.26, 0.05, 0.26, '#12121a');
  }

  // ── 3. Instantiate Batches
  const matrix = new THREE.Matrix4(), quaternion = new THREE.Quaternion();
  const axis = new THREE.Vector3(0, 1, 0), position = new THREE.Vector3(), scale = new THREE.Vector3(), color = new THREE.Color();
  let instanceCount = 0;

  const geoFor = key => key === 'cylBronze' ? cylGeo : key === 'foliage' ? foliageGeo : boxGeo;
  const matFor = key => key === 'cylBronze' ? materials.bronze : materials[key];

  for (const [key, rows] of batches) {
    const mesh = new THREE.InstancedMesh(geoFor(key), matFor(key), rows.length);
    mesh.name = `city-crystal-${key}`;
    mesh.userData.ink = true;
    rows.forEach((r, i) => {
      position.set(r.x, r.y, r.z);
      scale.set(r.w, r.h, r.d);
      quaternion.setFromAxisAngle(axis, r.rotation);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, color.set(r.color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    instanceCount += rows.length;
  }

  // Editorial signs
  for (let i = 0; i < signSpecs.length; i++) {
    const rows = signRows[i];
    if (!rows.length) continue;
    const [title, subtitle, accent, glyph] = signSpecs[i];
    const mat = crystal.makeEditorialSign(title, subtitle, accent, glyph);
    const mesh = new THREE.InstancedMesh(planeGeo, mat, rows.length);
    mesh.name = `city-sign-${title}`;
    mesh.userData.ink = true;
    rows.forEach((r, j) => {
      position.set(r.x, r.y, r.z);
      scale.set(r.w, r.h, 1);
      quaternion.setFromAxisAngle(axis, r.rotation);
      matrix.compose(position, quaternion, scale);
      mesh.setMatrixAt(j, matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
    root.add(mesh);
    instanceCount += rows.length;
  }

  // Motivated soft downward lamp light pools on wet pavement
  const pools = new THREE.InstancedMesh(planeGeo, crystal.materials.lightPool, Math.max(1, poolRows.length));
  pools.count = poolRows.length;
  pools.name = 'city motivated light pools';
  pools.userData.ink = true;
  quaternion.setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  poolRows.forEach((p, i) => {
    position.set(p.x, 0.028, p.z);
    scale.set(p.w, p.d, 1);
    matrix.compose(position, quaternion, scale);
    pools.setMatrixAt(i, matrix);
    pools.setColorAt(i, color.set(p.c).multiplyScalar(0.55));
  });
  pools.instanceMatrix.needsUpdate = true;
  if (pools.instanceColor) pools.instanceColor.needsUpdate = true;
  pools.computeBoundingSphere();
  root.add(pools);

  // ── 4. Overhead Street-Spanning Luminous Archways & Astral Constellation Holo-Art (Cyberpunk 2077 × Maitrādvaita)
  const archSpecs = [
    { z: spawnZ - 14, y: 6.2, main: 'ÌLÚ · 不二 · 24H', sub: 'THE LONG STREET · NIGHT MARKET', col: '#e83852' },
    { z: spawnZ - 38, y: 6.6, main: '如實 · ỌJÀ NIGHT', sub: 'WARM WINDOWS · OPEN LATE', col: '#cfa663' },
    { z: spawnZ + 18, y: 6.2, main: 'STILLPOINT · 道', sub: 'ROOFTOP SANCTUARY AHEAD', col: '#68d4e8' },
  ];
  const archTrussMat = materials.obsidian;
  for (const a of archSpecs) {
    const archMat = crystal.makeArchSign(a.main, a.sub, a.col);
    const sign = new THREE.Mesh(planeGeo, archMat);
    sign.position.set(spawnX, a.y, a.z);
    sign.scale.set(9.4, 1.72, 1);
    root.add(sign);
    // Structural dark-bronze overhead truss bar spanning between opposing façades
    const bar = new THREE.Mesh(boxGeo, archTrussMat);
    bar.position.set(spawnX, a.y + 0.96, a.z);
    bar.scale.set(14.5, 0.12, 0.14);
    bar.userData.ink = true;
    root.add(bar);
  }

  // Towering astral constellation holographic art panel echoing the frozen front page's Two Crowns
  const holoMat = crystal.makeConstellationHolo();
  const holo = new THREE.Mesh(planeGeo, holoMat);
  holo.position.set(spawnX - 10.6, 12.2, spawnZ - 26);
  holo.scale.set(8.2, 12.3, 1);
  holo.rotation.y = 0.24;
  root.add(holo);

  // Subtle atmospheric street steam/mist wisps near hero-block curbs
  const mistMeshes = [];
  if (!coarse) {
    const mistCoords = [
      [spawnX - 5.2, 1.8, spawnZ - 9],
      [spawnX + 5.4, 2.0, spawnZ - 19],
      [spawnX - 5.0, 2.1, spawnZ - 31],
      [spawnX + 5.2, 1.7, spawnZ + 7],
    ];
    for (const [mx, my, mz] of mistCoords) {
      const m = new THREE.Mesh(planeGeo, crystal.materials.mist);
      m.position.set(mx, my, mz);
      m.scale.set(3.8, 3.6, 1);
      root.add(m);
      mistMeshes.push(m);
    }
  }

  return {
    root,
    stats: { drawCalls: root.children.length, instances: instanceCount + poolRows.length, signTextures: signSpecs.length },
    update({ time = 0 } = {}) {
      crystal.materials.lightPool.opacity = reduced ? 0.34 : 0.34 + Math.sin(time * 0.55) * 0.012;
    },
    dispose() {
      root.removeFromParent();
      root.traverse(object => { if (object.isInstancedMesh) object.dispose(); });
      for (const r of resources) r.dispose?.();
      crystal.dispose();
    },
  };
}
