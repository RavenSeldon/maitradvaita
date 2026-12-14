// Optional, presentation-only greeting. The existing scene clock owns its lifetime.
const neutral = Object.freeze({ amount: 0, wag: 0 });
const smooth = n => { const k = Math.max(0, Math.min(1, n)); return k*k*(3-2*k); };
export function stitchGreeting(age, quiet = false) {
  if (!Number.isFinite(age) || age < 0 || age >= 2.4) return neutral;
  const amount = quiet ? 1 : smooth(age/.12) * (1-smooth((age-1.1)/1.3));
  return { amount, wag: amount * (quiet ? .12 : Math.sin(age*12)*.42) };
}
