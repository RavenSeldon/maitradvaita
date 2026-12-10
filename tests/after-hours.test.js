import test from 'node:test';
import assert from 'node:assert/strict';
import { afterHours, nightDoors } from '../src/app/after-hours.js';
import { buildGraph, view } from '../src/core/graph.js';
import { loadData } from '../src/core/load.js';

test('after-hours destinations follow the active view and never recover hidden myths', () => {
  const graph=buildGraph(loadData()), layers=['record','relation','interpretation','myth'];
  for(let mask=0;mask<16;mask++) {
    const visible=view(graph,{layers:new Set(layers.filter((_,i)=>mask&(1<<i)))});
    const html=afterHours(visible);
    if(!visible.layers.has('myth')) assert.equal(html,'');
    for(const [,id] of html.matchAll(/href="#\/node\/([^"]+)"/g)) assert.ok(visible.nodes.some(n=>n.id===id));
    if(html) assert.match(html, /href="#\/realm\/ariela"/);
  }
  assert.equal(afterHours({layers:new Set(['myth']),nodes:[]}), '');
});

test('featured playable doors respect all layer combinations and absent records',()=>{
 const graph=buildGraph(loadData()), layers=['record','relation','interpretation','myth'];
 for(let mask=0;mask<16;mask++){
  const visible=view(graph,{layers:new Set(layers.filter((_,i)=>mask&(1<<i)))}),html=nightDoors(visible);
  assert.equal(!!html,visible.layers.has('myth'));
  if(html){assert.match(html,/href="#\/node\/motif-stillpoint-dojo"/);assert.match(html,/href=".\/xi\/"/);}
 }
 assert.equal(nightDoors({layers:new Set(['myth']),nodes:[]}),'');
});
