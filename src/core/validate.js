// The contract checker. Every rule here enforces an article of docs/CANON.md.
// validate(data) → { errors: [...], warnings: [...], ledger: {...} }

import { NODE_KINDS, RELATIONS, STATUS, VERIFICATION, DATE_PRECISION, CONTRIBUTOR_AS,
  CONTRIBUTOR_BASIS, SOURCE_KINDS, ID } from './vocab.js';
import { validateDestinations } from './destinations.js';
import { validateEncounter } from './encounters.js';
import { validateCouncil } from './council.js';

const DAY = /^\d{4}-\d{2}-\d{2}$/, MONTH = /^\d{4}-\d{2}$/, YEAR = /^\d{4}$/;
const PREC = { day: DAY, month: MONTH, year: YEAR, approximate: /^\d{4}(-\d{2}){0,2}$/ };
const calendarDate = value => {
  if (typeof value !== 'string' || !/^\d{4}(-\d{2}){0,2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  if (year < 1 || (month !== undefined && (month < 1 || month > 12))) return false;
  if (day === undefined) return true;
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  return day >= 1 && day <= [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
};
export const validDay = value => DAY.test(value ?? '') && calendarDate(value);

export function validate({ nodes = [], relations = [], sources = [] }) {
  const errors = [], warnings = [];
  const E = (id, art, msg) => errors.push(`${id}: [${art}] ${msg}`);
  const W = (id, msg) => warnings.push(`${id}: ${msg}`);
  const ids = new Set(), src = new Map(sources.map((s) => [s.key, s]));
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const ledger = { source: 0, partial: 0, unchecked: 0 };

  // A citation key must resolve unambiguously to exactly one source.
  const sourceKeys = new Set();
  for (const s of sources) {
    if (!ID.test(s.key ?? '')) E(s.key, 'VI', 'source key must be a stable id');
    if (sourceKeys.has(s.key)) E(s.key, 'VI', 'duplicate source key');
    sourceKeys.add(s.key);
    if (!SOURCE_KINDS.includes(s.kind)) E(s.key, 'VI', `unknown source kind "${s.kind}"`);
    if (s.kind === 'dataset' && !s.licence) E(s.key, 'VIII', 'a dataset source must carry a licence');
    if (s.kind !== 'author-statement' && !s.url) E(s.key, 'I', 'source needs a url');
  }

  // Shared claim rules (nodes and relations are both claims)
  const claim = (c, needsCites) => {
    if (!STATUS.includes(c.status)) E(c.id, 'I', `unknown status "${c.status}"`);
    if (!VERIFICATION.includes(c.verification)) E(c.id, 'I', `unknown verification "${c.verification}"`);
    if (c.status === 'OPEN_QUESTION' && !c.statusNote) E(c.id, 'I', 'an OPEN_QUESTION must say what is open (statusNote)');
    if (!validDay(c.reviewedAt)) E(c.id, 'VI', 'reviewedAt must be a real calendar date (YYYY-MM-DD)');
    if (!validDay(c.asOf)) E(c.id, 'VI', 'asOf must be a real calendar date (YYYY-MM-DD)');
    const cites = c.cites ?? [];
    if (needsCites && cites.length === 0) E(c.id, 'I', 'record and documented claims cite at least one registered source');
    for (const ct of cites) {
      if (!src.has(ct.source)) E(c.id, 'I', `cites unregistered source "${ct.source}"`);
      if (!ct.locator) E(c.id, 'I', 'every citation needs a locator');
      if (ct.checked && !(validDay(ct.checked.on) && ct.checked.by && ct.checked.edition))
        E(c.id, 'I', 'a checked citation records on (YYYY-MM-DD), by and edition');
    }
    // Verification is derived from the citations, never from acceptance.
    const n = cites.length, k = cites.filter((x) => x.checked).length;
    const expect = n === 0 ? 'unchecked' : k === n ? 'source' : k > 0 ? 'partial' : 'unchecked';
    if (c.verification !== expect) E(c.id, 'I', `verification is "${c.verification}" but its citations say "${expect}"`);
    if (VERIFICATION.includes(c.verification)) ledger[c.verification]++;
    // AI-drafted claims never become CANON until the author accepts them; acceptance changes status only.
    if (c.drafted && c.status === 'CANON' && !(c.acceptedBy?.who && validDay(c.acceptedBy?.on)))
      E(c.id, 'I', `drafted by ${c.drafted}: it cannot be CANON until acceptedBy {who, on} is recorded`);
    if (c.acceptedBy) {
      const author = byId.get(c.acceptedBy.who);
      if (author?.kind !== 'contributor' || author.as !== 'author' || !validDay(c.acceptedBy.on))
        E(c.id, 'I', 'acceptedBy must name a registered author and a real calendar date');
    }
  };

  // Nodes
  for (const nd of nodes) {
    if (!ID.test(nd.id ?? '')) E(nd.id, 'VI', 'id must match ^[a-z0-9][a-z0-9-]*$');
    if (ids.has(nd.id)) E(nd.id, 'VI', 'duplicate id'); ids.add(nd.id);
    const layer = NODE_KINDS[nd.kind];
    if (!layer) { E(nd.id, 'II', `unknown kind "${nd.kind}"`); continue; }
    if (!nd.title) E(nd.id, 'I', 'title is required');
    if (nd.parent && !byId.has(nd.parent)) E(nd.id, 'I', `parent "${nd.parent}" does not exist`);
    const ancestors = new Set([nd.id]);
    let parent = nd.parent;
    while (parent && byId.has(parent)) {
      if (ancestors.has(parent)) { E(nd.id, 'I', 'containment cycle: a record cannot contain itself through its ancestors'); break; }
      ancestors.add(parent); parent = byId.get(parent).parent;
    }
    claim(nd, layer === 'record' && nd.kind !== 'contributor');
    for (const error of validateEncounter(nd)) E(nd.id, 'II', error);
    for (const error of validateCouncil(nd)) E(nd.id, 'II', error);
    if (nd.kind === 'work' && !nd.canonicalUrl) E(nd.id, 'VIII', 'a work links out to its canonical home (canonicalUrl)');
    if (nd.kind === 'finding' && !nd.scope) E(nd.id, 'I', 'a finding copies its source\'s declared scope (no claim upgrade)');
    // Lore and glyphs are imaginative text: they belong to the Myth layer only (II).
    if ((nd.lore !== undefined || nd.glyph !== undefined) && layer !== 'myth')
      E(nd.id, 'II', 'lore and glyphs belong to myth nodes only; the record carries no lore');
    if (nd.lore !== undefined && !(Array.isArray(nd.lore) && nd.lore.length >= 1 && nd.lore.length <= 6 &&
      nd.lore.every(line => typeof line === 'string' && line.trim() && line.length <= 240)))
      E(nd.id, 'II', 'lore is 1 to 6 non-empty lines of at most 240 characters');
    if (nd.glyph !== undefined && !(typeof nd.glyph?.text === 'string' && [...nd.glyph.text].length >= 1 &&
      [...nd.glyph.text].length <= 2 && typeof nd.glyph.gloss === 'string' && nd.glyph.gloss.trim()))
      E(nd.id, 'II', 'a glyph is { text: one or two characters, gloss: what it means }');
    if (nd.glyph?.readings !== undefined && !(nd.glyph.readings && typeof nd.glyph.readings === 'object' &&
      Object.entries(nd.glyph.readings).every(([k, v]) => ['zh-Hans', 'ja'].includes(k) && typeof v === 'string' && v.trim())))
      E(nd.id, 'II', 'glyph readings are { "zh-Hans"?: "…", "ja"?: "…" } strings');
    if (nd.epigraph && !(nd.epigraph.text && src.has(nd.epigraph.source) && nd.epigraph.locator))
      E(nd.id, 'II', 'an epigraph quotes a registered source with a locator');
    // Time
    const t = nd.time;
    if (!t || !DATE_PRECISION.includes(t.datePrecision)) E(nd.id, 'V', 'time.datePrecision is required');
    else if (t.datePrecision === 'unknown') {
      if (t.createdAt || t.publishedAt || t.supersededAt) E(nd.id, 'V', 'an unknown date carries no date: never place it precisely');
    } else for (const f of ['createdAt', 'publishedAt', 'supersededAt'])
      if (t[f] && (!PREC[t.datePrecision].test(t[f]) || !calendarDate(t[f]))) E(nd.id, 'V', `${f} "${t[f]}" is not a real calendar date matching precision "${t.datePrecision}"`);
    if (t?.datePrecision === 'unknown' && nd.kind === 'work') W(nd.id, 'date unknown: shown as undated in the time lens');
    // People (Article IV)
    if (nd.kind === 'contributor') {
      if (!CONTRIBUTOR_AS.includes(nd.as)) E(nd.id, 'IV', `unknown contributor type "${nd.as}"`);
      const b = nd.basis;
      if (!b || !CONTRIBUTOR_BASIS.includes(b.type)) E(nd.id, 'IV', 'a contributor needs a basis: public_role, consent or author_statement');
      else if (b.type === 'consent' && !(b.consent?.on && b.consent?.how)) E(nd.id, 'IV', 'consent records on and how');
      else if (b.type !== 'consent' && !src.has(b.source)) E(nd.id, 'IV', 'the basis must cite a registered source');
      if (nd.as === 'ai' && !nd.system) E(nd.id, 'IV', 'an AI collaborator names its system, accurately');
      if (nd.as === 'human' && b?.type === 'author_statement') E(nd.id, 'IV', 'a human needs a public role or recorded consent, not only the author\'s word');
    }
  }

  // Relations
  const pairs = new Set();
  for (const r of relations) {
    if (!ID.test(r.id ?? '')) E(r.id, 'VI', 'id must match ^[a-z0-9][a-z0-9-]*$');
    if (ids.has(r.id)) E(r.id, 'VI', 'duplicate id'); ids.add(r.id);
    const fam = RELATIONS[r.family];
    if (!fam) { E(r.id, 'III', `unknown family "${r.family}"`); continue; }
    if (!fam.subtypes.includes(r.subtype)) E(r.id, 'III', `subtype "${r.subtype}" is not in ${r.family}`);
    const A = byId.get(r.from), B = byId.get(r.to);
    if (!A) E(r.id, 'I', `from "${r.from}" does not exist (the graph must be closed)`);
    if (!B) E(r.id, 'I', `to "${r.to}" does not exist (the graph must be closed)`);
    if (fam.caveat && !r.caveat) E(r.id, 'II', `${r.family} requires a caveat`);
    if (!r.note) E(r.id, 'I', 'a relation says what it claims (note)');
    claim(r, fam.layer === 'relation');
    if (!A || !B) continue;
    const key = [r.family, r.subtype, ...[r.from, r.to].sort()].join('|');
    if (pairs.has(key)) E(r.id, 'III', 'duplicate relation'); pairs.add(key);
    // Topology: authorship is separate from meaning.
    const touchesContributor = A.kind === 'contributor' || B.kind === 'contributor';
    if (r.family === 'CONTRIBUTION' && A.kind !== 'contributor') E(r.id, 'III', 'CONTRIBUTION runs from a contributor');
    if (touchesContributor && r.family !== 'CONTRIBUTION')
      E(r.id, 'III', 'semantic relations never route through a contributor (authorship topology ≠ semantic topology)');
    // Shared methods and concepts are first-class nodes, not pairwise lines.
    if (r.family === 'METHODOLOGICAL' && B.kind !== 'method') E(r.id, 'III', 'METHODOLOGICAL points to a method node');
    if (r.subtype === 'names_concept' && B.kind !== 'concept') E(r.id, 'III', 'names_concept points to a concept node');
    // Myth never supports the record.
    if (fam.layer === 'relation' && (NODE_KINDS[A.kind] === 'myth' || NODE_KINDS[B.kind] === 'myth'))
      E(r.id, 'II', 'a documented relation cannot have a myth node as an endpoint');
  }

  for (const nd of nodes) if (nd.kind === 'work' && !relations.some((r) => r.family === 'CONTRIBUTION' && r.to === nd.id))
    W(nd.id, 'no documented contribution yet');
  if (ledger.unchecked) W('ledger', `${ledger.unchecked} claim(s) still unchecked`);
  errors.push(...validateDestinations({ nodes, relations, sources }));
  return { errors, warnings, ledger };
}
