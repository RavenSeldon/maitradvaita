// Original aura arts: no weapons, ammunition, damage to walkers or purchased power.
// Speeds/ranges are in the city's world units. Spending is explicit; a miss still costs.
export const ARTS = Object.freeze([
  { id: 'spark', name: 'Spark', cost: 12, speed: 800, range: 560, radius: 4, stun: .45, push: 22, cooldown: .25, hits: 1, color: '#8cf4ff', description: 'Fast · one Warden · short interruption' },
  { id: 'pulse', name: 'Pulse', cost: 24, speed: 420, range: 670, radius: 11, stun: 1.2, push: 65, cooldown: .65, hits: 1, color: '#ff4668', description: 'Medium · one Warden · stronger push' },
  { id: 'disc', name: 'Disc', cost: 32, speed: 190, range: 760, radius: 15, stun: .7, push: 32, cooldown: .95, hits: 3, color: '#ffd07b', description: 'Slow · passes through up to three Wardens' },
]);
export function launchArt(art, origin, angle, charge, cooldown = 0) {
  if (charge < art.cost || cooldown > 0) return null;
  return { charge: charge - art.cost, cooldown: art.cooldown, projectile: { art, x: origin.x, y: origin.y, a: angle, travelled: 0, hit: new Set(), alive: true } };
}
export function advanceArts(projectiles, dt, targets, wall, onHit) {
  for (const p of projectiles) {
    const distance = Math.min(p.art.speed * dt, p.art.range - p.travelled), steps = Math.max(1, Math.ceil(distance / 4));
    for (let i = 0; i < steps && p.alive; i++) {
      p.x += Math.cos(p.a) * distance / steps; p.y += Math.sin(p.a) * distance / steps; p.travelled += distance / steps;
      if (wall(p.x, p.y, p.art.radius)) { p.alive = false; break; }
      for (const target of targets) {
        if (!p.hit.has(target) && Math.hypot(target.x - p.x, target.y - p.y) <= p.art.radius + (target.radius ?? 12)) {
          p.hit.add(target); onHit(target, p); if (p.hit.size >= p.art.hits) { p.alive = false; break; }
        }
      }
    }
    if (p.travelled >= p.art.range - 1e-6) p.alive = false;
  }
  for (let i = projectiles.length - 1; i >= 0; i--) if (!projectiles[i].alive) projectiles.splice(i, 1);
}
