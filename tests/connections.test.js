import test from 'node:test';
import assert from 'node:assert/strict';
import { connectionEdges, connectionPath, connectionStarts, nearbyQuestions, connectionHash, connectionNeighbours, connectionDestinations, sharedConnectionIdeas, connectionBreakdown } from '../src/app/connection-model.js';
import { buildGraph, view } from '../src/core/graph.js';
import { loadData } from '../src/core/load.js';
const node = (id, kind = 'concept', parent) => ({ id, title:id, kind, ...(parent ? {parent} : {}) });
const edge = (id, from, to, family='DOCUMENTARY', subtype='discusses') => ({id, from, to, family, subtype});
const fixture = { nodes:[node('a','work'),node('b','artifact','a'),node('c'),node('d','motif'),node('author','contributor')], relations:[edge('bc','b','c'),edge('cd','c','d','MOTIF','symbolic_echo'),edge('credit','a','author','CONTRIBUTION','authored'),edge('unsafe-shortcut','author','c')] };

test('paths preserve actual relationship direction and distinguish archive containment', () => {
 const v=view(buildGraph(fixture)), before=JSON.stringify(v);
 const p=connectionPath(v,'c','a');
 assert.deepEqual(p.nodes.map(n=>n.id),['c','b','a']);
 assert.equal(p.steps[0].reversed,true); assert.equal(p.steps[0].relation.from,'b');
 assert.equal(p.steps[1].relation.implicit,true); assert.equal(p.establishes,null);
 assert.equal(JSON.stringify(v),before);
});
test('documented selection excludes lore and contributor shortcuts, all mode preserves weakest tier',()=>{
 const v=view(buildGraph(fixture));
 assert.equal(connectionPath(v,'a','d'),null);
 assert.equal(connectionPath(v,'author','c',{mode:'all'}),null);
 assert.equal(connectionPath(v,'a','d',{mode:'all'}).tier,'mythic');
 assert.equal(connectionEdges(v,'all').some(r=>r.from==='author'||r.to==='author'),false);
});
test('explicit contains edges retain their provenance without a synthetic duplicate',()=>{
 const v=view(buildGraph({...fixture,relations:[...fixture.relations,edge('real-contains','a','b','DOCUMENTARY','contains')]}));
 const matches=connectionEdges(v).filter(r=>r.from==='a'&&r.to==='b');
 assert.equal(matches.length,1); assert.equal(matches[0].id,'real-contains'); assert.equal(matches[0].implicit,undefined);
});
test('all sixteen layer combinations constrain every path and containment',()=>{
 const layers=['record','relation','interpretation','myth'];
 const graph=buildGraph(loadData());
 for(let mask=0;mask<16;mask++) {
  const active=new Set(layers.filter((_,i)=>mask&(1<<i))), v=view(graph,{layers:active}), ids=new Set(v.nodes.map(n=>n.id));
  for(const e of connectionEdges(v,'all')) { assert.ok(ids.has(e.from)&&ids.has(e.to)); if(e.implicit) assert.ok(active.has('relation')); }
  for(const mode of ['all','documented']) for(const to of v.nodes) {
   const p=connectionPath(v,'method-preregistration',to.id,{mode});
   if(p) { assert.ok(p.nodes.every(n=>ids.has(n.id)&&n.kind!=='contributor')); if(mode==='documented') assert.equal(p.tier,'documented'); }
  }
 }
});
test('time filtering and hidden endpoints cannot leak into paths',()=>{
 const graph=buildGraph({nodes:[{...node('old'),time:{publishedAt:'2020-01-01',datePrecision:'day'}},{...node('future'),time:{publishedAt:'2030-01-01',datePrecision:'day'}}],relations:[edge('link','old','future')]});
 const v=view(graph,{date:'2025-01-01'});
 assert.equal(connectionPath(v,'old','future'),null); assert.equal(connectionEdges(v).length,0);
});
test('cycles, self paths, unknown IDs and unsupported relationship families are safe',()=>{
 const v={nodes:[node('a','concept','b'),node('b','concept','a'),node('c')],relations:[edge('bad','a','c','UNKNOWN')]};
 assert.equal(connectionPath(v,'a','a').steps.length,0); assert.equal(connectionPath(v,'missing','a'),null);
 assert.equal(connectionPath(v,'a','c'),null); assert.equal(connectionStarts(v).length,2);
});
test('starting ideas count distinct works; questions belong to works actually traversed',()=>{
 const v={nodes:[node('w','work'),node('x','artifact','w'),node('y','artifact','w'),node('m','method'),node('q','question','w'),node('other','work'),node('unrelated','question','other')],relations:[edge('xm','x','m','METHODOLOGICAL','uses_method'),edge('ym','y','m','METHODOLOGICAL','uses_method')]};
 assert.equal(connectionStarts(v)[0].works.length,1); assert.equal(connectionStarts(v)[0].degree,2);
 assert.deepEqual(nearbyQuestions(v,connectionPath(v,'m','w')).map(q=>q.node.id),['q']);
 assert.deepEqual(nearbyQuestions({...v,layers:new Set(['record'])},connectionPath(v,'m','w')),[]);
});
test('thread links encode endpoints and normalize unknown modes',()=>{
 assert.equal(connectionHash('a/b','x?y','unsafe'),'#/reading/a%2Fb/x%3Fy/documented');
});

test('neighbours group distinct relationships without losing direction or using contributor shortcuts',()=>{
 const v=view(buildGraph({...fixture,relations:[...fixture.relations,edge('cb','c','b','METHODOLOGICAL','uses_method')]}));
 const neighbours=connectionNeighbours(v,'b');
 const c=neighbours.find(n=>n.node.id==='c');
 assert.equal(c.links.length,2);
 assert.deepEqual(c.links.map(l=>l.reversed),[false,true]);
 assert.equal(neighbours[0].node.id,'c'); // substantive links before implicit containment
 assert.deepEqual(connectionNeighbours(v,'b',{exclude:['c']}).map(n=>n.node.id),['a']);
 assert.deepEqual(connectionNeighbours(v,'author',{mode:'all'}),[]);
});
test('neighbours respect relation modes, layer filtering, self loops and absent records',()=>{
 const g=buildGraph({...fixture,relations:[...fixture.relations,edge('self','c','c')]});
 const v=view(g);
 assert.deepEqual(connectionNeighbours(v,'c').map(n=>n.node.id),['b']);
 assert.deepEqual(connectionNeighbours(v,'c',{mode:'all'}).map(n=>n.node.id),['b','d']);
 assert.deepEqual(connectionNeighbours(view(g,{layers:new Set(['record'])}),'b'),[]);
 assert.deepEqual(connectionNeighbours(v,'missing'),[]);
});
test('every adjacent-record link opens a one-step path over the same visible edges',()=>{
 const graph=buildGraph(loadData()), layers=['record','relation','interpretation','myth'];
 for(let mask=0;mask<16;mask++) for(const mode of ['all','documented']) {
  const v=view(graph,{layers:new Set(layers.filter((_,i)=>mask&(1<<i)))});
  for(const node of v.nodes) for(const adjacent of connectionNeighbours(v,node.id,{mode})) {
   const path=connectionPath(v,node.id,adjacent.node.id,{mode});
   assert.equal(path.steps.length,1); assert.ok(adjacent.links.some(l=>l.relation.id===path.steps[0].relation.id));
  }
 }
});

test('destination groups separate direct, distant and unconnected records without hiding them',()=>{
 const visible=view(buildGraph(fixture));const groups=connectionDestinations(visible,'a');
 assert.deepEqual(groups.map(g=>g.id),['direct','further','unconnected','same']);
 assert.deepEqual(groups[0].records.map(r=>r.node.id),['b']);
 assert.equal(groups[1].records[0].distance,2);assert.equal(groups[1].records[0].node.id,'c');
 assert.equal(groups[2].records[0].node.id,'d');assert.equal(groups[2].records[0].distance,null);
 assert.equal(groups.some(g=>g.records.some(r=>r.node.id==='author')),false);
});
test('destination groups track mode, missing start and hidden relation layers',()=>{
 const visible=view(buildGraph(fixture));
 assert.equal(connectionDestinations(visible,'a',{mode:'all'}).some(g=>g.id==='unconnected'),false);
 assert.equal(connectionDestinations(visible,'missing')[0].id,'visible');
 const hidden=view(buildGraph(fixture),{layers:new Set(['record'])});
 assert.deepEqual(connectionDestinations(hidden,'a').map(g=>g.id),['unconnected','same']);
});


test('shared ideas retain explicit links and direction within two distinct works',()=>{
 const data={nodes:[node('left','work'),node('right','work'),node('entry','artifact','left'),node('idea','method')],relations:[edge('left-link','entry','idea','METHODOLOGICAL','uses_method'),edge('right-link','idea','right')]};
 const v=view(buildGraph(data)), original=JSON.stringify(v);
 const shared=sharedConnectionIdeas(v,'entry','right');
 assert.equal(shared.length,1);assert.equal(shared[0].node.id,'idea');
 assert.deepEqual(shared[0].sides.map(s=>s.work.id),['left','right']);
 assert.equal(shared[0].sides[0].links[0].node.id,'entry');
 assert.equal(shared[0].sides[1].links[0].relation.from,'idea');
 assert.deepEqual(sharedConnectionIdeas(v,'left','entry'),[]);
 assert.equal(JSON.stringify(v),original);
});
test('shared ideas respect modes and layers and cannot use contributor shortcuts',()=>{
 const data={nodes:[node('left','work'),node('right','work'),node('idea','concept'),node('author','contributor')],relations:[edge('left-link','left','idea'),edge('right-link','right','idea','STRUCTURAL_ANALOGY','analogy'),edge('credit','author','idea','CONTRIBUTION','authored')]};
 const graph=buildGraph(data), v=view(graph);
 assert.deepEqual(sharedConnectionIdeas(v,'left','right'),[]);
 assert.equal(sharedConnectionIdeas(v,'left','right',{mode:'all'}).length,1);
 assert.deepEqual(sharedConnectionIdeas(view(graph,{layers:new Set(['record','relation'])}),'left','right',{mode:'all'}),[]);
 assert.deepEqual(sharedConnectionIdeas(view(graph,{layers:new Set(['record','interpretation'])}),'left','right',{mode:'all'}),[]);
 assert.deepEqual(sharedConnectionIdeas(v,'author','right',{mode:'all'}),[]);
 assert.deepEqual(sharedConnectionIdeas(v,'missing','right'),[]);
});
test('real works expose preregistration as a shared method without creating a claim',()=>{
 const v=view(buildGraph(loadData())), shared=sharedConnectionIdeas(v,'schrodingers-civilization','sidus');
 assert.ok(shared.some(s=>s.node.id==='method-preregistration'));
 for(const item of shared) for(const side of item.sides) for(const link of side.links) assert.ok(v.relations.some(r=>r.id===link.relation.id));
});

test('equal-hop routes prefer documented links regardless of relation-ID order',()=>{
 const v={nodes:['s','a','b','t'].map(id=>node(id)),relations:[
   edge('00','s','a','MOTIF','symbolic_echo'),edge('01','a','t'),
   edge('90','s','b'),edge('91','b','t')
 ]};
 const path=connectionPath(v,'s','t',{mode:'all'});
 assert.deepEqual(path.nodes.map(n=>n.id),['s','b','t']);
 assert.equal(path.tier,'documented');
 assert.deepEqual(connectionBreakdown(path),{documented:2,containment:0,comparative:0,proposed:0,mythic:0});
 assert.equal(connectionPath({...v,relations:[...v.relations].reverse()},'s','t',{mode:'all'}).steps[0].relation.id,'90');
});
test('equal-hop improvement propagates through shared intermediate and prefers explicit edges',()=>{
 const v={nodes:[node('s'),node('a'),node('b'),node('c'),node('t','artifact','c')],relations:[
 edge('00','s','a','ORIGINAL_INTERPRETATION','reading'),edge('01','a','c'),
 edge('90','s','b','STRUCTURAL_ANALOGY','analogy'),edge('91','b','c'),edge('92','c','t')
 ]};
 const p=connectionPath(v,'s','t',{mode:'all'});
 assert.deepEqual(p.nodes.map(n=>n.id),['s','b','c','t']);
 assert.equal(p.steps.at(-1).relation.id,'92');
 assert.equal(p.tier,'comparative');assert.equal(p.establishes,null);
});
test('shortest hop semantics remain intact: a shorter mythic path can have a longer documented alternative',()=>{
 const v={nodes:['s','a','b','t'].map(id=>node(id)),relations:[
   edge('m','s','t','MOTIF','symbolic_echo'),edge('1','s','a'),edge('2','a','b'),edge('3','b','t')
 ]};
 assert.equal(connectionPath(v,'s','t',{mode:'all'}).steps.length,1);
 assert.equal(connectionPath(v,'s','t',{mode:'all'}).tier,'mythic');
 assert.equal(connectionPath(v,'s','t').steps.length,3);
});
