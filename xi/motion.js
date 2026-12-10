// Substep fast movement so a burst cannot skip a thin obstacle between frames.
export function traceDash(x, y, dx, dy, blocked, maxStep = 4, onStep = () => {}) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / maxStep));
  for (let i = 0; i < count; i++) {
    const nx = x + dx / count, ny = y + dy / count;
    if (blocked(nx, ny)) break;
    x = nx; y = ny; onStep(x, y, i / count);
  }
  return { x, y };
}
export function slideMove(x, y, dx, dy, blocked, maxStep = .25) {
  const count = Math.max(1, Math.ceil(Math.hypot(dx, dy) / maxStep));
  for (let i = 0; i < count; i++) {
    if (!blocked(x + dx / count, y)) x += dx / count;
    if (!blocked(x, y + dy / count)) y += dy / count;
  }
  return { x, y };
}
