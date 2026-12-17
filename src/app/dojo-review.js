import { summarizeReview, reviewInsight } from '../core/dojo-review.js';

const labels = {
  perfect:'Perfect guard', early:'Early guard', 'low-breath':'Guard lacked breath',
  caught:'Caught by attack', exposed:'Caught while exposed', clear:'Outside attack zone',
  dodged:'Protected by dodge', protected:'Recovery invulnerability',
  'strike-hit':'Strike landed', 'counter-hit':'Counter landed', 'release-hit':'Release landed',
  'strike-miss':'Strike missed', 'release-miss':'Release missed',
};
export function mountBoutReview(root) {
  const stats = root.querySelector('[data-review-stats]');
  const insight = root.querySelector('[data-review-insight]');
  const events = root.querySelector('[data-review-events]');
  const summary = root.querySelector('[data-review-summary]');
  let last = null, revision = -1;
  return {
    sync(s) {
      const visible = ['paused','won','lost'].includes(s.phase);
      root.hidden = !visible;
      if (!visible || (last === s.review && revision === s.review.total)) return;
      last = s.review; revision = last.total;
      const v = summarizeReview(last);
      stats.replaceChildren(...[
        ['Perfect guards', String(v.perfect)],
        ['No resolve lost', v.incoming ? v.safe + ' / ' + v.incoming : '—'],
        ['Attacks landed', v.attempted ? v.landed + ' / ' + v.attempted : '—'],
        ['Resolve lost', String(v.lostResolve)],
      ].map(([label, value]) => {
        const item = document.createElement('div'), name = document.createElement('span');
        const stat = document.createElement('strong');
        name.textContent = label; stat.textContent = value; item.append(stat, name);
        return item;
      }));
      insight.textContent = reviewInsight(last);
      summary.textContent = last.total > last.events.length
        ? 'Recent exchanges · last ' + last.events.length + ' of ' + last.total
        : 'Recent exchanges · ' + last.total;
      events.replaceChildren(...last.events.slice().reverse().map(event => {
        const item = document.createElement('li'), time = document.createElement('small');
        const label = document.createElement('span');
        time.textContent = 'R' + event.round + ' · ' + event.time.toFixed(2) + 's';
        label.textContent = labels[event.kind] + (event.guardAge === null ? '' : ' · guard age ≈ ' + Math.round(event.guardAge * 1000) + 'ms');
        item.append(time, label); return item;
      }));
      if (!last.events.length) {
        const item = document.createElement('li'); item.textContent = 'No exchanges to review.';
        events.append(item);
      }
    },
  };
}
