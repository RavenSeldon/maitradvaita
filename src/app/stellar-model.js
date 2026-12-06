// Deterministic, bounded point generation. Astronomical visual language is
// artistic: the Lorenz trajectory is not a simulation of an actual galaxy.
export function random(seed) {
  return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
}
export function gaussian(rand) {
  return Math.sqrt(-2 * Math.log(Math.max(1e-8, rand()))) * Math.cos(2 * Math.PI * rand());
}
const deriv = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z];
function step(s, dt) {
  const offset = (k, m) => s.map((v, i) => v + k[i] * m);
  const a = deriv(s), b = deriv(offset(a, dt / 2)), c = deriv(offset(b, dt / 2)), d = deriv(offset(c, dt));
  return s.map((v, i) => v + dt / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
}
const cache = new Map();
export function attractorPoints(count) {
  if (cache.has(count)) return cache.get(count);
  let s = [.1, 0, 0];
  for (let i = 0; i < 2500; i++) s = step(s, .006);
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    s = step(s, .006);
    points.set([s[0] / 22, (s[2] - 25) / 27, s[1] / 30], i * 3);
  }
  cache.set(count, points);
  return points;
}
export function particleBudget(width) { return width < 650 ? 24000 : 56000; }
