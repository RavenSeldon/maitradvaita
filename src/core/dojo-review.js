// A bounded, session-only record of outcomes at the actual simulation decision points.
// This observer cannot award resources, alter a decision, or store an identity.
export const REVIEW_LIMIT = 12;
export function createBoutReview() {
  return { total: 0, counts: {}, events: [] };
}
export function recordExchange(s, kind, guardAge = null) {
  const review = s.review;
  review.counts[kind] = (review.counts[kind] || 0) + 1;
  review.total++;
  review.events.push({ round: s.round, time: s.time, kind, guardAge });
  if (review.events.length > REVIEW_LIMIT) review.events.shift();
}
const sum = (counts, keys) => keys.reduce((n, key) => n + (counts[key] || 0), 0);
export function summarizeReview(review) {
  const c = review.counts;
  const incoming = sum(c, ['perfect','early','low-breath','exposed','caught','clear','dodged','protected']);
  const landed = sum(c, ['strike-hit','counter-hit','release-hit']);
  const missed = sum(c, ['strike-miss','release-miss']);
  return {
    incoming, perfect: c.perfect || 0,
    safe: sum(c, ['perfect','early','clear','dodged','protected']),
    lostResolve: sum(c, ['caught','low-breath','exposed']),
    landed, attempted: landed + missed,
  };
}
const coaching = {
  early: 'Try raising Guard closer to the white flash. The last 0.23s earns a counter.',
  'low-breath': 'Leave room for recovery: an early guard needs 18 breath at contact.',
  caught: 'Read the marked zone. Move clear or raise Guard near contact.',
  exposed: 'Wait for a clear opening before Laugh or Release. Both leave you exposed.',
  'strike-miss': 'Close to within 108 units before spending 15 breath on Strike.',
  'release-miss': 'Release reaches 180 units. Check distance before spending all three charges.',
};
// Focus on the latest actual result. Do not keep coaching an older error after
// the player has corrected it, or suggest a counter that has already been spent.
const successful = {
  perfect:'Perfect guard earned an opening. Read the rival and choose your counter.',
  clear:'You left the attack zone. Close the distance only when you have an opening.',
  dodged:'The dodge protected you. Let your feet recover before committing again.',
  protected:'Recovery invulnerability prevented damage. Read the next wind-up.',
  'strike-hit':'Strike landed. Leave enough breath to answer the next wind-up.',
  'counter-hit':'Counter landed. Reset your stance and read the next reply.',
  'release-hit':'Release landed. Recover before committing again.',
};
export function reviewInsight(review) {
  const latest = review.events.at(-1);
  if (!latest) return 'No resolved exchanges yet. Enter a bout and read the first wind-up.';
  return coaching[latest.kind] || successful[latest.kind] || 'Keep reading the zone and choosing when to close the distance.';
}
