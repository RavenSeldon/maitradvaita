// Authored interactive fiction belongs wholly to Myth. Choices never edit claims.
const id = s => typeof s === 'string' && /^[a-z0-9][a-z0-9-]*$/.test(s);
const text = (s, max = 900) => typeof s === 'string' && s.trim().length > 0 && s.length <= max;
export function validateEncounter(node) {
  if (node.encounter === undefined) return [];
  const e = node.encounter, errors = [];
  const fail = message => errors.push(message);
  if (node.kind !== 'motif') fail('encounters belong to myth nodes only');
  if (!e || !text(e.title, 160) || !text(e.intro) || !text(e.kicker, 100)) return [...errors, 'encounter needs a title, kicker and introduction'];
  if (!Array.isArray(e.voices) || e.voices.length < 1 || e.voices.length > 8 || !e.voices.every(v => id(v?.id) && text(v.name, 60) && text(v.role, 120))) return [...errors, 'encounter voices need bounded names, roles and IDs'];
  const voices = new Set(e.voices.map(v => v.id));
  if (voices.size !== e.voices.length) fail('encounter voice IDs must be unique');
  const lines = value => Array.isArray(value) && value.length > 0 && value.length <= 12 && value.every(l => voices.has(l?.voice) && text(l.text, 600));
  if (!Array.isArray(e.scenes) || !e.scenes.length || e.scenes.length > 8) return [...errors, 'encounter needs 1 to 8 scenes'];
  const seen = new Set();
  const tokens = new Set(e.scenes.flatMap(s => Array.isArray(s?.choices) ? s.choices.map(c => `${s.id}/${c?.id}`) : []));
  if (e.departure !== undefined && (!text(e.departure?.title, 160) || !text(e.departure?.closing, 600))) fail('encounter departure needs a title and closing');
  for (const scene of e.scenes) {
    if (!id(scene?.id) || seen.has(scene?.id)) fail('encounter scene IDs must be unique');
    seen.add(scene?.id);
    if (scene?.echoes !== undefined && (!Array.isArray(scene.echoes) || scene.echoes.length > 24 || !scene.echoes.every(echo => tokens.has(echo?.when) && !echo.when.startsWith(`${scene.id}/`) && lines(echo.lines)))) fail('encounter echoes need another scene’s choice and valid voice lines');
    if (!text(scene?.title, 160) || !text(scene?.setting) || !['cup', 'mirror', 'door'].includes(scene?.object) || !lines(scene?.lines)) fail('encounter scene needs a title, setting, object and valid voice lines');
    if (!Array.isArray(scene?.choices) || scene.choices.length < 2 || scene.choices.length > 5) { fail('encounter scene needs 2 to 5 choices'); continue; }
    const choices = new Set();
    for (const c of scene.choices) {
      if (!id(c?.id) || choices.has(c?.id) || !text(c?.label, 180) || !text(c?.thought, 200) || !lines(c?.lines)) fail('encounter choices need unique IDs, labels, thoughts and valid voice lines');
      choices.add(c?.id);
      if ((e.departure || c?.leaves !== undefined) && !text(c?.leaves, 600)) fail('encounter departure choices need bounded traces');
    }
  }
  return errors;
}

export function encounterFor(visible, id) {
  const node = visible.nodes.find(n => n.id === id && n.kind === 'motif');
  return node && node.encounter && !validateEncounter(node).length ? node.encounter : null;
}
export function encounterState(encounter, stored = {}) {
  const scene = encounter.scenes.find(s => s.id === stored?.scene) || encounter.scenes[0];
  const choices = {}, pocket = [];
  for (const s of encounter.scenes) {
    const selected = s.choices.find(c => c.id === stored?.choices?.[s.id]);
    if (selected) choices[s.id] = selected.id;
    for (const c of s.choices) if (Array.isArray(stored?.pocket) && stored.pocket.includes(`${s.id}/${c.id}`)) pocket.push(`${s.id}/${c.id}`);
  }
  return { scene: scene.id, choices, pocket };
}

// Derive consequences from sanitized choices, never from persisted prose.
// Replaying a choice replaces its traces; it cannot accumulate contradictory ones.
export function encounterConsequences(encounter, stored) {
  const state = encounterState(encounter, stored);
  const selected = new Set(Object.entries(state.choices).map(([s, c]) => `${s}/${c}`));
  const scene = encounter.scenes.find(s => s.id === state.scene);
  const echoes = (scene.echoes || []).filter(e => selected.has(e.when)).flatMap(e => e.lines);
  const traces = encounter.scenes.flatMap(s => {
    const c = s.choices.find(c => state.choices[s.id] === c.id);
    return c?.leaves ? [{ scene: s.id, object: s.object, text: c.leaves }] : [];
  });
  return { echoes, traces, complete: encounter.scenes.every(s => state.choices[s.id]) };
}

export function encounterArrival(visible, storedLevels) {
  const council = visible.nodes.find(n => n.id === 'motif-council-threshold' && n.kind === 'motif')?.council;
  return !!council?.levels?.some(l => l.id === 'lightbringer') && Array.isArray(storedLevels) && storedLevels.includes('lightbringer');
}
