#!/usr/bin/env node
// npm run check — enforces the data contract (docs/SCHEMA.md) and reports the ledger.
import { loadData } from '../src/core/load.js';
import { validate } from '../src/core/validate.js';
import { validateManifests } from '../src/core/manifests.js';

const data = loadData();
const { errors, warnings, ledger } = validate(data);
const m = validateManifests(data);
errors.push(...m.errors);
const verbose = process.argv.includes('--verbose');

console.log(`maitradvaita · data contract`);
console.log(`  ${data.nodes.length} nodes · ${data.relations.length} relations · ${data.sources.length} sources`);
console.log(`  verification ledger: ${ledger.source} source · ${ledger.partial} partial · ${ledger.unchecked} unchecked`);
const drafted = [...data.nodes, ...data.relations].filter((c) => c.drafted && !c.acceptedBy).length;
console.log(`  awaiting the author's acceptance: ${drafted} AI-drafted claim(s)`);
if (warnings.length) console.log(`  ${warnings.length} warning(s)${verbose ? ':' : ' (use --verbose)'}`);
if (verbose) for (const w of warnings) console.log(`    ! ${w}`);
if (errors.length) {
  console.error(`\n✗ ${errors.length} contract error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log('\n✓ contract holds');
