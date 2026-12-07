// The translation contract. A draft can be wrong; it must never be malformed,
// never claim review it has not had, and never point at records that do not exist.
import { validDay } from './validate.js';
const placeholders = s => (String(s).match(/\{\d+\}/g) || []).sort().join(',');
export const COLUMNS = ['en', 'fr', 'zh-Hans', 'ja', 'nl', 'yo'];

export function checkI18n({ locales, tables, glossary }, ids = new Set()) {
  const errors = [], warnings = [];
  const codes = locales.map(l => l.code);
  if (codes.join() !== COLUMNS.slice(1).join()) errors.push(`locales must be ${COLUMNS.slice(1).join(', ')} in that order`);
  for (const l of locales) {
    if (!['draft', 'reviewed'].includes(l.status)) errors.push(`${l.code}: status must be draft or reviewed`);
    if (l.status === 'reviewed' && !(typeof l.reviewedBy === 'string' && l.reviewedBy.trim() && validDay(l.reviewedOn))) errors.push(`${l.code}: "reviewed" needs reviewedBy and reviewedOn (a real calendar day); drafts stay drafts`);
    if (!l.drafted) errors.push(`${l.code}: say who drafted it`);
  }
  const seen = new Map();
  for (const t of tables) {
    if (t.columns?.join() !== COLUMNS.join()) { errors.push(`${t.file}: columns must be ${COLUMNS.join(', ')}`); continue; }
    t.rows.forEach((row, i) => {
      const at = `${t.file} row ${i + 1}`;
      if (!Array.isArray(row) || row.length !== COLUMNS.length) { errors.push(`${at}: needs ${COLUMNS.length} cells`); return; }
      const en = row[0];
      const isPattern = typeof en === 'string' && en.includes('#') && !/\{\d+\}/.test(en);
      if (typeof en !== 'string' || !en.trim() || en !== en.replace(/\s+/g, ' ').trim()) errors.push(`${at}: English must be non-empty, single-spaced text`);
      if (seen.has(en)) errors.push(`${at}: duplicate English "${en}" (also ${seen.get(en)})`); else seen.set(en, at);
      row.slice(1).forEach((cell, j) => {
        if (cell === null || cell === '') return;
        if (typeof cell !== 'string') { errors.push(`${at} ${COLUMNS[j + 1]}: must be text or null`); return; }
        if (!isPattern && placeholders(cell) !== placeholders(en)) errors.push(`${at} ${COLUMNS[j + 1]}: placeholders differ from the English`);
        if (/<[a-z/!]/i.test(cell)) errors.push(`${at} ${COLUMNS[j + 1]}: markup is not allowed in translations`);
      });
      if (en.includes('#') && !/\{\d+\}/.test(en)) {
        const n = (en.match(/#/g) || []).length;
        const expected = Array.from({ length: n }, (_, i) => `{${i}}`).sort().join(',');
        row.slice(1).forEach((cell, j) => { if (cell && placeholders(cell) !== expected) errors.push(`${at} ${COLUMNS[j + 1]}: a "#" pattern needs {0}…{${n - 1}} exactly once each`); });
      }
    });
  }
  for (const g of glossary.words || []) {
    for (const c of COLUMNS) if (!g[c]?.text) warnings.push(`glossary ${g.id}: no ${c}`);
    for (const id of g.links || []) if (!ids.has(id)) errors.push(`glossary ${g.id}: links to missing record "${id}"`);
  }
  return { errors, warnings };
}
