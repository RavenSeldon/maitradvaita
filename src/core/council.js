// The Council at the Threshold: inner voices, checks passed by what you carry, failure as the wheel.
// Authored fiction belongs wholly to Myth (CANON II). Choices never edit claims. No dice, no numbers.
const id = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s);
const text = (s, max = 900) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
const COLOUR = /^#[0-9a-f]{6}$/i;

export function validateCouncil(node) {
  if (node.council === undefined) return [];
  const c = node.council, errors = [], fail = m => errors.push(m);
  if (node.kind !== 'motif') fail('a council belongs to myth nodes only');
  if (!c || !text(c.title, 160) || !text(c.intro)) return [...errors, 'a council needs a title and introduction'];
  if (!Array.isArray(c.voices) || c.voices.length < 2 || c.voices.length > 20 || !c.voices.every(v => id(v?.id) && text(v.name, 60) && text(v.role, 160) && COLOUR.test(v.colour || ''))) return [...errors, 'council voices need IDs, names, roles and colours'];
  const voices = new Set(c.voices.map(v => v.id));
  if (voices.size !== c.voices.length) fail('council voice IDs must be unique');
  if (!c.thoughts || typeof c.thoughts !== 'object') return [...errors, 'a council needs thoughts'];
  const thoughts = new Set(Object.keys(c.thoughts));
  for (const [k, t] of Object.entries(c.thoughts)) if (!id(k) || !text(t?.name, 80) || !text(t?.gloss, 240)) fail(`thought ${k} needs a name and gloss`);
  if (!Array.isArray(c.scenes) || !c.scenes.length || c.scenes.length > 8) return [...errors, 'a council needs 1 to 8 scenes'];
  const scenes = new Set(c.scenes.map(s => s?.id));
  const beat = b => b && Array.isArray(b.lines) && b.lines.length <= 8 && b.lines.every(l => (l.voice === undefined || voices.has(l.voice)) && text(l.text, 600))
    && (b.gain === undefined || thoughts.has(b.gain)) && (b.go === undefined || scenes.has(b.go))
    && (b.href === undefined || /^#\/node\/[a-z0-9][a-z0-9-]*$/.test(b.href));
  for (const s of c.scenes) {
    if (!id(s?.id)) fail('council scene IDs must be valid');
    if (s.card !== undefined && !text(s.card, 60)) fail(`scene ${s.id} has an invalid title card`);
    if (!beat(s?.first) || (s.again !== undefined && !beat(s.again))) fail(`scene ${s?.id} needs valid opening lines`);
    if (!Array.isArray(s?.choices) || s.choices.length < 1 || s.choices.length > 6) { fail(`scene ${s?.id} needs 1 to 6 choices`); continue; }
    const seen = new Set();
    for (const ch of s.choices) {
      if (!id(ch?.id) || seen.has(ch.id) || !voices.has(ch.voice) || !text(ch.check, 80) || !text(ch.label, 180)) fail(`choice ${s.id}/${ch?.id} needs an ID, voice, check and label`);
      seen.add(ch?.id);
      if ((ch.requires || []).some(t => !thoughts.has(t)) || (ch.appearsWith || []).some(t => !thoughts.has(t))) fail(`choice ${s.id}/${ch.id} names an unknown thought`);
      if (!ch.pass && !ch.fail) fail(`choice ${s.id}/${ch.id} needs an outcome`);
      if (ch.pass && !beat(ch.pass)) fail(`choice ${s.id}/${ch.id} has an invalid pass`);
      if (ch.fail && !beat(ch.fail)) fail(`choice ${s.id}/${ch.id} has an invalid fail`);
      if ((ch.requires?.length || ch.failsFirst) && !ch.fail) fail(`choice ${s.id}/${ch.id} can fail and needs a fail outcome`);
    }
  }
  if (c.turnLines !== undefined && !beat({ lines: c.turnLines })) fail('turn lines must be valid voice lines');
  const levels = new Set();
  for (const l of c.levels || []) {
    if (!id(l?.id) || levels.has(l.id) || !text(l.name, 80) || !text(l.gloss, 240) || (l.toast !== undefined && !text(l.toast, 120))) fail('level-ups need unique IDs, names and glosses');
    levels.add(l?.id);
    const w = l?.when || {};
    if (!(w.fall === true || w.door === true || thoughts.has(w.thought))) fail(`level ${l?.id} needs a fall, a door or a known thought`);
  }
  for (const s of c.scenes) for (const ch of s.choices || []) if (ch.unlockedBy !== undefined && !levels.has(ch.unlockedBy)) fail(`choice ${s.id}/${ch.id} names an unknown level`);
  for (const r of c.combine || []) if (!Array.isArray(r.needs) || !r.needs.every(t => thoughts.has(t)) || !thoughts.has(r.gives) || !beat(r)) fail('combine rules need known thoughts and valid lines');
  return errors;
}

// After Sifu's loop: each fall costs years, and each fall costs more than the last.
// Passing a check you once fell at eases the debt by one. Mastery (thoughts) is kept.
// The age is never shown as a number: only as the reflection in the glass.
export const YOUNG = 20;
export const STAGES = [[0, 'young'], [30, 'in your prime'], [40, 'greying'], [50, 'grey'], [60, 'old'], [70, 'ancient']];
export function reflection(age) { return STAGES.filter(([from]) => age >= from).pop()[1]; }

export function councilFor(visible, nodeId) {
  const node = visible.nodes.find(n => n.id === nodeId && n.kind === 'motif');
  return node && node.council && !validateCouncil(node).length ? node.council : null;
}

// Saved state is untrusted: keep only what the council itself defines.
export function councilState(c, stored = {}) {
  const s = stored && typeof stored === 'object' ? stored : {};
  const scene = c.scenes.some(x => x.id === s.scene) ? s.scene : c.scenes[0].id;
  const carried = [...new Set(Array.isArray(s.carried) ? s.carried.filter(t => Object.hasOwn(c.thoughts, t)) : [])];
  const turns = Number.isInteger(s.turns) && s.turns >= 0 && s.turns < 1000 ? s.turns : 0;
  const visits = Array.isArray(s.visits) ? [...new Set(s.visits.filter(v => c.scenes.some(x => x.id === v)))] : [];
  const fell = Array.isArray(s.fell) ? [...new Set(s.fell.filter(v => typeof v === 'string' && v.length < 80))] : [];
  const age = Number.isInteger(s.age) && s.age >= YOUNG && s.age <= 200 ? s.age : YOUNG;
  const debt = Number.isInteger(s.debt) && s.debt >= 0 && s.debt < 100 ? s.debt : 0;
  const known = new Set((c.levels || []).map(l => l.id));
  const levels = Array.isArray(s.levels) ? [...new Set(s.levels.filter(l => known.has(l)))] : [];
  return { scene, carried, turns, visits, fell, age, debt, levels };
}

export function visibleChoices(c, state) {
  const scene = c.scenes.find(s => s.id === state.scene);
  return scene.choices.filter(ch => (ch.unlockedBy && (state.levels || []).includes(ch.unlockedBy)) || ((ch.appearsAfterTurns || 0) <= state.turns && (ch.appearsWith || []).every(t => state.carried.includes(t))));
}

// One deterministic step. Returns the new state and the beats to tell, in order.
export function councilStep(c, state, choiceId) {
  const ch = visibleChoices(c, state).find(x => x.id === choiceId);
  if (!ch) return { state, beats: [] };
  const key = `${state.scene}/${ch.id}`;
  const passed = (ch.requires || []).every(t => state.carried.includes(t)) && !!ch.pass && !(ch.failsFirst && !state.fell.includes(key));
  const out = passed ? ch.pass : ch.fail;
  const next = { ...state, carried: [...state.carried], visits: [...state.visits], fell: [...state.fell], age: state.age ?? YOUNG, debt: state.debt ?? 0 };
  const beats = [{ kind: passed ? 'pass' : 'fail', check: ch.check, voice: ch.voice }, ...out.lines.map(l => ({ kind: 'line', ...l }))];
  if (!passed) {
    next.turns += 1; if (!next.fell.includes(key)) next.fell.push(key); beats.push({ kind: 'turn' });
    const before = reflection(next.age); next.debt += 1; next.age += next.debt;
    beats.push({ kind: 'age', stage: reflection(next.age), changed: reflection(next.age) !== before });
    if (c.turnLines?.length) beats.push({ kind: 'line', ...c.turnLines[(next.turns - 1) % c.turnLines.length] });
  }
  if (passed && state.fell.includes(key) && next.debt > 0) { next.debt -= 1; beats.push({ kind: 'eased' }); }
  if (out.clears) { next.carried = []; next.age = YOUNG; next.debt = 0; beats.push({ kind: 'cleared' }); }
  if (out.gain && !next.carried.includes(out.gain)) { next.carried.push(out.gain); beats.push({ kind: 'gain', thought: out.gain }); }
  for (const r of c.combine || []) if (r.needs.every(t => next.carried.includes(t)) && !next.carried.includes(r.gives)) {
    beats.push(...r.lines.map(l => ({ kind: 'line', ...l }))); next.carried.push(r.gives); beats.push({ kind: 'gain', thought: r.gives });
  }
  if (out.href) beats.push({ kind: 'door', href: out.href });
  next.levels = [...(state.levels || [])];
  for (const l of c.levels || []) {
    if (next.levels.includes(l.id)) continue;
    const w = l.when;
    if ((w.fall && !passed) || (w.door && out.href) || (w.thought && next.carried.includes(w.thought)) || (w.thought && beats.some(b => b.kind === 'gain' && b.thought === w.thought))) {
      next.levels.push(l.id); beats.push({ kind: 'level', level: l.id });
    }
  }
  const go = out.go || state.scene, scene = c.scenes.find(s => s.id === go);
  const opening = next.visits.includes(go) && scene.again ? scene.again : scene.first;
  if (!next.visits.includes(go)) next.visits.push(go);
  next.scene = go;
  if (out.go) { if (scene.card) beats.push({ kind: 'card', text: scene.card }); beats.push(...opening.lines.map(l => ({ kind: 'line', ...l }))); }
  return { state: next, beats };
}

export function councilOpening(c, state) {
  const scene = c.scenes.find(s => s.id === state.scene);
  const opening = state.visits.includes(scene.id) && scene.again ? scene.again : scene.first;
  return { state: { ...state, visits: state.visits.includes(scene.id) ? state.visits : [...state.visits, scene.id] }, beats: [...(scene.card ? [{ kind: 'card', text: scene.card }] : []), ...opening.lines.map(l => ({ kind: 'line', ...l }))] };
}
