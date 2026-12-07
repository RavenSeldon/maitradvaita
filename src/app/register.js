// The register of a claim: what kind of knowing it is. Pure and shared, so every
// surface (Planes, Systems, Reading, record pages) names the same thing the same way.
// Register is derived from the CANON layer of the relation family, never from
// verification or acceptance: an imagined echo stays imagined after Ben accepts it.
import { RELATIONS, NODE_KINDS } from '../core/vocab.js';

export const REGISTERS = {
  known: { label: 'Documented', tell: 'a cited link on the record', glyph: '■' },
  inferred: { label: 'Inferred', tell: 'a comparison or reading, with its caveat', glyph: '◆' },
  imagined: { label: 'Imagined', tell: 'symbol and lore; asserts nothing', glyph: '✧' },
  authored: { label: 'Authorship', tell: 'credit, never meaning', glyph: '✎' },
};

// Containment ("CONTAINS") is the implicit documentary edge drawn by the views.
export function relationRegister(r) {
  if (r.family === 'CONTRIBUTION') return 'authored';
  if (r.family === 'CONTAINS') return 'known';
  const layer = RELATIONS[r.family]?.layer;
  if (layer === 'relation') return 'known';
  if (layer === 'interpretation') return 'inferred';
  if (layer === 'myth') return 'imagined';
  return null; // Unknown families get no register rather than a flattering one.
}

export function nodeRegister(n) { return NODE_KINDS[n?.kind] === 'myth' ? 'imagined' : 'record'; }

// Editorial standing, kept apart from register and from verification.
// "†" marks an AI-drafted claim that the author has not accepted.
export function standing(claim, byId = new Map()) {
  if (!claim?.drafted) return null;
  const drafter = byId.get(claim.drafted)?.title || claim.drafted;
  if (claim.acceptedBy) return { mark: '', text: `Drafted by ${drafter}; accepted by ${byId.get(claim.acceptedBy.who)?.title || claim.acceptedBy.who} on ${claim.acceptedBy.on}` };
  return { mark: '†', text: `Drafted by ${drafter}; awaiting the author's acceptance` };
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function registerChip(key) {
  const r = REGISTERS[key];
  return r ? `<span class="register register-${key}"><span aria-hidden="true">${r.glyph}</span> ${r.label}<small> · ${esc(r.tell)}</small></span>` : '';
}
export function standingNote(claim, byId) {
  const s = standing(claim, byId);
  return s ? `<span class="standing">${s.mark ? `<span aria-hidden="true">${s.mark}</span> ` : ''}${esc(s.text)}</span>` : '';
}
