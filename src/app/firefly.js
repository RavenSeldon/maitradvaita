import { locator } from './pixy-memory.js';
// The marker rides inside one block of prose. Scrolling needs no listener or timer.
const prose = 'p,blockquote,h1,h2,h3,h4';
const skip = 'nav,button,summary,label,form,dialog,[hidden],[aria-hidden=true],[role=status],.sr-only,.eyebrow,.date-note,.clearing-standing,.record-meta,.dojo,.encounter,.nenoclock,.i18n-note,.chamber-path';
const interactive = 'a,button,summary,input,textarea,select,label,[contenteditable],canvas,[role=button],[role=slider]';
const wings = `<svg viewBox="0 0 32 36" aria-hidden="true" fill="none">
  <g stroke="#ff8776" stroke-width="1.2" stroke-linejoin="round">
    <path d="M16 19C6 17 -1 4 6 5Q14 6 16 19ZM16 19Q18 6 26 5C33 4 26 17 16 19Z" fill="#ff325b" fill-opacity=".38"/>
    <path d="M15 19Q3 14 4 22Q8 27 15 19ZM17 19Q29 14 28 22Q24 27 17 19Z" fill="#ffd19d" fill-opacity=".34"/>
    <path d="M16 15Q13 10 11 11M16 15Q19 10 21 11"/>
  </g>
  <path d="M16 11Q17 19 24 19Q17 20 16 32Q15 20 8 19Q15 19 16 11Z" fill="#fff1b8"/>
  <circle cx="16" cy="22" r="2.5" fill="#fffbe4"/>
</svg>`;

function readable(block) {
  return block && !block.closest(skip) && !block.querySelector('p,button,input,select') &&
    block.getClientRects().length && getComputedStyle(block).visibility === 'visible';
}

// Measure text fragments only. An italic word, a link and plain text can share a line.
function lines(block) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const range = document.createRange(), rows = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.data.trim() || node.parentElement.closest('svg,cite,.sr-only,[aria-hidden=true]')) continue;
    range.selectNodeContents(node);
    for (const rect of range.getClientRects()) {
      if (!rect.height || !rect.width) continue;
      const mid = rect.top + rect.height / 2;
      const row = rows.at(-1);
      if (row && mid >= row.top && mid <= row.bottom) {
        row.left = Math.min(row.left, rect.left);
        row.right = Math.max(row.right, rect.right);
        row.top = Math.min(row.top,rect.top);
        row.bottom = Math.max(row.bottom,rect.bottom);
      } else rows.push({node, left:rect.left,right:rect.right,top:rect.top,bottom:rect.bottom,mid});
    }
  }
  return rows;
}

function letter(node, offset) {
  const range = document.createRange();
  range.setStart(node,offset);
  range.setEnd(node,offset+1);
  return range.getBoundingClientRect();
}

// Remember a character at the beginning of this line so the light follows the
// same words through a change of font, zoom level or orientation.
function anchor(row) {
  let low = 0, high = row.node.length - 1;
  while (low < high) {
    const mid = (low+high) >> 1;
    if (letter(row.node,mid).bottom < row.mid) low = mid + 1;
    else high = mid;
  }
  while (low + 1 < row.node.length && /\s/.test(row.node.data[low])) low++;
  return {node:row.node,offset:low};
}
const nearest = (rows,y) => rows.reduce((best,r)=>Math.abs(r.mid-y)<Math.abs(best.mid-y)?r:best);

export function mountFirefly(main, light) {
  const marker = document.createElement('span');
  marker.id = 'reading-firefly';
  marker.setAttribute('aria-hidden','true');
  marker.translate = false;
  // Whitespace between SVG tags would otherwise become part of the quoted text.
  marker.innerHTML = wings.replace(/>\s+</g,'><');
  const comet = light.querySelector('svg');
  const icon = marker.firstElementChild.cloneNode(true);
  const syncLight = () => {
    const active = !!pageKey && enabled;
    light.toggleAttribute('data-firefly-on',active);
    if (active && comet.parentNode) comet.replaceWith(icon);
    else if (!active && icon.parentNode) icon.replaceWith(comet);
    light.title = active ? 'Firefly is on · Return to a line or retrace your steps' : 'Retrace your steps or jump to a galaxy';
  };
  let enabled = false, host, point, frame, pageKey, layers;
  const places = new Map();
  const size = new ResizeObserver(realignment);
  const blocks = () => [...main.querySelectorAll(prose)].filter(readable);
  const valid = () => host?.isConnected && host.contains(point.node) && point.node.length > point.offset;
  const bottom = () => document.querySelector('.wayfinder').getBoundingClientRect().top;

  function clear() {
    size.disconnect();
    marker.classList.remove('returning');
    const marked=marker.isConnected;
    marker.remove();
    if (marked) document.dispatchEvent(new Event('palace-firefly-clear'));
    for (const effect of marker.getAnimations({subtree:true})) effect.cancel();
    host?.removeAttribute('data-firefly-host');
    host = point = null;
  }
  function paint(row) {
    const rect = host.getBoundingClientRect();
    marker.style.left = (row.left - rect.left - host.clientLeft) + 'px';
    marker.style.top = (row.top - rect.top - host.clientTop) + 'px';
    marker.style.width = (row.right - row.left) + 'px';
    marker.style.height = (row.bottom - row.top) + 'px';
    marker.style.setProperty('--wing',Math.max(10,Math.min(21,row.left-2))+'px');
  }
  function realignment() {
    if (!valid()) return clear();
    const rows = lines(host);
    if (!rows.length) return;
    const rect = letter(point.node,point.offset);
    paint(nearest(rows,rect.top+rect.height/2));
    document.dispatchEvent(new Event('palace-firefly-align'));
  }
  function reveal() {
    if (!valid()) return;
    const rect = marker.getBoundingClientRect();
    const center = (rect.top + rect.bottom) / 2;
    window.scrollBy({top:center - (bottom()+48)/2,behavior:'instant'});
  }
  function mark(block, row, follow = false, original = null) {
    clear();
    host = block;
    point = original || anchor(row);
    host.dataset.fireflyHost = getComputedStyle(host).position === 'static' ? 'relative' : 'positioned';
    paint(row);
    const text = block.textContent;
    host.append(marker);
    size.observe(host);
    document.dispatchEvent(new Event('palace-firefly-mark'));
    places.delete(pageKey);
    places.set(pageKey,{text,offset:point.offset,
      index:[...main.querySelectorAll(prose)].indexOf(block),nodeIndex:textNodes(block).indexOf(point.node)});
    if (places.size > 8) places.delete(places.keys().next().value);
    if (follow && (row.top < 60 || row.bottom > bottom()-16)) reveal();
  }
  function textNodes(el) {
    const nodes = [], walker = document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    return nodes;
  }
  function resume(saved = places.get(pageKey)) {
    if (!saved) return;
    const block = main.querySelectorAll(prose)[saved.index];
    if (!readable(block)) return;
    if (saved.text!==undefined ? block.textContent!==saved.text : locator(block.textContent)!==saved.signature) return;
    const node = textNodes(block)[saved.nodeIndex];
    if (!node || node.length <= saved.offset) return;
    const rect = letter(node,saved.offset), rows = lines(block);
    if (!rows.length) return;
    mark(block,nearest(rows,rect.top+rect.height/2),false,{node,offset:saved.offset});
    return true;
  }
  function begin(follow) {
    const edge = bottom(), choices = blocks();
    let first;
    for (const block of choices) {
      const rect = block.getBoundingClientRect();
      if (rect.top >= edge || rect.bottom <= 48) continue;
      const row = lines(block).find(r=>r.top >= 48 && r.bottom <= edge-5);
      if (!row) continue;
      first ||= {block,row};
      if (block.matches('p,blockquote')) { mark(block,row); return; }
    }
    if (first) mark(first.block,first.row);
    else if (follow) {
      const block = choices.find(el=>el.getBoundingClientRect().top>48 && lines(el).length);
      if (block) mark(block,lines(block)[0],true);
    }
  }
  function step(delta) {
    if (!valid() || !readable(host)) return begin(true);
    const rows = lines(host);
    if (!rows.length) return begin(true);
    const rect = letter(point.node,point.offset);
    const current = nearest(rows,rect.top+rect.height/2);
    const next = rows[rows.indexOf(current)+delta];
    if (next) return mark(host,next,true);
    const all = blocks();
    for (let i=all.indexOf(host)+delta; all[i]; i+=delta) {
      const adjacent = lines(all[i]);
      if (adjacent.length) return mark(all[i],delta>0?adjacent[0]:adjacent.at(-1),true);
    }
    reveal();
  }
  // On an explicit return, or coming back to a visible passage, a single
  // streak runs home to the wings. No polling or repeating animation.
  function glint() {
    if (!valid() || document.hidden || document.body.classList.contains('still') ||
        matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('dialog[open]')) return;
    const rect = marker.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > bottom()) return;
    marker.querySelector('svg').animate([
      {filter:'drop-shadow(0 0 3px #ff6642)'}, {filter:'drop-shadow(0 0 9px #ffcf69) drop-shadow(0 0 7px #ff295e)'},
      {filter:'drop-shadow(0 0 3px #ff6642)'}
    ],{duration:420,delay:290});
    marker.classList.add('returning');
  }
  const settle = () => marker.classList.remove('returning');
  marker.addEventListener('animationend',settle);
  marker.addEventListener('animationcancel',settle);
  document.addEventListener('visibilitychange',glint);
  main.addEventListener('click',event=>{
    if (!enabled || !pageKey || event.defaultPrevented || event.target.closest(interactive) ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !window.getSelection()?.isCollapsed) return;
    const block = event.target.closest(prose);
    if (!readable(block)) return;
    const rows = lines(block);
    if (rows.length) mark(block,nearest(rows,event.clientY));
  });
  document.addEventListener('keydown',event=>{
    if (!enabled || !pageKey || event.defaultPrevented || event.isComposing ||
        event.ctrlKey || event.metaKey || event.altKey || event.shiftKey ||
        !['j','k'].includes(event.key) || event.target.closest(interactive) ||
        document.querySelector('dialog[open],.floating-panel:not([hidden])') || !window.getSelection()?.isCollapsed) return;
    event.preventDefault();
    step(event.key==='j'?1:-1);
  });

  return {
    visit(screen, activeLayers) {
      clear();
      cancelAnimationFrame(frame);
      const mask = [...activeLayers].sort().join('/');
      if (layers !== mask) places.clear();
      layers = mask;
      pageKey = screen==='cosmos' || document.body.matches('.dojo-active,.encounter-active') ? '' :
        [location.hash,document.body.dataset.lang,document.body.dataset.lens].join('|');
      syncLight();
      if (enabled && pageKey) frame = requestAnimationFrame(()=>resume());
    },
    context() { return pageKey && pageKey.slice(location.hash.length)+'|'+layers; },
    position() {
      if (!enabled || !valid()) return;
      const saved=places.get(pageKey);
      if (!saved) return;
      const {index,nodeIndex,offset,text}=saved;
      return {index,nodeIndex,offset,signature:locator(text),context:this.context()};
    },
    restore(saved) {
      if (!saved || !pageKey || saved.context!==this.context() || valid()) return false;
      cancelAnimationFrame(frame);
      if (!resume(saved)) return false;
      enabled=true;
      syncLight();
      return true;
    },
    controls() {
      const call = '<button type="button" data-call-pixy aria-haspopup="dialog"><span>Call PIXY · Firefly guide</span><b aria-hidden="true">✦</b></button>';
      if (!pageKey) return '<section class="firefly-tools">' + call + '</section>';
      return `<section class="firefly-tools">
        <button type="button" data-firefly-switch role="switch" aria-checked="${enabled}" aria-label="Firefly reading light" aria-describedby="firefly-hint">
          ${wings}<span>Firefly<small id="firefly-hint">Tap a line to mark it.<br>J next · K previous</small></span>
          <b aria-hidden="true">${enabled?'On':'Off'}</b>
        </button>
        ${enabled && valid() && readable(host) ? '<button type="button" data-firefly-return>Return to my line <span aria-hidden="true">↶</span></button>' : ''}
        ${call}
      </section>`;
    },
    toggle() {
      enabled = !enabled;
      syncLight();
      if (enabled) {
        main.focus({preventScroll:true});
        begin(true);
      } else { clear(); places.clear(); }
      document.getElementById('announcement').textContent = enabled ?
        'Firefly on. Tap a line, or press J for the next line and K for the previous line.' : 'Firefly off.';
    },
    find() { main.focus({preventScroll:true}); reveal(); glint(); },
    forget() { places.clear(); clear(); }
  };
}
