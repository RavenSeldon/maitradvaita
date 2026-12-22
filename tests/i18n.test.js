// The six tongues: English is the source, every other language a draft; the lookup
// is predictable; translations are text, never markup; the glossary points at real records.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { loadI18nSources, compileI18n } from '../src/core/i18n-load.js';
import { checkI18n, COLUMNS } from '../src/core/i18n-check.js';
import { lookup, norm } from '../src/app/i18n.js';
import { wordOfDay, tonguesPage, tongueLine } from '../src/app/tongues.js';
import { buildGraph, view } from '../src/core/graph.js';

const sources = loadI18nSources(), bundle = compileI18n(sources);
const data = loadData(), ids = new Set([...data.nodes, ...data.relations].map(x => x.id));
const dict = code => bundle.locales.find(d => d.meta.code === code);
const clone = x => JSON.parse(JSON.stringify(x));

test('the translation sources honour their contract', () => {
  const { errors } = checkI18n(sources, ids);
  assert.deepEqual(errors, []);
  assert.deepEqual(sources.locales.map(l => l.code), COLUMNS.slice(1));
});

test('no language claims review it has not had; Yorùbá stays first in line', () => {
  for (const l of sources.locales) {
    assert.equal(l.status, 'draft', `${l.code} is a draft until a named native speaker reviews it`);
    assert.ok(l.drafted);
  }
  assert.equal(sources.locales.find(l => l.code === 'yo').review, 'priority');
  const s = clone(sources); s.locales[0].status = 'reviewed';
  assert.ok(checkI18n(s, ids).errors.some(e => e.includes('reviewedBy')));
});

test('the contract rejects markup, mismatched placeholders, duplicates and dangling glossary links', () => {
  const s = clone(sources), t = s.tables[0];
  t.rows.push(['Hostile row', '<img src=x onerror=alert(1)>', null, null, null, null]);
  t.rows.push(['Read {0} twice', 'Lire', null, null, null, null]);
  t.rows.push(['# things', '{0} {1} choses', null, null, null, null]);
  t.rows.push([...t.rows[0]]);
  s.glossary.words[0].links = ['no-such-record'];
  const errors = checkI18n(s, ids).errors.join('\n');
  for (const needle of ['markup', 'placeholders', '"#" pattern', 'duplicate English', 'no-such-record']) assert.ok(errors.includes(needle), needle);
});

test('lookup is exact first, then numbers, templates, decoration, segments and sentences', () => {
  const fr = dict('fr');
  assert.equal(lookup(fr, 'Reading'), 'Lecture');
  assert.equal(lookup(fr, '  Reading \n'), 'Lecture', 'whitespace is normalized');
  assert.equal(lookup(fr, '46 records · 69 relationships'), '46 notices · 69 relations');
  assert.equal(lookup(fr, 'Read Sīdus'), 'Lire Sīdus', 'a record title stays itself inside a template');
  assert.equal(lookup(fr, 'Read The star road'), 'Lire La route des étoiles', 'a motif title is itself looked up');
  assert.equal(lookup(fr, '◎ Galaxy overview'), '◎ Vue de la galaxie');
  assert.equal(lookup(fr, 'work · Source checked'), 'œuvre · Source vérifiée');
  assert.equal(lookup(fr, 'Many worlds. One unfolding.'), 'Bien des mondes. Un seul déploiement.');
  assert.equal(lookup(dict('ja'), 'Many worlds. One unfolding.'), '多くの世界。ひとつの展開。', 'no space between Japanese sentences');
  assert.equal(lookup(fr, 'Sīdus'), undefined, 'record titles are not translated');
  assert.equal(lookup(fr, '42'), undefined);
  assert.equal(norm(' a \n b '), 'a b');
});

test('translation review dates must exist and numeric placeholders must preserve each value', () => {
  for (const reviewedOn of ['2026-02-29', '2026-13-01', '2026-00-00']) {
    const s = clone(sources);
    Object.assign(s.locales[0], { status: 'reviewed', reviewedBy: 'test reviewer', reviewedOn });
    assert.ok(checkI18n(s, ids).errors.some(e => e.includes('real calendar day')));
  }
  for (const cell of ['{1} choses', '{9} choses']) {
    const s = clone(sources);
    s.tables[0].rows.push(['# test things', cell, null, null, null, null]);
    assert.ok(checkI18n(s, ids).errors.some(e => e.includes('exactly once')));
  }
  const s = clone(sources);
  Object.assign(s.locales[0], { status: 'reviewed', reviewedBy: 'test reviewer', reviewedOn: '2024-02-29' });
  s.tables[0].rows.push(['# of # test things', '{1} choses, dont {0}', null, null, null, null]);
  assert.deepEqual(checkI18n(s, ids).errors, []);
});

test('a template never swallows a sentence it does not own', () => {
  const fr = dict('fr');
  const s = 'Drafted by Baracus and not yet reviewed by a native speaker. English stays the record.';
  const t = lookup(fr, s);
  assert.ok(t === undefined || !t.includes('English stays'), t);
});

test('every lore line of every motif is translated in every tongue except where it already speaks them all', () => {
  const motifs = data.nodes.filter(n => n.kind === 'motif');
  for (const d of bundle.locales) for (const m of motifs) {
    assert.ok(lookup(d, m.title), `${d.meta.code}: ${m.title}`);
    for (const line of m.lore) if (!line.startsWith('N’aie pas peur. 不要怕')) assert.ok(lookup(d, line), `${d.meta.code}: ${line}`);
  }
});

test('the glossary has all six tongues, links to real records, and the tongues page escapes it', () => {
  for (const w of sources.glossary.words) {
    for (const c of COLUMNS) assert.ok(w[c]?.text, `${w.id} ${c}`);
    for (const id of w.links) assert.ok(ids.has(id), id);
  }
  const g = clone(sources.glossary); g.words[0].fr.text = '<script>x</script>'; g.galaxy[0].name = '<b>bold</b>';
  const html = tonguesPage(g, view(buildGraph(data)), sources.locales);
  assert.ok(!html.includes('<script>') && !html.includes('<b>bold'));
  assert.ok(tongueLine(g.words[0]).includes('&lt;script&gt;'));
});

test('the word of the day is deterministic and never empty; the galaxy keeps no score', () => {
  const words = sources.glossary.words, day = new Date('2026-12-06T12:00:00Z');
  assert.equal(wordOfDay(words, day), wordOfDay(words, new Date('2026-12-06T01:00:00Z')));
  assert.notEqual(wordOfDay(words, day), wordOfDay(words, new Date('2026-12-07T12:00:00Z')));
  assert.equal(wordOfDay([], day), null);
  const text = JSON.stringify(sources.glossary.galaxy);
  assert.ok(!/\b(score|streak|points|leaderboard|rank)\b/i.test(text.replace(/keep a score|never shown as a number|graded/g, '')));
});

test('N’aie pas peur is myth, echoes the Audit as counted-not-endorsed, and quotes a registered source', () => {
  const m = data.nodes.find(n => n.id === 'motif-fear-not');
  assert.equal(m.kind, 'motif'); assert.ok(m.drafted && m.acceptedBy.who === 'ben-amuwo');
  assert.ok(data.sources.some(s => s.key === m.epigraph.source));
  const r = data.relations.find(r => r.id === 'fear-not-audit');
  assert.match(r.note, /counted, not endorsed/);
});

test('delegated translation approvals match the exact reviewed wording and exclude Yorùbá', async () => {
  const {readFile} = await import('node:fs/promises');
  const ledger = JSON.parse(await readFile(new URL('../src/i18n/approved-phrases.json',import.meta.url),'utf8'));
  assert.deepEqual(ledger.columns,['en','fr','zh-Hans','ja','nl']);
  const flagged = new Map(ledger.flags.map(f=>[f.source,f.reason]));
  assert.equal(new Set(ledger.rows.map(r=>r[0])).size,ledger.rows.length);
  for (const [english,...approved] of ledger.rows) {
    assert.equal(approved.includes(null),Boolean(flagged.get(english)),english);
    assert.equal(approved.length,4);
    for (const [i,text] of approved.entries()) {
      const locale = bundle.locales.find(l=>l.meta.code===ledger.columns[i+1]);
      const actual = locale.strings[english] ?? locale.patterns[english] ?? locale.templates[english];
      if (text === null) continue;
      assert.ok(text);
      assert.equal(actual,text,english+' needs a fresh review in '+locale.meta.code);
    }
  }
});

test('glossary approvals include exact pronunciation aids and flag unresolved meanings', async () => {
  const {readFile} = await import('node:fs/promises');
  const {glossary,columns} = JSON.parse(await readFile(new URL('../src/i18n/approved-phrases.json',import.meta.url),'utf8'));
  for (const {id,english,approved,held} of glossary) {
    const word = sources.glossary.words.find(w=>w.id===id);
    assert.equal(word.en.text,english);
    assert.deepEqual([...Object.keys(approved),...Object.keys(held)].sort(),columns.slice(1).sort());
    for (const [code,entry] of Object.entries(approved)) assert.deepEqual(word[code],entry);
    for (const reason of Object.values(held)) assert.ok(reason.trim());
  }
});
