// ASTRAL TIDES (Baracus, Dec 13). authored by Ben Amuwo: "i'm an orca", "#ASTRALTIDES. #AUTHORSHIP".
// Ben once said we are alone in these astral tides; this is the answer. Stand still and look up at the
// Galactic Orca for a few seconds: the stars roll like a tide, the orca breaches up through the crest,
// glides low over the Long Street above the lantern strings, and a line appears: "You are not alone in
// these tides." Then it rises home. Wonder, not power: nothing is touched, struck or knocked.
// Rules and timeline are pure (tested); createAstralTides draws the tide and moves the orca-sky group.

export const TIDES = Object.freeze({ look: 3, gift: 10, key: 'ilu.astralTides.seen',
  line: 'You are not alone in these tides.', credit: 'ASTRAL TIDES · authored by Ben Amuwo · the orca is the Author' });
// Timeline (seconds): hold, breach (fast), glide (slow), rise, credit. Timing contrast on purpose.
export const TIDE_BEATS = Object.freeze({ hold: 1.2, breach: 2.0, glide: 5.6, rise: 7.4, end: 9.5 });

export function tidesShouldStart({ lookFor = 0, played = false, duel = false, midnight = 0, busy = false }) {
  return !played && !duel && !busy && midnight < .3 && lookFor >= TIDES.look;
}

// Looking up = camera pitched up (negative) and the orca on screen. Still, not moving.
export function lookingUp({ pitch, still, onScreen }) { return still && pitch <= -.1 && onScreen; }

export function tidePhase(t) {
  const B = TIDE_BEATS;
  if (t < B.hold) return { name: 'hold', k: t / B.hold };
  if (t < B.breach) return { name: 'breach', k: (t - B.hold) / (B.breach - B.hold) };
  if (t < B.glide) return { name: 'glide', k: (t - B.breach) / (B.glide - B.breach) };
  if (t < B.rise) return { name: 'rise', k: (t - B.glide) / (B.rise - B.glide) };
  if (t < B.end) return { name: 'credit', k: (t - B.rise) / (B.end - B.rise) };
  return { name: 'done', k: 1 };
}

const ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
const bez = (a, b, c, t) => a * (1 - t) * (1 - t) + 2 * b * (1 - t) * t + c * t * t;

// Where the orca's sky group sits (camera-relative, x/z rotated by facing) and how large, at time t.
export function orcaPose(t, home) {
  const { name, k } = tidePhase(t), low = { x: 0, y: 24, z: -55, s: .2 }, over = { x: 0, y: 26, z: 40, s: .2 };
  if (name === 'hold') return { ...home, s: 1 };
  if (name === 'breach') { const e = ease(k); return { x: 0, y: bez(home.y, home.y + 90, low.y, e), z: bez(home.z, -160, low.z, e), s: 1 + (low.s - 1) * e }; }
  if (name === 'glide') { const e = k; return { x: Math.sin(e * Math.PI) * 6, y: low.y + Math.sin(e * Math.PI) * 4, z: low.z + (over.z - low.z) * e, s: low.s }; }
  if (name === 'rise') { const e = ease(k); return { x: 0, y: bez(over.y, home.y + 120, home.y, e), z: bez(over.z, 40, home.z, e), s: over.s + (1 - over.s) * e }; }
  return { ...home, s: 1 };
}

export function createAstralTides({ THREE, scene, camera, reduced = false }) {
  // The tide: a wide dome of faint stars around the camera; a brighter crest rolls across them.
  const N = 900, pos = new Float32Array(N * 3), col = new Float32Array(N * 3), base = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tint = [new THREE.Color('#7ef9ff'), new THREE.Color('#c4b5e2'), new THREE.Color('#f4f1fb')];
  for (let i = 0; i < N; i++) { const az = rnd() * Math.PI * 2, el = .12 + rnd() * 1.2, r = 380;
    pos.set([Math.cos(az) * Math.cos(el) * r, Math.sin(el) * r, Math.sin(az) * Math.cos(el) * r], i * 3); base.push({ az, c: tint[i % 3] }); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const tide = new THREE.Points(geo, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 1, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  tide.frustumCulled = false; tide.visible = false; tide.renderOrder = -5; scene.add(tide);
  function crest(front, strength) {
    const c = geo.attributes.color;
    for (let i = 0; i < N; i++) { const d = Math.atan2(Math.sin(base[i].az - front), Math.cos(base[i].az - front)), g = Math.exp(-d * d * 9) * strength, f = .08 + g;
      c.setXYZ(i, base[i].c.r * f, base[i].c.g * f, base[i].c.b * f); }
    c.needsUpdate = true;
  }
  // The line and the credit: one quiet card, Space Grotesk / Georgia italic in the author sites' palette.
  const card = document.createElement('div'); card.className = 'astral-card'; card.setAttribute('role', 'status'); card.hidden = true;
  card.innerHTML = '<em></em><small></small>'; document.querySelector('.three-wrap, main, body').appendChild(card);
  const say = (line, credit) => { card.hidden = false; card.querySelector('em').textContent = line; card.querySelector('small').textContent = credit || ''; card.classList.toggle('credit', Boolean(credit)); };
  return {
    tide, card, say, hide: () => { card.hidden = true; },
    update(t, facing) {
      const on = t >= 0 && t < TIDE_BEATS.end; tide.visible = on; if (!on) return;
      tide.position.copy(camera.position);
      if (reduced) { crest(facing, .4); return; }
      // The crest rolls toward you through the hold and breach, then fades as the orca glides.
      const p = tidePhase(t), front = facing + Math.PI * (1 - Math.min(1, t / TIDE_BEATS.breach)) * .9;
      crest(front, p.name === 'hold' || p.name === 'breach' ? 1 : Math.max(0, 1 - (t - TIDE_BEATS.breach) / 3));
    },
  };
}
