// Camera-relative movement and obstruction checks, in the city's existing coordinate system.
export function relativeMove(x, y, yaw) {
  return { x: -y * Math.cos(yaw) - x * Math.sin(yaw), y: -y * Math.sin(yaw) + x * Math.cos(yaw) };
}

// First intersection along a segment with a padded axis-aligned building volume.
export function cameraFraction(from, to, boxes, padding = .18) {
  let limit = 1;
  for (const box of boxes) {
    let near = 0, far = 1;
    for (const axis of ['x', 'y', 'z']) {
      const delta = to[axis] - from[axis], lo = box.min[axis] - padding, hi = box.max[axis] + padding;
      if (Math.abs(delta) < 1e-8) { if (from[axis] < lo || from[axis] > hi) { far = -1; break; } }
      else {
        let a = (lo - from[axis]) / delta, b = (hi - from[axis]) / delta;
        if (a > b) [a, b] = [b, a];
        near = Math.max(near, a); far = Math.min(far, b);
      }
    }
    if (near <= far && far >= 0 && near <= 1) limit = Math.min(limit, Math.max(.04, near - .035));
  }
  return limit;
}
