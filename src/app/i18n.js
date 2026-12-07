// The palace in six languages. Modelled on Sīdus and benamuwo.com: English is the
// source and stays authoritative; every other language is a draft until a native
// speaker reviews it; anything untranslated stays in English (marked lang="en"),
// so a partly translated page never breaks. Translated text is only ever written
// as text (node.data / setAttribute), never parsed as HTML.
//
// Dictionaries are keyed by the English wording itself (normalized whitespace),
// so a reviewer can read them without tooling. A key with digits can also match
// a pattern entry, where "#" stands for each number and {0}, {1}… place them.
//
// The learning lens (for growing in a language, not for scoring it):
//   off     — the page is simply in the chosen language
//   glosses — each translated phrase carries its English source beneath it
//   reach   — no glosses; point at or focus a phrase to peek at the English

const STORE = 'palace-lang', LENS_STORE = 'palace-lens';
export const LENSES = ['off', 'glosses', 'reach'];
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'];
const SKIP = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'CODE', 'KBD', 'PRE', 'TEXTAREA', 'NOSCRIPT']);
const WORD = /\p{L}{2,}|\p{Script=Han}/u;

export const norm = s => String(s ?? '').replace(/\s+/g, ' ').trim();

// Pure lookup, most specific first. undefined = untranslated (the English stays).
//   1. the exact phrase
//   2. a numeric pattern: "# records" with {0}, {1}… for each number
//   3. a template: "Read {0}", where {0} captures a name (itself looked up, else kept);
//      a capture never spans a sentence break, so a template cannot swallow prose
//   4. the same, with decorative signs (◎ ↗ ← …) set aside and put back
//   5. a " · " joined label, segment by segment, if at least one segment translates
const DECOR = /^([\s◎⊙≣≡⋈☰✧❋†■◆✎┄·—←→↗↓⟶]*)(.*?)([\s◎⊙≣≡⋈☰✧❋†■◆✎┄·—←→↗↓⟶]*)$/u;
const compiled = new WeakMap();
function templatesOf(dict) {
  if (!compiled.has(dict)) compiled.set(dict, Object.entries(dict.templates || {})
    .sort((a, b) => b[0].length - a[0].length)
    .map(([en, out]) => [new RegExp(`^${en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\\\{(\d+)\\\}/g, '(?<g$1>(?:(?![.!?] ).)+?)')}$`, 'u'), out]));
  return compiled.get(dict);
}
export function lookup(dict, source, depth = 0) {
  if (!dict || depth > 3) return undefined;
  const key = norm(source);
  if (!key || !WORD.test(key)) return undefined;
  const exact = dict.strings?.[key];
  if (typeof exact === 'string' && exact) return exact;
  const digits = key.match(/\d+/g);
  const pattern = digits && dict.patterns?.[key.replace(/\d+/g, '#')];
  if (typeof pattern === 'string' && pattern) return pattern.replace(/\{(\d+)\}/g, (all, i) => digits[+i] ?? all);
  for (const [re, out] of templatesOf(dict)) {
    const m = re.exec(key);
    if (m) return out.replace(/\{(\d+)\}/g, (all, i) => { const v = m.groups?.[`g${i}`]; return v === undefined ? all : lookup(dict, v, depth + 1) ?? v; });
  }
  const [, pre, core, post] = DECOR.exec(key);
  if ((pre || post) && core && core !== key) { const t = lookup(dict, core, depth + 1); if (t !== undefined) return pre + t + post; }
  if (key.includes(' · ')) {
    const parts = key.split(' · '), done = parts.map(p => lookup(dict, p, depth + 1));
    if (done.some(x => x !== undefined)) return parts.map((p, i) => done[i] ?? p).join(' · ');
  }
  // 6. several sentences, each known on its own (all of them, or the English stays whole)
  const sentences = key.split(/(?<=[.!?])\s+(?=\p{Lu})/u);
  if (sentences.length > 1) {
    const done = sentences.map(p => lookup(dict, p, depth + 1));
    if (done.every(x => x !== undefined)) return done.join(/^(zh|ja)/.test(dict.meta?.code || '') ? '' : ' ');
  }
  return undefined;
}
// Keep the source's surrounding whitespace so inline text does not run together.
export function dress(source, translated) {
  const lead = source.match(/^\s*/)[0], tail = source.match(/\s*$/)[0];
  return lead + translated + tail;
}

let locales = [{ code: 'en', lang: 'en', name: 'English', status: 'source' }];
let dicts = new Map(), current = locales[0], lens = 'off', observer = null, applying = false;
const textMemo = new WeakMap(), attrMemo = new WeakMap();
const listeners = new Set();

export function languages() { return locales; }
export function language() { return current; }
export function learningLens() { return lens; }
export function onLanguageChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
// For text that is drawn rather than written into the DOM (canvas labels).
export function tr(text) { return current.code === 'en' ? text : lookup(dicts.get(current.code), text) ?? text; }

function off(node) {
  for (let el = node.nodeType === 1 ? node : node.parentElement; el; el = el.parentElement) {
    if (SKIP.has(el.tagName) || el.getAttribute('translate') === 'no' || el.hasAttribute('data-i18n-off')) return true;
  }
  return false;
}

function translateText(node, dict) {
  const memo = textMemo.get(node);
  // If the app rewrote this node since we last touched it, its new text is the source.
  const source = memo && node.data === memo.out ? memo.src : node.data;
  if (!WORD.test(source)) return;
  const t = dict ? lookup(dict, source) : undefined;
  const out = t === undefined ? source : dress(source, t);
  if (node.data !== out) node.data = out;
  textMemo.set(node, { src: source, out });
  const parent = node.parentElement;
  if (!parent) return;
  let host = parent;
  // A phrase that shares its parent with elements gets its own span, so a gloss
  // or a lang attribute belongs to exactly this phrase.
  if (dict && [...parent.childNodes].some(c => c !== node && (c.nodeType === 1 || (c.nodeType === 3 && WORD.test(c.data))))) {
    if (!parent.classList.contains('i18n-u')) {
      host = document.createElement('span'); host.className = 'i18n-u';
      parent.insertBefore(host, node); host.appendChild(node);
    }
  }
  if (t !== undefined) { host.dataset.src = norm(source); if (host.dataset.i18nLang) { host.removeAttribute('lang'); delete host.dataset.i18nLang; } }
  else {
    delete host.dataset.src;
    // Only Latin-script text is English; a lone 道 or 不二 keeps its own language.
    if (dict && !host.hasAttribute('lang') && /\p{Script=Latin}{2,}/u.test(source)) { host.setAttribute('lang', 'en'); host.dataset.i18nLang = '1'; }
    if (!dict && host.dataset.i18nLang) { host.removeAttribute('lang'); delete host.dataset.i18nLang; }
  }
}

function translateAttrs(el, dict) {
  let memo = attrMemo.get(el);
  for (const a of ATTRS) {
    if (!el.hasAttribute(a)) continue;
    const value = el.getAttribute(a), prev = memo?.[a];
    const source = prev && value === prev.out ? prev.src : value;
    const t = dict ? lookup(dict, source) : undefined;
    const out = t ?? source;
    if (value !== out) el.setAttribute(a, out);
    memo ||= {}; memo[a] = { src: source, out };
  }
  if (memo) attrMemo.set(el, memo);
}

export function translateIn(root = document.body) {
  if (!root) return;
  const dict = current.code === 'en' ? null : dicts.get(current.code);
  applying = true;
  try {
    const texts = [], els = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    for (let n = root.nodeType === 1 ? root : walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === 1) { if (!off(n)) els.push(n); }
      else if (!off(n)) texts.push(n);
    }
    texts.forEach(n => translateText(n, dict));
    els.forEach(el => translateAttrs(el, dict));
    if (dict) {
      const parts = document.title.split(' · ');
      const title = parts.map(p => lookup(dict, p) ?? p).join(' · ');
      if (title !== document.title) document.title = title;
    }
  } finally { observer?.takeRecords(); applying = false; }
}

function persist(key, value) { try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ } }
function recall(key) { try { return localStorage.getItem(key); } catch { return null; } }

export function setLanguage(code, { save = true } = {}) {
  current = locales.find(l => l.code === code) || locales[0];
  document.documentElement.lang = current.lang;
  document.body.dataset.lang = current.code;
  if (save) {
    persist(STORE, current.code);
    try { const url = new URL(location.href); current.code === 'en' ? url.searchParams.delete('lang') : url.searchParams.set('lang', current.code); history.replaceState(history.state, '', url); } catch { /* file:// */ }
  }
  translateIn(document.body);
  listeners.forEach(fn => fn(current));
}
export function setLens(value) {
  lens = LENSES.includes(value) ? value : 'off';
  document.body.dataset.lens = lens;
  persist(LENS_STORE, lens);
  listeners.forEach(fn => fn(current));
}

// One floating peek for the reach lens: pointer or keyboard focus, never both open.
function mountPeek() {
  const peek = document.createElement('div');
  peek.className = 'i18n-peek'; peek.setAttribute('role', 'tooltip'); peek.setAttribute('translate', 'no'); peek.lang = 'en'; peek.hidden = true;
  document.body.appendChild(peek);
  peek.id = 'language-peek';
  let anchor = null, described = null;
  const hide = () => {
    peek.hidden = true; anchor = null;
    if (described) {
      const ids = (described.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== peek.id);
      if (ids.length) described.setAttribute('aria-describedby', ids.join(' ')); else described.removeAttribute('aria-describedby');
      described = null;
    }
  };
  onLanguageChange(hide);
  const place = () => {
    const r = anchor.getBoundingClientRect();
    peek.style.left = `${Math.max(8, Math.min(innerWidth - peek.offsetWidth - 8, r.left))}px`;
    peek.style.top = `${r.bottom + 6 + peek.offsetHeight > innerHeight ? r.top - peek.offsetHeight - 6 : r.bottom + 6}px`;
  };
  let moved = true;
  const show = e => {
    if (lens !== 'reach' || current.code === 'en') return;
    // Content scrolling under a still pointer is not the reader pointing somewhere new.
    if (e.type === 'focusin') moved = false; else if (!moved && focused()) return;
    const el = e.target.closest?.('[data-src]') || (e.type === 'focusin' ? e.target.querySelector?.(':scope [data-src]') : null);
    if (!el) { if (!focused()) { peek.hidden = true; anchor = null; } return; }
    hide(); anchor = el; peek.textContent = el.dataset.src; peek.hidden = false; place();
    if (e.type === 'focusin') {
      described = e.target;
      described.setAttribute('aria-describedby', [described.getAttribute('aria-describedby'), peek.id].filter(Boolean).join(' '));
    }
  };
  document.addEventListener('pointermove', () => { moved = true; }, { passive: true });
  document.addEventListener('pointerover', show);
  document.addEventListener('focusin', show);
  const focused = () => anchor && document.activeElement !== document.body && document.activeElement?.contains(anchor);
  document.addEventListener('pointerout', e => { if (!e.relatedTarget?.closest?.('[data-src]') && !focused()) peek.hidden = true; });
  document.addEventListener('focusout', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('hashchange', hide);
  addEventListener('resize', hide);
  // Focus may scroll its target into view: follow a focused anchor, let a pointer peek go.
  addEventListener('scroll', () => {
    if (!peek.hidden && focused()) place(); else peek.hidden = true;
  }, { passive: true, capture: true });
}

export function mountI18n(bundle) {
  if (bundle?.locales?.length) {
    locales = [locales[0], ...bundle.locales.map(d => d.meta)];
    dicts = new Map(bundle.locales.map(d => [d.meta.code, d]));
  }
  const requested = new URLSearchParams(location.search).get('lang');
  const code = locales.some(l => l.code === requested) ? requested : recall(STORE);
  lens = LENSES.includes(recall(LENS_STORE)) ? recall(LENS_STORE) : 'off';
  document.body.dataset.lens = lens;
  mountPeek();
  // Later renders (routes, panels, status lines) are translated as they appear.
  let queued = false;
  const pending = new Set();
  observer = new MutationObserver(records => {
    if (applying || current.code === 'en') return;
    for (const r of records) pending.add(r.type === 'childList' ? r.target : r.target.nodeType === 3 ? r.target.parentNode : r.target);
    if (queued) return; queued = true;
    queueMicrotask(() => { queued = false; const roots = [...pending]; pending.clear(); roots.forEach(n => n?.isConnected && translateIn(n)); });
  });
  observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  setLanguage(code || 'en', { save: !!requested });
}
