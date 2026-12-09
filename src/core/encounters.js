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
  for (const scene of e.scenes) {
    if (!id(scene?.id) || seen.has(scene?.id)) fail('encounter scene IDs must be unique');
    seen.add(scene?.id);
    if (!text(scene?.title, 160) || !text(scene?.setting) || !['cup', 'mirror', 'door'].includes(scene?.object) || !lines(scene?.lines)) fail('encounter scene needs a title, setting, object and valid voice lines');
    if (!Array.isArray(scene?.choices) || scene.choices.length < 2 || scene.choices.length > 5) { fail('encounter scene needs 2 to 5 choices'); continue; }
    const choices = new Set();
    for (const c of scene.choices) {
      if (!id(c?.id) || choices.has(c?.id) || !text(c?.label, 180) || !text(c?.thought, 200) || !lines(c?.lines)) fail('encounter choices need unique IDs, labels, thoughts and valid voice lines');
      choices.add(c?.id);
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
