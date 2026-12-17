import test from 'node:test';
import assert from 'node:assert/strict';
import { mountBoutReview } from '../src/app/dojo-review.js';
import { createBout, beginBout, pauseBout, act } from '../src/core/dojo.js';
class Element {
  constructor() { this.children=[];this.hidden=false;this.textContent=''; }
  replaceChildren(...children){this.children=children;}
  append(...children){this.children.push(...children);}
}
test('review is hidden in ready and combat, reads resolved exchanges only while paused, and clears on fresh bout',()=>{
  const saved=globalThis.document;
  globalThis.document={createElement:()=>new Element()};
  try {
    const root=new Element(), selectors=Object.fromEntries(['stats','insight','events','summary'].map(key=>['[data-review-'+key+']',new Element()]));
    root.querySelector=key=>selectors[key];
    const ui=mountBoutReview(root),s=createBout();
    ui.sync(s);assert.ok(root.hidden);
    beginBout(s);act(s,'strike');ui.sync(s);assert.ok(root.hidden);
    pauseBout(s);ui.sync(s);assert.equal(root.hidden,false);
    const stats=selectors['[data-review-stats]'];assert.equal(stats.children[2].children[0].textContent,'0 / 1');
    assert.equal(selectors['[data-review-summary]'].textContent,'Recent exchanges · 1');
    const events=selectors['[data-review-events]'];assert.match(events.children[0].children[1].textContent,/Strike missed/);
    const identity=events.children;ui.sync(s);assert.equal(events.children,identity);
    pauseBout(s);ui.sync(s);assert.ok(root.hidden);
    const next=createBout();beginBout(next);pauseBout(next);ui.sync(next);
    assert.equal(stats.children[2].children[0].textContent,'—');
    assert.equal(events.children[0].textContent,'No exchanges to review.');
  } finally { globalThis.document=saved; }
});
