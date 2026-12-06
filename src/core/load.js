// Loads src/data into one object. Plain JSON, readable without the app.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));

export function loadData() {
  const nodes = [];
  for (const f of readdirSync(join(root, 'works')).filter((f) => f.endsWith('.json')).sort())
    nodes.push(...read(join('works', f)).nodes);
  nodes.push(...read('concepts.json').nodes, ...read('contributors.json').nodes, ...read('motifs.json').nodes);
  return { nodes, relations: read('relations.json').relations, sources: read('sources.json').sources };
}
