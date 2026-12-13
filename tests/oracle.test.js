import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FORTUNES, ORACLE, fortuneFor, oracleSecret } from '../xi/3d/oracle.js';

test('Eight-Ball Oracle: fortunes cycle; three flash steps within ten seconds open the secret', () => {
  assert.equal(fortuneFor(0), FORTUNES[0]); assert.equal(fortuneFor(FORTUNES.length + 2), FORTUNES[2]); assert.equal(fortuneFor(-1), FORTUNES.at(-1));
  assert.equal(oracleSecret([1, 4, 9], 10), true);
  assert.equal(oracleSecret([1, 4], 10), false);
  assert.equal(oracleSecret([-5, 4, 9], 10), false, 'too slow');
  assert.deepEqual([ORACLE.mischief, ORACLE.gift], [8, 8]);
  assert.match(ORACLE.cut[0], /Ben Amuwo/i);
});

test('The Oracle is kid-safe mischief: no faith symbols, no harm, no weapons', () => {
  const src = readFileSync(new URL('../xi/3d/oracle.js', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /✝|cross\b|damage|strike\(|\b(gun|rifle|bullet|kill)s?\b/i);
});
