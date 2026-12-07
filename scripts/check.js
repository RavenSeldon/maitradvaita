#!/usr/bin/env node
// npm run check — enforces the data contract (docs/SCHEMA.md) and reports the ledger.
import { loadData } from '../src/core/load.js';
import { validate } from '../src/core/validate.js';
import { validateManifests } from '../src/core/manifests.js';
import { loadI18nSources } from '../src/core/i18n-load.js';
import { checkI18n } from '../src/core/i18n-check.js';

const data = loadData();
const { errors, warnings, ledger } = validate(data);
const m = validateManifests(data);
errors.push(...m.errors);
const i18n = loadI18nSources(), lang = checkI18n(i18n, new Set(data.nodes.map(n => n.id)));
errors.push(...lang.errors.map(e => `i18n: ${e}`));
warnings.push(...lang.warnings.map(w => `i18n: ${w}`));
const verbose = process.argv.includes('--verbose');

console.log(`maitradvaita · data contract`);
console.log(`  ${data.nodes.length} nodes · ${data.relations.length} relations · ${data.sources.length} sources`);
console.log(`  verification ledger: ${ledger.source} source · ${ledger.partial} partial · ${ledger.unchecked} unchecked`);
const drafted = [...data.nodes, ...data.relations].filter((c) => c.drafted && !c.acceptedBy).length;
console.log(`  awaiting the author's acceptance: ${drafted} AI-drafted claim(s)`);
console.log(`  languages: English (source) + ${i18n.locales.map(l => `${l.code} (${l.status})`).join(', ')} · ${i18n.tables.reduce((n, t) => n + t.rows.length, 0)} phrases`);
if (warnings.length) console.log(`  ${warnings.length} warning(s)${verbose ? ':' : ' (use --verbose)'}`);
if (verbose) for (const w of warnings) console.log(`    ! ${w}`);
if (errors.length) {
  console.error(`\n✗ ${errors.length} contract error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('\n✓ contract holds');
