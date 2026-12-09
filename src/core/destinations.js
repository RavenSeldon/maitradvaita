// Navigation metadata is separate from claim verification and semantic edges.
export function safeProjectUrl(value) {
  if (typeof value !== 'string' || !/^https:\/\//.test(value)) return null;
  try {
    const url = new URL(value);
    return url.hostname && !url.username && !url.password ? url.href : null;
  } catch { return null; }
}

export function projectDestination(visible, id) {
  const byId = new Map(visible.nodes.map(n => [n.id, n]));
  const selected = byId.get(id), seen = new Set();
  if (!selected || selected.kind === 'motif' || selected.kind === 'contributor') return null;
  let owner = selected;
  while (owner && owner.kind !== 'work' && !seen.has(owner.id)) {
    seen.add(owner.id); owner = byId.get(owner.parent);
  }
  if (!owner || owner.kind !== 'work') return null;
  if (owner.canonicalState === 'reserved') return { owner, selected, url: '#/', local: true, resources: [] };
  const url = safeProjectUrl(selected.canonicalUrl) || safeProjectUrl(owner.canonicalUrl);
  if (!url) return null;
  const resources = [...(selected.resources || [])];
  if (selected !== owner && url !== safeProjectUrl(owner.canonicalUrl)) resources.push({ title: owner.title, url: owner.canonicalUrl });
  const unique = new Set([url]);
  return { owner, selected, url, local: false, resources: resources.filter(r => {
    const href = safeProjectUrl(r.url);
    if (!href || unique.has(href)) return false;
    unique.add(href); return true;
  }) };
}

export function validateDestinations({ nodes, sources }) {
  const errors = [], registry = new Set(sources.map(s => s.key));
  for (const n of nodes) {
    if (n.canonicalUrl && !safeProjectUrl(n.canonicalUrl)) errors.push(`${n.id}: canonicalUrl must be an absolute HTTPS URL without credentials`);
    if (n.canonicalState && (n.canonicalState !== 'reserved' || n.kind !== 'work')) errors.push(`${n.id}: canonicalState is reserved, for work nodes only`);
    if (n.canonicalSource && (!n.canonicalUrl || !registry.has(n.canonicalSource.source) || !n.canonicalSource.locator)) errors.push(`${n.id}: canonicalSource needs a registered source, locator and destination`);
    if (n.resources !== undefined && !Array.isArray(n.resources)) { errors.push(`${n.id}: resources must be an array`); continue; }
    const urls = new Set();
    for (const r of n.resources || []) {
      const url = safeProjectUrl(r?.url);
      if (!url || typeof r.title !== 'string' || !r.title.trim() || !registry.has(r.source)) errors.push(`${n.id}: resource needs a title, safe HTTPS URL and registered source`);
      for (const field of ['group', 'note']) if (r?.[field] !== undefined && (typeof r[field] !== 'string' || !r[field].trim() || r[field].length > (field === 'group' ? 80 : 600))) errors.push(`${n.id}: resource ${field} must be non-empty text within its length limit`);
      if (urls.has(url)) errors.push(`${n.id}: duplicate resource destination`);
      urls.add(url);
    }
  }
  return errors;
}
