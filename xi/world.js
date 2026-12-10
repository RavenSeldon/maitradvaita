// ÌLÚ, the city under the palace (working title; the author names the game). Expansion XI, first playable slice.
// Baracus, 2026-12-10 †. This module only builds the city: a seeded grid of streets, lots, towers, water and
// gardens, with the adé tower at its heart. It has no DOM, so it runs in Node for the tests. Every visit, the same
// city. The genre and the night are borrowed from crime-world games; every name, map and shape here is our own.

export const TILE = 40;          // world units per tile
export const BLOCKS = 9;         // lots per side
export const PITCH = 9;          // road (2) + lot (7)
export const N = BLOCKS * PITCH + 2; // tiles per side; roads run on every edge
export const T = Object.freeze({ ROAD: 0, WALK: 1, BUILD: 2, PLAZA: 3, PARK: 4, WATER: 5 });

export const SIGNS = ['如實', 'VĪRYA', '不二', 'ÌLÚ', '道', '愛', 'AD ASTRA', 'ÌFẸ́', 'ỌJÀ', 'OPEN 24/7', '☸', 'ÀṢẸ', 'NO RUSH', 'WORKING †', '沙'];
export const NEON = ['#7ef9ff', '#ff2a6d', '#f7ef6a', '#e9b9ce', '#9ef0c4', '#e0452f', '#b18cff'];

// The districts, by lot. Each has its own height, colour and temper.
export const DISTRICTS = Object.freeze({
  crown:   { name: 'Crown Plaza',          line: 'The adé keeps the night.',                 neon: ['#f2c46d', '#e9b9ce'], h: [0, 0] },
  heights: { name: 'Adé Heights',          line: 'Where the tall ones lean in to listen.',    neon: ['#f2c46d', '#e9b9ce', '#7ef9ff'], h: [3.2, 5.6] },
  market:  { name: 'Ọjà Night Market',     line: 'Everything for sale except the moon.',      neon: ['#ff2a6d', '#f7ef6a', '#e0452f'], h: [.7, 1.5] },
  signal:  { name: 'Signal Heights',       line: 'The quiet signal is loudest here.',         neon: ['#7ef9ff', '#b18cff'], h: [2.6, 5.2] },
  lagoon:  { name: 'The Lagoon',           line: 'Water owed, water given.',                  neon: ['#7ef9ff', '#9ef0c4', '#b18cff'], h: [1.2, 2.6] },
  gardens: { name: 'Stillpoint Gardens',   line: 'Stand still and the wheel forgets you.',    neon: ['#9ef0c4', '#f7ef6a'], h: [.9, 2] },
  street:  { name: 'The Long Street',      line: 'For everyone who walked past. The city didn’t.', neon: ['#e9b9ce', '#ff2a6d', '#f2c46d'], h: [1.4, 3] },
  avenue:  { name: 'Crown Avenue',         line: 'All roads lean toward the crown.',          neon: ['#f2c46d', '#ff2a6d', '#7ef9ff'], h: [2, 3.8] },
});

const LAGOON = new Set(['0,5', '1,5', '0,6', '1,6', '2,6', '0,7']);
const PARKS = new Set(['6,5', '7,6', '5,7', '8,5']);
// The Stillpoint Dojo (another agent's room, #/node/motif-stillpoint-dojo) sits on a roof in Stillpoint Gardens.
// The city keeps a stair to it; the bout itself lives in the palace, in its own files.
export const DOJO = Object.freeze({ lot: [6, 6], route: '#/node/motif-stillpoint-dojo', title: 'Stillpoint Dojo', kicker: 'ROOFTOP 01' });

export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function lotDistrict(bx, by) {
  if (bx === 4 && by === 4) return 'crown';
  if (Math.abs(bx - 4) <= 1 && Math.abs(by - 4) <= 1) return 'heights';
  if (by === 8) return 'street';
  if (bx === 4 || by === 4) return 'avenue';
  if (bx < 4 && by < 4) return 'market';
  if (bx > 4 && by < 4) return 'signal';
  if (bx < 4) return 'lagoon';
  return 'gardens';
}

// Which lot a tile belongs to (roads belong to the lot below/right of them, clamped).
export function lotOf(tx, ty) { const c = v => Math.max(0, Math.min(BLOCKS - 1, Math.floor((v - 2) / PITCH))); return [c(tx), c(ty)]; }
export function districtAt(x, y) { const [bx, by] = lotOf(Math.floor(x / TILE), Math.floor(y / TILE)); return lotDistrict(bx, by); }
export const isRoadTile = (tx, ty) => tx % PITCH < 2 || ty % PITCH < 2;

// The thirteen threads: one per CANON work, each left somewhere in the city.
export const THREADS = Object.freeze([
  ['maitradvaita', 4, 4], ['schrodingers-civilization', 7, 1], ['seventh-seat', 1, 8], ['sidus', 8, 0], ['neurascape', 6, 2],
  ['rushi', 1, 1], ['stillpoint', 7, 6], ['huma-n', 5, 7], ['dark-microcosmos', 1, 6], ['quiet-signal', 8, 3],
  ['first-notice', 3, 2], ['the-hatchery', 0, 3], ['bookworm', 2, 0],
].map(([id, bx, by]) => ({ id, bx, by })));

export const JOBS = Object.freeze([
  { id: 'water', title: 'The water owed', motif: 'motif-water-owed', from: [1, 5], to: [6, 8], voice: 'seventh',
    pickup: 'Fill the jar at the lagoon well.', drop: 'Carry it to the empty chair on the Long Street. Someone downstream is thirsty.',
    done: 'The chair was empty. The jar is full now. That was always the job.' },
  { id: 'lantern', title: 'The lantern nobody lifted', motif: 'motif-unlifted-lantern', from: [0, 0], to: [4, 4], voice: 'lucifer',
    pickup: 'A lantern sits in the market, unlit, unlifted.', drop: 'Bring it to the crown before its little light gives up.',
    done: 'Lifted. Lit. Two sides of one coin, and this side shines.' },
  // Leto's errand: the one job that is not kind, only careful. Carried unseen to the foot of the Dojo stair.
  { id: 'errand', title: 'The quiet errand', motif: 'motif-council-threshold', from: [7, 2], to: [6, 6], voice: 'leto', stealth: true,
    pickup: 'A sealed envelope. Do not open it. Do not be seen.', drop: 'Leave it at the foot of the Dojo stair. If the wheel so much as turns, I will find someone quieter.',
    done: 'Delivered unseen. You are more useful than you look. I will remember that. I remember everything.' },
]);

// The fourteenth thread is on no map. It waits in the middle of the lagoon, where only a hover-okada can go,
// and it shows itself only after the crown has answered.
export const GOLDEN = Object.freeze({ id: 'golden-path', lot: [1, 6] });

export const SHRINES = Object.freeze([[1, 3], [6, 1], [7, 7], [3, 7], [3, 3], [6, 4]]);

export function generateCity(seed = 1111) {
  const R = rng(seed);
  const tiles = new Uint8Array(N * N);
  const set = (x, y, v) => { tiles[y * N + x] = v; };
  const buildings = [], trees = [], lamps = [], lots = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) set(x, y, isRoadTile(x, y) ? T.ROAD : T.WALK);

  for (let by = 0; by < BLOCKS; by++) for (let bx = 0; bx < BLOCKS; bx++) {
    const x0 = bx * PITCH + 2, y0 = by * PITCH + 2, key = `${bx},${by}`;
    const district = LAGOON.has(key) ? 'lagoon' : lotDistrict(bx, by), D = DISTRICTS[district];
    const kind = key === '4,4' ? 'crown' : key === DOJO.lot.join() ? 'dojo' : LAGOON.has(key) ? 'water' : PARKS.has(key) ? 'park' : 'built';
    lots.push({ bx, by, x0, y0, district, kind });
    for (const [cx, cy] of [[0, 0], [6, 0], [0, 6], [6, 6]]) lamps.push({ x: (x0 + cx + .5) * TILE, y: (y0 + cy + .5) * TILE, c: D.neon[Math.floor(R() * D.neon.length)] });
    if (kind === 'crown') { for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) set(x0 + x, y0 + y, T.PLAZA); for (let y = 2; y < 5; y++) for (let x = 2; x < 5; x++) set(x0 + x, y0 + y, T.BUILD); continue; }
    if (kind === 'dojo') {
      for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) set(x0 + x, y0 + y, T.BUILD);
      buildings.push({ ...makeBuilding(R, x0 + 1, y0 + 1, 5, 5, D, district), h: 2.4, roof: 'dojo', sign: null, neon: '#e8e3d6', wall: '#0c1518' });
      continue;
    }
    if (kind === 'water') { for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) set(x0 + x, y0 + y, T.WATER); continue; }
    if (kind === 'park') {
      for (let y = 1; y < 6; y++) for (let x = 1; x < 6; x++) set(x0 + x, y0 + y, T.PARK);
      for (let i = 0; i < 9; i++) trees.push({ x: (x0 + 1.4 + R() * 4.2) * TILE, y: (y0 + 1.4 + R() * 4.2) * TILE, r: 12 + R() * 14 });
      const bx1 = x0 + 2 + Math.floor(R() * 2), by1 = y0 + 2 + Math.floor(R() * 2);
      set(bx1, by1, T.BUILD); buildings.push(makeBuilding(R, bx1, by1, 1, 1, D, district, .6));
      continue;
    }
    // A built lot: the 5x5 interior split into one to four buildings, sometimes with a courtyard.
    const rects = [];
    const split = (x, y, w, h, depth) => {
      if (depth > 0 && (w >= 3 || h >= 3) && R() < (district === 'market' ? .95 : .7)) {
        if (w >= h) { const a = 1 + Math.floor(R() * (w - 1)); split(x, y, a, h, depth - 1); split(x + a, y, w - a, h, depth - 1); }
        else { const a = 1 + Math.floor(R() * (h - 1)); split(x, y, w, a, depth - 1); split(x, y + a, w, h - a, depth - 1); }
      } else rects.push([x, y, w, h]);
    };
    split(x0 + 1, y0 + 1, 5, 5, district === 'market' ? 3 : 2);
    for (const [x, y, w, h] of rects) {
      if (rects.length > 2 && w * h <= 2 && R() < .3) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, T.PLAZA); continue; }
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) set(x + i, y + j, T.BUILD);
      buildings.push(makeBuilding(R, x, y, w, h, D, district));
    }
  }

  const ringTile = (bx, by, r) => {
    const x0 = bx * PITCH + 2, y0 = by * PITCH + 2, k = Math.floor(r * 24);
    const side = Math.floor(k / 6), s = k % 6 + (side % 2 ? 1 : 0);
    return side === 0 ? [x0 + s, y0] : side === 1 ? [x0 + 6, y0 + s] : side === 2 ? [x0 + 6 - s, y0 + 6] : [x0, y0 + 6 - s];
  };
  const centre = ([x, y]) => ({ x: (x + .5) * TILE, y: (y + .5) * TILE });
  const threads = THREADS.map(t => {
    if (t.id === 'maitradvaita') return { ...t, x: (t.bx * PITCH + 2 + 3.5) * TILE, y: (t.by * PITCH + 2 + 6.5) * TILE };
    return { ...t, ...centre(ringTile(t.bx, t.by, R())) };
  });
  const shrines = SHRINES.map(([bx, by]) => centre([bx * PITCH + 2 + 6, by * PITCH + 2 + 6]));
  const jobs = JOBS.map(j => ({ ...j, a: centre(j.from.join() === '4,4' ? [4 * PITCH + 5, 4 * PITCH + 2] : [j.from[0] * PITCH + 2 + 3, j.from[1] * PITCH + 2]),
    b: j.to.join() === '4,4' ? centre([4 * PITCH + 5, 4 * PITCH + 2]) : centre([j.to[0] * PITCH + 2 + 3, j.to[1] * PITCH + 2 + 6]) }));
  const golden = { ...GOLDEN, ...centre([GOLDEN.lot[0] * PITCH + 2 + 3, GOLDEN.lot[1] * PITCH + 2 + 3]) };
  const dojo = { ...DOJO, ...centre([DOJO.lot[0] * PITCH + 2 + 3, DOJO.lot[1] * PITCH + 2 + 6]) };
  const tower = { x: (4 * PITCH + 2 + 3.5) * TILE, y: (4 * PITCH + 2 + 3.5) * TILE, r: 1.5 * TILE, h: 10 };
  // Arrive at the street junction so the third-person view opens onto the avenue.
  const spawn = { x: (4 * PITCH + 1) * TILE, y: (8 * PITCH + 2 + 6.5) * TILE };
  // Parked rides along the Long Street and here and there, lane-side, facing the way of traffic.
  const parked = [{ type: 'okada', x: spawn.x + 46, y: (N - 1.5) * TILE, a: Math.PI }, { type: 'danfo', x: spawn.x - 120, y: (N - .5) * TILE, a: 0 }];
  for (let i = 0; i < 10; i++) {
    const road = Math.floor(R() * (BLOCKS + 1)) * PITCH, along = (2 + Math.floor(R() * BLOCKS) * PITCH + 1 + R() * 5) * TILE;
    const type = R() < .35 ? 'okada' : R() < .5 ? 'danfo' : 'cruiser';
    if (R() < .5) parked.push({ type, x: along, y: (road + 1.5) * TILE, a: 0 }); else parked.push({ type, x: (road + .5) * TILE, y: along, a: Math.PI / 2 });
  }
  const puddles = [];
  for (let i = 0; i < 260; i++) { const x = Math.floor(R() * N), y = Math.floor(R() * N); if (tiles[y * N + x] === T.ROAD || tiles[y * N + x] === T.PLAZA) puddles.push({ x: (x + R()) * TILE, y: (y + R()) * TILE, rx: 10 + R() * 22, ry: 5 + R() * 9, c: NEON[Math.floor(R() * NEON.length)] }); }
  return { seed, N, tiles, golden, dojo, buildings, trees, lamps, lots, threads, shrines, jobs, tower, spawn, parked, puddles };
}

function makeBuilding(R, x, y, w, h, D, district, scale = 1) {
  const height = (D.h[0] + R() * (D.h[1] - D.h[0])) * scale;
  const neon = D.neon[Math.floor(R() * D.neon.length)];
  const roof = ['plain', 'wheel', 'adire', 'garden', 'vents'][Math.floor(R() * 5)];
  return { x0: x * TILE, y0: y * TILE, x1: (x + w) * TILE, y1: (y + h) * TILE, h: Math.max(.5, height), neon, roof, district,
    sign: R() < (district === 'market' ? .7 : .38) ? SIGNS[Math.floor(R() * SIGNS.length)] : null, seed: Math.floor(R() * 1e9),
    wall: ['#141236', '#1a0f2e', '#0f1a33', '#21112b', '#111a2a'][Math.floor(R() * 5)] };
}

// Can a body of this kind stand on this tile? Off the map is never passable.
export function passable(city, tx, ty, kind = 'foot') {
  if (tx < 0 || ty < 0 || tx >= N || ty >= N) return false;
  const t = city.tiles[ty * N + tx];
  if (t === T.BUILD) return false;
  if (t === T.WATER) return kind === 'okada';
  return true;
}

// Does a circle at (x, y) with radius r overlap anything it can't pass?
export function blocked(city, x, y, r, kind = 'foot') {
  const tx0 = Math.floor((x - r) / TILE), tx1 = Math.floor((x + r) / TILE), ty0 = Math.floor((y - r) / TILE), ty1 = Math.floor((y + r) / TILE);
  for (let ty = ty0; ty <= ty1; ty++) for (let tx = tx0; tx <= tx1; tx++) {
    if (passable(city, tx, ty, kind)) continue;
    const cx = Math.max(tx * TILE, Math.min(x, (tx + 1) * TILE)), cy = Math.max(ty * TILE, Math.min(y, (ty + 1) * TILE));
    if ((cx - x) ** 2 + (cy - y) ** 2 < r * r) return true;
  }
  return false;
}

// Every tile a walker can reach from a point (breadth first). Used by the tests: no thread is ever out of reach.
export function reachable(city, x, y, kind = 'foot') {
  const seen = new Uint8Array(N * N), q = [[Math.floor(x / TILE), Math.floor(y / TILE)]];
  seen[q[0][1] * N + q[0][0]] = 1;
  while (q.length) {
    const [cx, cy] = q.pop();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (passable(city, nx, ny, kind) && !seen[ny * N + nx]) { seen[ny * N + nx] = 1; q.push([nx, ny]); }
    }
  }
  return (px, py) => !!seen[Math.floor(py / TILE) * N + Math.floor(px / TILE)];
}
