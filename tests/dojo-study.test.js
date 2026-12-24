import test from 'node:test';
import assert from 'node:assert/strict';
import {windupStudy} from '../src/app/dojo-study.js';
import {act,stepBout,attackHits} from '../src/core/dojo.js';

test('each study tick predicts the actual guard result on all three attacks at both paces',()=>{
  for(const stepped of [false,true])for(const round of [1,2,3]){
    const {frames,first}=windupStudy(round,stepped);
    assert(first>0&&first<frames.length);
    frames.forEach((original,i)=>{
      assert(attackHits(original.enemy,original.player));
      assert.equal(original.review.total,0);
      const s=structuredClone(original);
      assert(act(s,'guard'));
      for(let j=i;j<frames.length;j++)stepBout(s,1/60);
      assert.equal(s.parries,i>=first?1:0);
      assert.equal(original.player.guard,false);
    });
  }
});
