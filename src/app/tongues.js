import { sparkle } from './nav-glyphs.js?v=midnight-20261221';
// 言 · The tongues: the palace's own words in six languages, three ways to read
// in a language you are growing into, and the scaffold of a language galaxy whose
// mechanics are deliberately not built (無為). No scores, streaks or ranks.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const TONGUE_COLUMNS = [['en', 'en', 'English'], ['fr', 'fr', 'Français'], ['zh-Hans', 'zh-Hans', '简体中文'], ['ja', 'ja', '日本語'], ['nl', 'nl', 'Nederlands'], ['yo', 'yo', 'Yorùbá']];

// Deterministic: the same calendar day gives the same word, everywhere.
export function wordOfDay(words, date = new Date()) {
  if (!words?.length) return null;
  const day = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 864e5);
  return words[((day % words.length) + words.length) % words.length];
}

// Forms of a word, for lore cards: every language except English, each tagged with its lang.
export function tongueLine(word) {
  return TONGUE_COLUMNS.slice(1).filter(([code]) => word?.[code]?.text)
    .map(([code, lang]) => `<span lang="${lang}">${esc(word[code].text)}${word[code].say && code === 'zh-Hans' ? ` <small>${esc(word[code].say)}</small>` : ''}</span>`).join('<i aria-hidden="true"> · </i>');
}
export const wordsFor = (glossary, id) => (glossary?.words || []).filter(w => (w.links || []).includes(id));

const cell = (word, code, lang) => word[code]?.text
  ? `<td lang="${lang}"><span>${esc(word[code].text)}</span>${word[code].say ? `<small>${esc(word[code].say)}</small>` : ''}</td>`
  : '<td class="tongue-missing">—</td>';

import { chamberOf } from './chamber-model.js';
const chamberHref = id => `#/chamber/${encodeURIComponent(id)}`;

export function tonguesPage(glossary, visible, locales, { lens = 'off', current = 'en', chambers = [] } = {}) {
  const ids = new Set(visible.nodes.map(n => n.id)), byId = new Map(visible.nodes.map(n => [n.id, n]));
  const words = glossary?.words || [];
  const today = wordOfDay(words);
  const chamberFor = id => chamberOf(visible, chambers, id);
  const links = w => (w.links || []).filter(id => ids.has(id)).map(id => `<a href="#/node/${encodeURIComponent(id)}">${esc(byId.get(id).title)}</a>${chamberFor(id) ? ` <a class="tongue-chamber" href="${chamberHref(chamberFor(id).work)}">in the ${esc(byId.get(chamberFor(id).work)?.title)} chamber ↗</a>` : ''}`).join(' · ');
  const lensButton = (value, title, text) => `<button type="button" data-lens="${value}" aria-pressed="${lens === value}"><strong>${title}</strong><span>${text}</span></button>`;
  return `<section class="page tongues-page" aria-labelledby="tongues-title">
    <div class="page-heading"><p class="eyebrow"><span lang="zh-Hant" translate="no">言</span> · THE TONGUES</p><h1 id="tongues-title">Six tongues. <em>One palace.</em></h1><p>Read the palace in a language you are growing into. English stays the source; every other language is a draft, waiting for a native speaker’s review.</p></div>
    <div class="tongue-languages" role="group" aria-label="Language of the palace">${locales.map((l, i) => `<button type="button" data-language="${esc(l.code)}" aria-pressed="${l.code === current}"><span class="tongue-coordinate" aria-hidden="true" translate="no">${String(i + 1).padStart(2, '0')} <span>${sparkle}</span></span><span class="tongue-name" lang="${esc(l.lang)}" translate="no">${esc(l.name)}</span><small>${l.status === 'source' ? 'Source' : l.status === 'reviewed' ? 'Reviewed' : 'Draft · not yet reviewed'}</small>${l.review === 'priority' ? '<small class="tongue-priority">First in line for native review</small>' : ''}</button>`).join('')}</div>
    <section class="tongue-lens" aria-labelledby="lens-title"><h2 id="lens-title">Three ways to grow</h2><p>Choose a language above the palace, then a lens. Nothing is scored. ${current === 'en' ? 'Lenses take effect once a language other than English is chosen.' : ''}</p>
      <div class="tongue-lenses" role="group" aria-label="Learning lens">${lensButton('glosses', 'Glosses', 'Every translated phrase carries its English beneath it, like furigana. Start here.')}${lensButton('reach', 'Reach', 'No glosses. Point at or focus a phrase to peek at the English, then let it go.')}${lensButton('off', 'Immersion', 'Only the language you chose. Return to English at any time.')}</div></section>
    ${today ? `<section class="tongue-today" aria-labelledby="today-title"><div><p class="eyebrow">A WORD FOR TODAY</p><h2 id="today-title" lang="en" translate="no">${esc(today.en.text)}</h2>${links(today) ? `<p class="tongue-links">Find it in the palace: ${links(today)}</p>` : ''}</div><div class="tongue-word-orbit" translate="no">${TONGUE_COLUMNS.slice(1).map(([code, lang, name]) => `<div lang="${lang}"${current === code ? ' class="is-current"' : ''}><small>${name}</small><span>${esc(today[code]?.text)}</span>${today[code]?.say ? `<small>${esc(today[code].say)}</small>` : ''}</div>`).join('')}</div></section>` : ''}
    <section class="tongue-glossary" aria-labelledby="glossary-title"><h2 id="glossary-title">The palace’s own words</h2><p>Drafted by Baracus. Pronunciation aids are pinyin and kana · rōmaji. Yorùbá tone marks are included and need native review.</p>
      <div class="tongue-table-wrap" tabindex="0" role="region" aria-label="Glossary, scrolls sideways"><table translate="no"><thead><tr>${TONGUE_COLUMNS.map(([, lang, name]) => `<th scope="col" lang="${lang}">${esc(name)}</th>`).join('')}</tr></thead><tbody>${words.map(w => `<tr>${TONGUE_COLUMNS.map(([code, lang]) => cell(w, code, lang)).join('')}</tr>`).join('')}</tbody></table></div>
      <ul class="tongue-word-links">${words.filter(w => links(w)).map(w => `<li><span lang="en" translate="no">${esc(w.en.text)}</span> → ${links(w)}</li>`).join('')}</ul></section>
    <section class="tongue-galaxy" aria-labelledby="galaxy-title"><p class="eyebrow">A SCAFFOLD, NOT YET BUILT</p><h2 id="galaxy-title">The language galaxy</h2><p>These are ideas only. None of them runs yet, and none will keep a score.</p><ul>${(glossary?.galaxy || []).map(g => `<li><strong>${esc(g.name)}</strong><span>${esc(g.idea)}</span></li>`).join('')}</ul></section>
    <p class="endnote">Translations can be wrong. When a draft and the English disagree, the English is the record.</p>
  </section>`;
}
