// Loads the translation sources (src/i18n) into per-language dictionaries.
// Sources are reviewable tables: each row is [English, fr, zh-Hans, ja, nl, yo];
// null or "" means "not translated yet" and the English shows through.
// A row whose English contains "#" is a numeric pattern; one containing {0} is a template.
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'i18n');
const read = p => JSON.parse(readFileSync(join(root, p), 'utf8'));

export function loadI18nSources() {
  const { locales } = read('locales.json');
  const tables = readdirSync(join(root, 'strings')).filter(f => f.endsWith('.json')).sort()
    .map(f => ({ file: f, ...read(join('strings', f)) }));
  return { locales, tables, glossary: read('glossary.json') };
}

export function compileI18n({ locales, tables, glossary }) {
  const out = locales.map(meta => ({ meta, strings: {}, patterns: {}, templates: {} }));
  for (const table of tables) for (const row of table.rows) {
    const en = row[0];
    out.forEach((d, i) => {
      const t = row[table.columns.indexOf(d.meta.code)];
      if (typeof t !== 'string' || !t) return;
      const kind = /\{\d+\}/.test(en) ? 'templates' : en.includes('#') ? 'patterns' : 'strings';
      d[kind][en] = t;
    });
  }
  return { locales: out, glossary };
}

export const loadI18n = () => compileI18n(loadI18nSources());
