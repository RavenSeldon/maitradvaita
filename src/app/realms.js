// Editorial doors, not claims of semantic equivalence. Unassigned new works
// are included automatically in the directory and in the Imagination doorway.
export const realms = [
  { id: 'research', numeral: 'I', title: 'Research', subtitle: 'The discipline of wondering', color: '#dfc18b', symbol: '⟡', galaxy: 'spiral', x: 23, y: 30, works: ['schrodingers-civilization', 'sidus', 'seventh-seat'], description: 'Enter through a question. Stay with the evidence, the limits of a result, and what remains unresolved.' },
  { id: 'language', numeral: 'II', title: 'Language', subtitle: 'Worlds within a word', color: '#9cbbd6', symbol: '言', galaxy: 'edge-on', x: 77, y: 30, works: ['rushi'], description: 'Characters become constellations. Meaning unfolds through the histories, translations and relationships of words.' },
  { id: 'humanity', numeral: 'III', title: 'Humanity', subtitle: 'Love, made tangible', color: '#9ec3af', symbol: '愛', galaxy: 'globular', x: 14, y: 59, works: ['huma-n', 'bookworm'], description: 'A library, a gift, a community. Small acts of care make a world more inhabitable.' },
  { id: 'imagination', numeral: 'IV', title: 'Imagination', subtitle: 'Where the possible takes form', color: '#b7a4ce', symbol: '✧', galaxy: 'irregular', x: 86, y: 59, works: ['the-hatchery', 'dark-microcosmos'], description: 'Studios, companions and imagined worlds. A room for things that have not finished becoming.' },
  { id: 'memory', numeral: 'V', title: 'Memory', subtitle: 'What the light leaves behind', color: '#d397a0', symbol: '◈', galaxy: 'shell', x: 29, y: 84, works: ['neurascape', 'first-notice', 'quiet-signal'], description: 'Writing, fragments and traces of attention. A place to return to what has been thought, felt and made.' },
  { id: 'practice', numeral: 'VI', title: 'Practice', subtitle: 'The way, walked', color: '#d7caa6', symbol: '道', galaxy: 'ring', x: 71, y: 84, works: ['stillpoint', 'maitradvaita'], description: 'Attention takes a form. A game, a structure, a returning: thought becomes something we can inhabit.' },
  { id: 'ariela', numeral: 'VII', title: 'Ariela', subtitle: 'Art, in all its forms', color: '#e9b9ce', symbol: '❋', galaxy: 'pinwheel', x: 50, y: 11, works: [], description: 'A room for art of all kinds. Open, and waiting for its first work.' },
];

export function realmWorks(realm, visible) {
  const assigned = new Set(realms.flatMap(r => r.works));
  return visible.nodes.filter(n => n.kind === 'work' && (realm.works.includes(n.id) || (realm.id === 'imagination' && !assigned.has(n.id))));
}

export function realmFor(id) { return realms.find(r => r.works.includes(id)) || realms[3]; }
