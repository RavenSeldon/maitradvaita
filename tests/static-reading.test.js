import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadData } from '../src/core/load.js';
import { staticReadingPages } from '../scripts/static-reading.js';

test('every published record is reachable as conventional HTML with no script dependency',()=>{
  const data=loadData(), pages=staticReadingPages(data), index=pages.get('index.html');
  assert.equal(pages.size,data.nodes.length+1);
  assert.match(index,/Skip to content/);
  assert.match(index,/id="content"/);
  assert.match(index,/\.\.\/data\.json/);
  for(const n of data.nodes){
    assert.ok(index.includes(`href="records/${n.id}.html"`),n.id);
    const html=pages.get(`records/${n.id}.html`);
    assert.match(html,/<!doctype html>/i);
    assert.match(html,/Sources and provenance/);
    assert.match(html,/acceptance/i);
    assert.match(html,/inherited from the published data/);
    assert.match(html,/href="\.\.\/index\.html"/);
    assert.doesNotMatch(html,/<script/i);
    assert.doesNotMatch(html,/<img/i);
    if(n.kind==='motif') assert.match(html,/Imagined lore · symbolic, not evidence/);
  }
});
test('static record links distinguish the public room alias and recorded relationship caveats',()=>{
  const data=loadData(), pages=staticReadingPages(data);
  assert.match(pages.get('records/motif-nirvana.html'),/\.\.\/\.\.\/index\.html#\/cyberhalla/);
  const r=data.relations.find(x=>x.caveat);
  assert.ok(r);
  const html=pages.get(`records/${r.from}.html`);
  assert.match(html,/Caveat:/);
  assert.match(html,/A path is not proof/);
  assert.match(html,/Relationship provenance/);
});
test('static HTML escapes authored text, refuses unsafe record IDs and never links an executable URL',()=>{
  const data={nodes:[{id:'a',title:'<script>bad</script>',kind:'work',status:'WORKING',verification:'unchecked',canonicalUrl:'javascript:alert(1)',summary:'<img src=x onerror=alert(1)>',cites:[{source:'x',locator:'<&>'}]}],sources:[{key:'x',title:'Bad link',url:'javascript:alert(1)'}],relations:[]};
  const page=staticReadingPages(data).get('records/a.html');
  assert.match(page,/&lt;script&gt;bad&lt;\/script&gt;/);
  assert.match(page,/&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(page,/href="javascript:/i);
  assert.throws(()=>staticReadingPages({...data,nodes:[{...data.nodes[0],id:'../escape'}]}),/Invalid record ID/);
});
