// Cyberdigital Disco (Baracus, Dec 13), authored by Ben Amuwo: "flip it, spin it, skin it, and keep the
// cyberdigital disco going". Dance on the Long Street for two seconds and the city remixes itself: the moon
// becomes a turning disco ball sweeping hairline beams, the street under you lights up as a dance floor of
// beat squares, the lanterns pulse magenta / acid yellow / cyan, and every eight beats your dance flips and
// the camera turns a quarter round you. A remix of what exists, no new heavy systems. Photosensitive-safe:
// at most one pulse a beat at 112 BPM (under 2 a second), no strobing; reduced motion holds still colours.

export const DISCO = Object.freeze({ bpm: 112, arm: 2, max: 20, radius: 12, tile: 1.5, tag: ['ON THE BEAT', 'Ọjà Disco', 'Flip it, spin it, skin it.'] });
export const TRIAD = Object.freeze(['#ff2a6d', '#f7ef6a', '#7ef9ff']);
export const beatAt = (t, bpm = DISCO.bpm) => { const b = t * bpm / 60; return { beat: Math.floor(b), phase: b - Math.floor(b) }; };
export const flipped = beat => Math.floor(beat / 8) % 2 === 1;
export const pulsesPerSecond = (bpm = DISCO.bpm) => bpm / 60;
// The disco is on after two seconds of dancing, for at most twenty.
export const discoOn = (danceFor, onFor) => danceFor >= DISCO.arm && onFor < DISCO.max;

function ballTexture(THREE) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  g.save(); g.beginPath(); g.arc(64, 64, 62, 0, Math.PI * 2); g.clip();
  for (let y = 0; y < 128; y += 9) for (let x = 0; x < 128; x += 9) { const k = (Math.sin(x * 1.7 + y * 2.3) + 1) / 2; g.fillStyle = `rgb(${150 + k * 105},${150 + k * 100},${170 + k * 85})`; g.fillRect(x, y, 8, 8); }
  g.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function createDisco({ THREE, scene, camera, reduced = false, lanterns = null }) {
  const R = DISCO.radius, T = DISCO.tile, n = Math.ceil(R / T), cells = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (Math.hypot(i, j) * T <= R) cells.push([i, j]);
  const floor = new THREE.InstancedMesh(new THREE.PlaneGeometry(T * .9, T * .9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), cells.length);
  floor.frustumCulled = false; floor.visible = false; scene.add(floor);
  const ball = new THREE.Sprite(new THREE.SpriteMaterial({ map: ballTexture(THREE), fog: false, depthWrite: false, toneMapped: false })); ball.scale.setScalar(26); ball.visible = false; ball.renderOrder = -3; scene.add(ball);
  const beamGeo = new THREE.BufferGeometry(); beamGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(6 * 6), 3)); beamGeo.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(6 * 6), 3));
  const beams = new THREE.LineSegments(beamGeo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .5, fog: false, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  beams.frustumCulled = false; beams.visible = false; scene.add(beams);
  const md = new THREE.Vector3(-.45, .38, -.8).normalize(), m = new THREE.Matrix4(), col = new THREE.Color(), cols = TRIAD.map(h => new THREE.Color(h)), white = new THREE.Color('#ffffff');
  const lanternMat = lanterns?.material, lanternBase = lanternMat ? lanternMat.color.clone() : null;
  return {
    floor, ball,
    update(me, t, level) {
      const on = level > .01; floor.visible = ball.visible = beams.visible = on;
      if (lanternMat) { if (!on) lanternMat.color.copy(lanternBase); }
      if (!on) return;
      const { beat, phase } = reduced ? { beat: 0, phase: .5 } : beatAt(t), hit = reduced ? .6 : .45 + .55 * Math.exp(-phase * 5);
      const ox = Math.round(me.x / T) * T, oz = Math.round(me.z / T) * T;
      cells.forEach(([i, j], k) => { m.makeTranslation(ox + i * T, .06, oz + j * T); floor.setMatrixAt(k, m);
        const d = Math.hypot(i, j) * T / R; col.copy(cols[((i + j + beat) % 3 + 3) % 3]).multiplyScalar(hit * (1 - d * .8) * level); floor.setColorAt(k, col); });
      floor.instanceMatrix.needsUpdate = true; floor.instanceColor.needsUpdate = true;
      ball.position.copy(camera.position).addScaledVector(md, 300); if (!reduced) ball.material.rotation = t * .5; ball.material.opacity = level;
      // Hairline beams from the ball to the street around you, sweeping slowly.
      const p = beamGeo.attributes.position, c = beamGeo.attributes.color;
      for (let b = 0; b < 6; b++) { const a = (reduced ? 0 : t * .6) + b / 6 * Math.PI * 2, r = 6 + (b % 3) * 4;
        p.setXYZ(b * 2, ball.position.x, ball.position.y, ball.position.z); p.setXYZ(b * 2 + 1, me.x + Math.cos(a) * r, 0, me.z + Math.sin(a) * r);
        col.copy(cols[b % 3]).multiplyScalar(level); c.setXYZ(b * 2, col.r * .2, col.g * .2, col.b * .2); c.setXYZ(b * 2 + 1, col.r, col.g, col.b); }
      p.needsUpdate = c.needsUpdate = true;
      if (lanternMat) lanternMat.color.copy(white).lerp(cols[beat % 3], .55 * level).multiplyScalar(reduced ? 1 : .85 + hit * .35);
    },
  };
}
