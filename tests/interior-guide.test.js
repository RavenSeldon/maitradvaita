import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { buildGraph, view } from '../src/core/graph.js';
import { interiorGuide, guideMarkup } from '../src/app/interior-guide.js';

const graph=buildGraph(loadData());
const all=view(graph);
test('the frozen cosmos never gets interior navigation',()=>{
  assert.equal(interiorGuide(all,'cosmos'),null);
  assert.equal(guideMarkup(interiorGuide(all,'cosmos')),'');
  assert.equal(interiorGuide(all,'unrecognized'),null);
});
test('guide gives real context at every principal interior route',()=>{
  for (const screen of ['systems','chambers','realm','node','chamber','strata','reading','about','expansions','symbols','tongues']){
    const g=interiorGuide(all,screen,screen==='node'?'sidus':'');
    assert.ok(g.location);
    assert.ok(g.links.length>0 && g.links.length<=3);
    assert.ok(g.links.every(l=>l.href.startsWith('#/')));
    const html=guideMarkup(g);
    assert.match(html,/aria-label="Interior wayfinder"/);
    assert.match(html,/data-guide-read/);
    assert.match(html,/\.\/reading\/index\.html/);
    assert.equal(new Set(g.links.map(l=>l.href)).size,g.links.length);
  }
});
test('interior passages are real, distinct, visible record destinations',()=>{
  const g=interiorGuide(all,'reading');
  assert.equal(g.passages.length,4);
  assert.ok(g.passages.every(p=>all.nodes.some(n=>n.id===p.id)));
  assert.ok(g.passages.find(p=>p.id==='motif-nirvana').href==='#/cyberhalla');
  assert.equal(interiorGuide(all,'node','motif-manjushri').tone,'blade');
  assert.equal(interiorGuide(all,'node','motif-still-point').tone,'still');
  assert.equal(interiorGuide(all,'node','motif-stillpoint-dojo').tone,'dojo');
  assert.ok(!interiorGuide(all,'node','motif-nirvana').passages.some(p=>p.id==='motif-nirvana'));
});
test('hidden layers cannot leak through the wayfinder even on a bookmarked route',()=>{
  const v=view(graph,{layers:new Set(['record'])});
  const g=interiorGuide(v,'node','motif-manjushri');
  assert.equal(g.location,'Record');
  assert.deepEqual(g.passages,[]);
  assert.deepEqual(g.related,[]);
  assert.ok(!guideMarkup(g).includes('Mañjuśrī'));
  assert.ok(!guideMarkup(g).includes('Cyberhalla'));
  assert.ok(!g.links.some(l=>l.label==='Trace connections'));
});
test('recorded threads retain type and stronger tier, exclude authorship, never invent edges',()=>{
  const ranking=['documented','comparative','proposed','mythic'];
  for(const n of all.nodes){
    const g=interiorGuide(all,'node',n.id);
    assert.ok(g.related.length<=4);
    let previous=-1;
    for(const r of g.related){
      const rank=ranking.indexOf(r.tier);
      assert.ok(rank>=previous);
      previous=rank;
      const target=all.nodes.find(x=>x.title===r.label||x.id==='maitradvaita'&&r.label==='The mind palace');
      assert.ok(target);
      assert.ok(all.relations.some(edge=>edge.family!=='CONTRIBUTION'&&((edge.from===n.id&&edge.to===target.id)||(edge.to===n.id&&edge.from===target.id))));
    }
  }
});

test('the illustrated Seventh Seat shortcut follows the Record layer and never links to itself',()=>{
  const href = '#/node/seventh-seat';
  const reading = interiorGuide(all,'reading');
  assert.equal(reading.feature.href,href);
  assert.ok(!reading.related.some(link=>link.href===href));
  assert.equal(interiorGuide(all,'node','seventh-seat').feature,null);
  const myth = view(graph,{layers:new Set(['myth'])});
  assert.equal(interiorGuide(myth,'reading').feature,null);
  assert.doesNotMatch(guideMarkup(interiorGuide(myth,'reading')),/seventh-seat/);
});

test('the Dark Moon walk rotates through visible motifs and never links to itself',()=>{
  const walk = interiorGuide(all,'reading').walk;
  assert.equal(walk.length,7);
  assert.equal(new Set(walk.map(stop=>stop.seal)).size,7);
  for (const [i,stop] of walk.entries()) {
    const room = interiorGuide(all,'node',stop.id);
    assert.ok(!room.walk.some(other=>other.id===stop.id));
    assert.equal(room.walk[0].id,walk[(i+1)%walk.length].id);
    assert.equal(stop.title,all.nodes.find(n=>n.id===stop.id).title);
  }
  const records = view(graph,{layers:new Set(['record'])});
  assert.doesNotMatch(guideMarkup(interiorGuide(records,'reading')),/moon-trigger|moon-walk/);
});
