import { esc } from './constellation.js';
import { safeProjectUrl } from '../core/destinations.js';

// References are navigation, not evidence for the surrounding imaginative text.
// The caller supplies the same filtered view used by every palace surface.
export function loreReferences(visible, id, sources = []) {
  const node = visible.nodes.find(n => n.id === id);
  if (node?.kind !== 'motif') return '';
  const registry = new Map(sources.map(s => [s.key, s]));
  const groups = new Map();
  for (const ref of node.resources || []) {
    if (!safeProjectUrl(ref.url) || !registry.has(ref.source)) continue;
    const group = ref.group || 'Further reading';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(ref);
  }
  if (!groups.size) return '';
  return `<section class="lore-references" aria-label="Creative references"><p class="eyebrow">THE DOORS BEHIND THE IMAGINATION</p><h2>Enter with curiosity.</h2><p class="reference-intro">These references keep their own traditions, authors and worlds. The arrangement is an editorial invitation to explore.</p>${[...groups].map(([group, refs], i) => `<details class="reference-room" data-place="references-${i}" ${i === 0 ? 'open' : ''}><summary><span class="reference-number" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span><span>${esc(group)}</span><small>${refs.length} doors</small></summary><ul>${refs.map(ref => `<li><a href="${esc(ref.url)}" target="_blank" rel="noopener noreferrer"><span translate="no">${esc(ref.title)}</span><span aria-hidden="true">↗</span></a>${ref.note ? `<p lang="en">${esc(ref.note)}</p>` : ''}<small>${esc(registry.get(ref.source).title)}</small></li>`).join('')}</ul></details>`).join('')}</section>`;
}
