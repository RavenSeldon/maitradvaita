// The city under the palace (Baracus, 2026-12-09 †). An original neon Afrofuturist skyline, painted once on a
// canvas. Indigo towers wear adire-style cloth on their facades (after Yoruba resist-dye, drawn fresh). Their crowns
// are rings of light shaped like the wheel, and the neon signs speak the palace's own words. The landmark is a
// tower shaped after an adé, the beaded crown a Yoruba oba wears, with a bird at its top: the palace's own crown,
// throwing one gold beam at the stars. Searchlights, flying cars, rain, bloom and the wet street give it weather.
// Cyberpunk 2077 and Afrofuturist cinema are the bar it aims at, never the source: no studio's names, glyphs, signs
// or silhouettes are used. It is seeded, so the city is the same city every visit. It is drawn once (again only if
// the window is resized), and nothing in it loops.
// The city is painted twice, asleep and awake (†). Both paints draw the same random numbers in the same order, so it
// is one city; awake, more windows burn in the aura's rose and gold, and the crown throws a wider beam. A knock sends
// one wave out from the door that wakes the city as it passes.

const SIGNS = ['如實', 'VĪRYA', '不二', 'Ẹ KÁÀBỌ̀', '道', '愛', 'AD ASTRA', 'OPEN 24/7', '☸', 'WORKING †'];
const NEON = ['#7ef9ff', '#ff2a6d', '#f7ef6a', '#e9b9ce', '#9ef0c4', '#e0452f', '#b18cff'];
const RGB = { cyan: '126,249,255', magenta: '255,42,109', gold: '242,196,109', violet: '177,140,255', rose: '233,185,206' };

function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function paintSkyline(canvas, { seed = 7, horizon = .72, signs = true, spire = null, weather = true, awake = false } = {}) {
  const dpr = Math.min(2, window.devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
  if (!W || !H) return;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const g = canvas.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const R = rng(seed), y0 = H * horizon, phone = W < 560, canFilter = 'filter' in g;
  const sx = spire == null ? null : W * (typeof spire === 'function' ? spire(W) : spire);

  // Sky: indigo to violet, a magenta-and-gold haze where the city breathes.
  const sky = g.createLinearGradient(0, 0, 0, y0);
  sky.addColorStop(0, '#020309'); sky.addColorStop(.5, '#0a0a26'); sky.addColorStop(.82, '#26103c'); sky.addColorStop(1, '#5c1a4c');
  g.fillStyle = sky; g.fillRect(0, 0, W, y0);
  for (let i = 0; i < Math.round(W * H / 4200); i++) { g.fillStyle = `rgba(255,246,216,${.12 + R() * .5})`; g.fillRect(R() * W, R() * y0 * .62, R() < .92 ? 1 : 1.7, R() < .92 ? 1 : 1.7); }
  const haze = g.createRadialGradient(W * .5, y0, 10, W * .5, y0, Math.max(W, H) * .75);
  haze.addColorStop(0, 'rgba(255,42,109,.34)'); haze.addColorStop(.35, 'rgba(247,239,106,.07)'); haze.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = haze; g.fillRect(0, 0, W, y0);
  if (awake) {
    const ax = sx ?? W * .5, aura = g.createRadialGradient(ax, y0 * .85, 10, ax, y0 * .85, Math.max(W, H) * .6);
    aura.addColorStop(0, 'rgba(233,185,206,.26)'); aura.addColorStop(.4, 'rgba(242,196,109,.09)'); aura.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = aura; g.fillRect(0, 0, W, y0);
  }
  // Cloud banks, lit from below by the city.
  for (let i = 0; i < 6; i++) {
    const cx = R() * W, cy = y0 * (.22 + R() * .4), rx = W * (.22 + R() * .3), ry = 14 + R() * 34, col = R() < .55 ? RGB.magenta : RGB.violet;
    g.save(); g.translate(cx, cy); g.scale(1, ry / rx);
    const cl = g.createRadialGradient(0, 0, 0, 0, 0, rx); cl.addColorStop(0, `rgba(${col},.11)`); cl.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cl; g.fillRect(-rx, -rx, rx * 2, rx * 2); g.restore();
  }

  // A beam of light: a long thin wedge that fades as it climbs.
  const beam = (x, y, angle, len, spread, col, a) => {
    const ex = x + Math.cos(angle) * len, ey = y + Math.sin(angle) * len, nx = -Math.sin(angle) * spread, ny = Math.cos(angle) * spread;
    const grd = g.createLinearGradient(x, y, ex, ey); grd.addColorStop(0, `rgba(${col},${a})`); grd.addColorStop(1, `rgba(${col},0)`);
    g.fillStyle = grd; g.beginPath(); g.moveTo(x - nx * .06, y - ny * .06); g.lineTo(ex - nx, ey - ny); g.lineTo(ex + nx, ey + ny); g.lineTo(x + nx * .06, y + ny * .06); g.closePath(); g.fill();
  };
  // Searchlights in the clouds, frozen mid-sweep: nothing moves.
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < (phone ? 3 : 5); i++) {
    const x = W * (.08 + R() * .84), a = -Math.PI / 2 + (R() - .5) * 1.1;
    const len = H * (.7 + R() * .4), spread = 26 + R() * 40, col = R() < .5 ? RGB.cyan : R() < .5 ? (awake ? RGB.gold : RGB.violet) : RGB.rose;
    beam(x, y0 - 20, a, len, spread, col, (.10 + R() * .06) * (awake ? 1.5 : 1));
  }
  g.restore();

  // A cloth pattern for facades: rings and dots, the adire idea drawn small.
  const cloth = document.createElement('canvas'); cloth.width = cloth.height = 14;
  const c = cloth.getContext('2d'); c.strokeStyle = 'rgba(93,115,196,.55)'; c.lineWidth = 1;
  c.beginPath(); c.arc(7, 7, 4.5, 0, Math.PI * 2); c.stroke(); c.fillStyle = 'rgba(143,162,230,.7)'; c.fillRect(6.4, 6.4, 1.2, 1.2);
  const clothFill = g.createPattern(cloth, 'repeat');

  // Mist between rows, so the far city sits back in the air.
  const mist = (alpha, col = RGB.violet) => {
    const m = g.createLinearGradient(0, y0 - H * .34, 0, y0); m.addColorStop(0, `rgba(${col},0)`); m.addColorStop(1, `rgba(${col},${alpha})`);
    g.fillStyle = m; g.fillRect(0, y0 - H * .34, W, H * .34);
  };

  const crown = (cx, top, r, col, hero) => {
    g.save(); g.shadowColor = col; g.shadowBlur = (hero ? 18 : 8) * (awake ? 1.6 : 1); g.strokeStyle = col; g.lineWidth = hero ? 1.8 : 1;
    g.beginPath(); g.ellipse(cx, top - 2, r, r * .32, 0, 0, Math.PI * 2); g.stroke();
    if (hero) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(cx, top - 2); g.lineTo(cx + Math.cos(a) * r * .9, top - 2 + Math.sin(a) * r * .29); g.stroke(); }
    g.beginPath(); g.moveTo(cx, top - 2); g.lineTo(cx, top - 14 - R() * 22); g.stroke();
    g.fillStyle = '#ff2a6d'; g.shadowColor = '#ff2a6d'; g.beginPath(); g.arc(cx, top - 16 - R() * 18, 1.6, 0, Math.PI * 2); g.fill();
    g.restore();
  };

  const towers = (L) => {
    const out = [];
    let x = -20;
    while (x < W + 20) {
      const w = L.w[0] + R() * (L.w[1] - L.w[0]), h = y0 * (L.h[0] + R() * (L.h[1] - L.h[0])), top = y0 - h;
      // The near row leaves the crown tower room to stand.
      if (L.hero && sx != null && x + w > sx - L.clear && x < sx + L.clear) { x = sx + L.clear + 8; continue; }
      g.fillStyle = L.col; g.fillRect(x, top, w, h);
      // a lit edge on one side, as if neon were burning in the street below
      g.fillStyle = `rgba(${R() < .5 ? RGB.magenta : RGB.cyan},${L.hero ? .22 : .1})`; g.fillRect(x + w - 1.2, top, 1.2, h);
      if (L.cloth) { g.save(); g.globalAlpha = L.hero ? .5 : .28; g.fillStyle = clothFill; g.fillRect(x + 3, top + 6, w - 6, h - 6); g.restore(); }
      // Three draws per window, lit or not, so the asleep and awake paints stay one city.
      for (let wy = top + 8; wy < y0 - 4; wy += 7) for (let wx = x + 4; wx < x + w - 4; wx += 6) {
        const r1 = R(), r2 = R(), r3 = R();
        if (r1 < L.win) g.fillStyle = r2 < .7 ? 'rgba(126,249,255,.75)' : r3 < .5 ? 'rgba(247,239,106,.8)' : 'rgba(233,185,206,.8)';
        else if (awake && r1 < L.win * 2.2) g.fillStyle = r2 < .55 ? 'rgba(242,196,109,.9)' : 'rgba(233,185,206,.9)';
        else continue;
        g.fillRect(wx, wy, 2, 3);
      }
      if (L.hero || R() < .25) crown(x + w / 2, top, Math.min(w * .42, 22), NEON[Math.floor(R() * NEON.length)], L.hero);
      if (L.hero) out.push({ x, w, top });
      x += w + (L.hero ? 30 + R() * 90 : 2 + R() * 10);
    }
    return out;
  };

  // Far and middle rows, each sinking into mist.
  towers({ h: [.18, .42], w: [14, 34], col: '#0a0b22', win: .05, cloth: false }); mist(.16);
  towers({ h: [.28, .6], w: [26, 56], col: '#0b0d2a', win: .09, cloth: true }); mist(.12, RGB.magenta);

  // The crown tower: an adé in glass and gold. A tall cone, beaded strands, bands of bead-light, a veil of
  // light-strings at its foot, a bird on top, the wheel as its halo, and one beam straight up.
  if (sx != null) {
    const bw = phone ? 64 : 108, tw = bw * .3, top = y0 * (phone ? .2 : .1), hgt = y0 - top;
    const xAt = (t, side) => sx + side * (tw / 2 + (bw / 2 - tw / 2) * Math.pow(t, 1.6)); // t: 0 at the top, 1 at the street
    g.save();
    g.beginPath(); g.moveTo(xAt(0, -1), top);
    for (let k = 1; k <= 20; k++) g.lineTo(xAt(k / 20, -1), top + hgt * k / 20);
    for (let k = 20; k >= 0; k--) g.lineTo(xAt(k / 20, 1), top + hgt * k / 20);
    g.closePath();
    const body = g.createLinearGradient(sx - bw / 2, 0, sx + bw / 2, 0);
    body.addColorStop(0, '#07071a'); body.addColorStop(.45, '#17122e'); body.addColorStop(.6, '#241838'); body.addColorStop(1, '#07071a');
    g.fillStyle = body; g.fill(); g.clip();
    for (let s = -5; s <= 5; s++) for (let k = 0; k < 90; k++) {
      if ((k + s) % 2) continue;
      const t = k / 90, x = sx + (s / 5) * (xAt(t, 1) - sx) * .92, y = top + hgt * t;
      g.fillStyle = R() < .1 ? 'rgba(126,249,255,.85)' : `rgba(${RGB.gold},${.35 + R() * .45})`; g.fillRect(x - .7, y, 1.4, 1.4);
    }
    g.restore();
    g.save(); g.shadowColor = '#f2c46d'; g.shadowBlur = 10; g.strokeStyle = 'rgba(242,196,109,.9)'; g.lineWidth = 1.3;
    for (const t of [.16, .34, .55, .78]) { const y = top + hgt * t, rx = xAt(t, 1) - sx; g.beginPath(); g.ellipse(sx, y, rx, Math.max(2, rx * .14), 0, 0, Math.PI); g.stroke(); }
    g.restore();
    const vy = top + hgt * .78, vr = xAt(.78, 1) - sx;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let k = -8; k <= 8; k++) {
      const x = sx + (k / 8) * vr * .95, len = hgt * (.08 + R() * .1);
      const vg = g.createLinearGradient(0, vy, 0, vy + len); vg.addColorStop(0, `rgba(${RGB.gold},.55)`); vg.addColorStop(1, `rgba(${RGB.gold},0)`);
      g.fillStyle = vg; g.fillRect(x - .5, vy + Math.abs(k) * .3, 1, len);
    }
    beam(sx, top - 14, -Math.PI / 2, top + 30, (phone ? 7 : 11) * (awake ? 2 : 1), RGB.gold, awake ? .72 : .5);
    beam(sx, top - 14, -Math.PI / 2, top + 30, awake ? 3.5 : 2, '255,246,216', awake ? .9 : .7);
    if (awake) beam(sx, top - 14, -Math.PI / 2, top + 30, (phone ? 22 : 34), RGB.rose, .16);
    g.restore();
    g.save(); g.shadowColor = '#f2c46d'; g.shadowBlur = awake ? 28 : 16; g.strokeStyle = 'rgba(242,196,109,.95)'; g.lineWidth = awake ? 2.2 : 1.6;
    const hr = bw * .62, hy = top + hgt * .05;
    g.beginPath(); g.ellipse(sx, hy, hr, hr * .22, -.08, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#fff3c9';
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, ca = Math.cos(a), sa = Math.sin(a); g.beginPath(); g.arc(sx + ca * hr * Math.cos(-.08) - sa * hr * .22 * Math.sin(-.08), hy + ca * hr * Math.sin(-.08) + sa * hr * .22 * Math.cos(-.08), 1.7, 0, Math.PI * 2); g.fill(); }
    g.restore();
    g.save(); g.fillStyle = '#f2c46d'; g.shadowColor = '#f2c46d'; g.shadowBlur = 12; const by = top - 6, bs = phone ? 5 : 7;
    g.beginPath(); g.ellipse(sx, by, bs * .55, bs * .9, 0, 0, Math.PI * 2); g.fill();
    for (const side of [-1, 1]) { g.beginPath(); g.moveTo(sx + side * bs * .3, by - bs * .1); g.lineTo(sx + side * bs * 1.8, by - bs * 1.1); g.lineTo(sx + side * bs * .2, by + bs * .4); g.fill(); }
    g.restore();
  }

  // A maglev line across the middle distance, one train lit along it.
  const ly = y0 - y0 * (.2 + R() * .08);
  g.save(); g.strokeStyle = 'rgba(126,249,255,.5)'; g.shadowColor = '#7ef9ff'; g.shadowBlur = 8; g.lineWidth = 1.2;
  g.beginPath(); g.moveTo(0, ly + 12); g.bezierCurveTo(W * .3, ly - 10, W * .7, ly + 20, W, ly); g.stroke();
  const tx = W * (.18 + R() * .5);
  g.fillStyle = 'rgba(247,239,106,.95)'; g.shadowColor = '#f7ef6a';
  for (let k = 0; k < 9; k++) g.fillRect(tx + k * 7, ly + 2 - (tx / W) * 8, 5, 2);
  g.restore();

  // The near row, crowned with light.
  const heroes = towers({ h: [.42, .82], w: [38, 78], col: '#070818', win: .14, cloth: true, hero: true, clear: phone ? 46 : 74 });

  // Vertical neon in the palace's own words, hung on the near towers.
  if (signs) {
    const hud = '"Space Mono", ui-monospace, Menlo, monospace';
    heroes.forEach((t, i) => {
      const word = SIGNS[(i + Math.floor(R() * 3)) % SIGNS.length], col = NEON[(i * 3 + 1) % NEON.length];
      const size = Math.max(10, Math.min(16, t.w * .26)), chars = [...word.replace(/ /g, '')];
      const gx = t.x + (R() < .5 ? -size * .9 : t.w + 2), sy = t.top + 24 + R() * 40;
      if (sy + chars.length * size * 1.15 > y0 - 10) return;
      g.save(); g.fillStyle = 'rgba(5,6,15,.85)'; g.fillRect(gx - 3, sy - size, size + 6, chars.length * size * 1.15 + 8);
      g.strokeStyle = col; g.lineWidth = 1; g.shadowColor = col; g.shadowBlur = 10; g.strokeRect(gx - 3, sy - size, size + 6, chars.length * size * 1.15 + 8);
      g.font = `700 ${size}px ${hud}`; g.textAlign = 'center'; g.fillStyle = col; g.shadowBlur = awake ? 22 : 14;
      chars.forEach((ch, k) => g.fillText(ch, gx + size / 2, sy + k * size * 1.15 + 2));
      g.restore();
    });
  }

  // Flying cars, caught mid-flight: a head light and a tail of light.
  if (weather) {
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (phone ? 5 : 9); i++) {
      const x = R() * W, y = y0 * (.3 + R() * .5), dir = R() < .5 ? -1 : 1, len = 18 + R() * 46, tail = R() < .6 ? RGB.magenta : RGB.cyan;
      const tg = g.createLinearGradient(x, y, x - dir * len, y + len * .04); tg.addColorStop(0, `rgba(${tail},.7)`); tg.addColorStop(1, `rgba(${tail},0)`);
      g.strokeStyle = tg; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - dir * len, y + len * .04); g.stroke();
      g.fillStyle = 'rgba(255,250,235,.95)'; g.beginPath(); g.arc(x, y, 1.4, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  // Bloom: the brightest light, softened and laid back over itself, so the neon glows the way neon does.
  {
    const bw = Math.max(1, Math.round(W / 6)), bh = Math.max(1, Math.round(y0 / 6));
    const b = document.createElement('canvas'); b.width = bw; b.height = bh;
    const bg = b.getContext('2d', { willReadFrequently: true });
    bg.drawImage(canvas, 0, 0, Math.round(W * dpr), Math.round(y0 * dpr), 0, 0, bw, bh);
    const d = bg.getImageData(0, 0, bw, bh), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const l = p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11, k = l < 46 ? 0 : Math.min(1, (l - 46) / 110); p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; }
    bg.putImageData(d, 0, 0);
    let src = b;
    if (canFilter) { const b2 = document.createElement('canvas'); b2.width = bw; b2.height = bh; const g2 = b2.getContext('2d'); g2.filter = 'blur(2px)'; g2.drawImage(b, 0, 0); src = b2; }
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = awake ? .95 : .7; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(src, 0, 0, bw, bh, 0, 0, W, y0); g.restore();
  }

  // The street: wet, so the city's light falls into it.
  const street = g.createLinearGradient(0, y0, 0, H);
  street.addColorStop(0, '#140a26'); street.addColorStop(1, '#020208');
  g.fillStyle = street; g.fillRect(0, y0, W, H - y0);
  const rh = Math.min(y0, H - y0);
  g.save(); g.globalAlpha = .42; g.translate(0, y0 * 2); g.scale(1, -1);
  if (canFilter) g.filter = 'blur(3px)';
  g.drawImage(canvas, 0, Math.round((y0 - rh) * dpr), Math.round(W * dpr), Math.round(rh * dpr), 0, y0 - rh, W, rh);
  g.restore();
  const fog = g.createLinearGradient(0, y0 - 30, 0, y0 + 40);
  fog.addColorStop(0, 'rgba(255,42,109,0)'); fog.addColorStop(.5, 'rgba(255,42,109,.24)'); fog.addColorStop(1, 'rgba(126,249,255,0)');
  g.fillStyle = fog; g.fillRect(0, y0 - 30, W, 70);

  if (weather) {
    // Traffic on the street: streaks of tail-light and head-light.
    g.save(); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < (phone ? 10 : 22); i++) {
      const y = y0 + 6 + R() * Math.min(40, (H - y0) * .4), x = R() * W, len = 30 + R() * 120, col = R() < .55 ? RGB.magenta : '255,246,216';
      const sg = g.createLinearGradient(x, 0, x + len, 0); sg.addColorStop(0, `rgba(${col},0)`); sg.addColorStop(.5, `rgba(${col},.45)`); sg.addColorStop(1, `rgba(${col},0)`);
      g.fillStyle = sg; g.fillRect(x, y, len, 1.3);
    }
    g.restore();
    // Rain, fine and slanted, over everything.
    g.save(); g.lineWidth = 1;
    for (let i = 0; i < Math.round(W * H / 1500); i++) {
      const x = R() * W, y = R() * H, len = 7 + R() * 14;
      g.strokeStyle = `rgba(190,220,255,${.04 + R() * .1})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x - len * .18, y + len); g.stroke();
    }
    g.restore();
  }
}

// Mount a skyline canvas into a host element, paint it once, repaint only on resize. With frame and wake, the city
// also gets its awake twin and a wave, and the returned handle can wake it: once, from a point on the screen.
export function mountSkyline(host, opts = {}) {
  if (!host || host.querySelector(':scope > .skyline, :scope > .skyline-frame')) return null;
  const make = cls => { const c = document.createElement('canvas'); c.className = `skyline ${cls}`.trim(); c.setAttribute('aria-hidden', 'true'); return c; };
  const canvas = make(opts.className || '');
  let frame = null, awake = null, awakePainted = false;
  // A frame clips the canvas, so the city can lean in close without spilling past the screen.
  if (opts.frame) {
    frame = document.createElement('div'); frame.className = 'skyline-frame'; frame.setAttribute('aria-hidden', 'true'); frame.append(canvas);
    if (opts.wake) { awake = make(`${opts.className || ''} skyline-awake`); const wave = document.createElement('i'); wave.className = 'skyline-wave'; frame.append(awake, wave); }
    host.prepend(frame);
  } else host.prepend(canvas);
  const paintAwake = () => { if (!awake) return; paintSkyline(awake, { ...opts, awake: true }); awakePainted = true; awake.classList.add('lit'); };
  const paint = () => { paintSkyline(canvas, opts); if (awakePainted) paintAwake(); };
  const fonts = document.fonts?.load ? Promise.race([document.fonts.load('700 14px "Space Mono"'), new Promise(r => setTimeout(r, 600))]) : Promise.resolve();
  fonts.then(() => requestAnimationFrame(() => { paint(); canvas.classList.add('lit'); if (awake) setTimeout(() => { if (!awakePainted && awake.isConnected) paintAwake(); }, 160); }));
  let t; const onResize = () => { clearTimeout(t); t = setTimeout(paint, 200); };
  window.addEventListener('resize', onResize, { passive: true });
  const gone = new MutationObserver(() => { if (!canvas.isConnected) { window.removeEventListener('resize', onResize); gone.disconnect(); } });
  gone.observe(document.body, { childList: true, subtree: true });
  return {
    wake(x = '50%', y = '50%') {
      if (!frame || !awake || frame.classList.contains('woke')) return;
      if (!awakePainted) paintAwake();
      const W = frame.clientWidth, H = frame.clientHeight;
      const px = typeof x === 'number' ? x : W * parseFloat(x) / 100, py = typeof y === 'number' ? y : H * parseFloat(y) / 100;
      frame.style.setProperty('--wx', `${Math.round(px)}px`); frame.style.setProperty('--wy', `${Math.round(py)}px`);
      // The wave travels exactly as far as the farthest corner, so it crosses the whole screen at an even pace.
      frame.style.setProperty('--reach', `${Math.round(Math.max(Math.hypot(px, py), Math.hypot(W - px, py), Math.hypot(px, H - py), Math.hypot(W - px, H - py)) + 12)}px`);
      void frame.offsetWidth; frame.classList.add('woke');
    },
  };
}
