import { projectDestination, safeProjectUrl } from '../core/destinations.js';
import { esc } from './constellation.js';

export function projectDoor(visible, id, { compact = false } = {}) {
  const d = projectDestination(visible, id);
  if (!d) return '';
  const label = d.local ? 'Explore the palace' : 'Visit the original work';
  const url = d.local ? null : new URL(d.url);
  const location = d.local ? 'This palace · website address reserved' : url.host + (compact ? '' : (url.pathname === '/' ? '' : url.pathname) + url.hash);
  const primary = `<a class="project-launch" href="${esc(d.url)}"${d.local ? '' : ' target="_blank" rel="noopener noreferrer"'}><span><span>${label}</span><small${d.local ? '' : ' translate="no"'}>${esc(location)}</small></span><span class="project-launch-arrow" aria-hidden="true">${d.local ? '◎' : '↗'}</span></a>`;
  return `<div class="project-door${compact ? ' compact' : ''}">${primary}${!compact && d.resources.length ? `<nav class="project-resources" aria-label="Project resources">${d.resources.map(r => `<a href="${esc(safeProjectUrl(r.url))}" target="_blank" rel="noopener noreferrer"><span translate="no">${esc(r.title)}</span> <span aria-hidden="true">↗</span></a>`).join('')}</nav>` : ''}</div>`;
}
