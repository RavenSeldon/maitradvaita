import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveStop, unwind } from '../src/app/red-thread.js';
const nodes = [
  { id:'sidus',kind:'work',title:'Sīdus' },
  { id:'sidus-e1',kind:'finding',title:'Budget' },
  { id:'motif-nirvana',kind:'motif',title:'CYBERHALLA' }
];
const chambers = [{work:'sidus',rooms:[{id:'e1',node:'sidus-e1',label:'One budget'}]}];
const stop = (hash,visible=nodes) => resolveStop(hash,{nodes:visible},chambers);
test('The thread unwinds revisited stops and retains seven previous steps',()=>{
  assert.deepEqual(unwind(['one','two','three'],'one'),['one']);
  assert.deepEqual(unwind(['one','two'],'two'),['one','two']);
  const path = nodes.concat(nodes,nodes).reduce((r,_,i)=>unwind(r,String(i)),[]);
  assert.deepEqual(path,['1','2','3','4','5','6','7','8']);
});
test('The red thread uses public room labels and canonical hall aliases',()=>{
  assert.equal(stop('#/chamber/sidus/e1').label,'One budget');
  assert.equal(stop('#/chamber/sidus/e1').kind,'Sīdus');
  assert.equal(stop('#/node/motif-nirvana').href,stop('#/cyberhalla').href);
  assert.equal(stop('#/systems/research').kind,'Map');
  assert.equal(stop('#/realm/research').kind,'Galaxy');
  assert.equal(stop('#/reading/sidus/sidus-e1/all').label,'Sīdus ↔ Budget');
});
test('Invalid session values and invisible records cannot become trail links',()=>{
  for (const hash of [undefined,[],{},'//bad/', 'javascript:void(0)', '#/realm/%', '#/constructor',
    '#/chamber/sidus/bogus','#/node/sidus/extra','#/reading/sidus/sidus-e1/unknown'])
    assert.equal(stop(hash),null);
  for (const hash of ['#/chamber/sidus/e1','#/reading/sidus/sidus-e1/all','#/node/sidus-e1','#/cyberhalla'])
    assert.equal(stop(hash,nodes.slice(0,1)),null);
});
