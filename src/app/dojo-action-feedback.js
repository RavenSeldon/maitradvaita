import { vowFor } from '../core/dojo.js';

const seconds = value => `${Math.max(.1, Math.ceil(value * 10 - 1e-8) / 10).toFixed(1)}s`;

// Presentation only. The combat engine remains the authority for accepting input.
// Progress uses observed recovery windows, never a wall-clock timer or CSS animation.
export function createActionFeedback() {
  const windows = new Map();
  let previousTime = -1, previousRound = 0;
  return s => {
    if (s.time < previousTime || s.round !== previousRound || s.phase === 'ready') windows.clear();
    previousTime = s.time; previousRound = s.round;
    const p = s.player, v = vowFor(s.vow), active = s.phase === 'playing';
    const wait = Math.max(p.exposed, p.cooldown, p.dodge);
    const recovery = duration => ({ state: 'recovering', remaining: duration,
      hint: `${p.exposed > 0 ? 'EXPOSED' : 'RECOVER'} ${seconds(duration)}` });
    const ready = hint => ({ state: 'ready', hint, remaining: 0 });
    const blocked = hint => ({ state: 'blocked', hint, remaining: 0 });
    const feedback = {
      strike: wait > 0 ? recovery(wait) : s.vow === 'echo' && !p.token ? blocked('PARRY FIRST')
        : p.breath < 15 ? blocked('NEED 15') : ready('15 BREATH'),
      guard: p.exposed > 0 ? recovery(p.exposed) : p.dodge > 0
        ? { ...recovery(p.dodge), hint: 'LAND FIRST' } : { ...ready(s.stepped ? 'TOGGLE' : 'HOLD'),
          ...(p.guard ? { state: 'held', hint: 'HELD' } : {}) },
      dodge: v.dodge === null ? blocked('VOW LOCK') : wait > 0 ? recovery(wait)
        : p.breath < v.dodge ? blocked(`NEED ${v.dodge}`) : ready(`${v.dodge} BREATH`),
      laugh: Math.max(p.exposed, p.dodge, p.laughCooldown) > 0
        ? { state: 'recovering', remaining: Math.max(p.exposed, p.dodge, p.laughCooldown),
          hint: p.laughCooldown > 0 ? `WAIT ${Math.ceil(p.laughCooldown)}s` : p.exposed > 0
            ? `EXPOSED ${seconds(p.exposed)}` : 'LAND FIRST' } : ready('+35 BREATH'),
    };
    for (const [name, info] of Object.entries(feedback)) {
      const prior = windows.get(name);
      const peak = !prior || info.remaining > prior.remaining + 1e-6
        ? info.remaining : prior.peak;
      windows.set(name, { peak, remaining: info.remaining });
      info.progress = info.remaining > 0 && peak > 0 ? Math.max(0, Math.min(1, 1 - info.remaining / peak)) : 1;
      if (s.transition > 0 && active) { info.state = 'waiting'; info.hint = 'NEXT ROUND'; }
      if (!active) info.state = 'inactive';
    }
    return feedback;
  };
}
