import * as T from '../xi/vendor/three.min.js'
import assert from 'node:assert/strict'
import test from 'node:test'
import {beat,targets,placeLegs} from '../xi/violet-hour/step.js'
import {grade} from '../xi/violet-hour/trial.js'

test('Violet Hour scores the timing window and excludes misses',()=>{
  assert.deepEqual([2.62,2.50,2.42,2.85].map(t=>grade(t,0).points),[100,70,0,0])
})
test('Violet Hour reaches both ankle targets without sinking a sole',()=>{
  const rig=new T.Group()
  function joint(parent,x,y){const obj=new T.Group();obj.position.set(x,y,0);parent.add(obj);return obj}
  const legs=[-1,1].map(s=>{
   const thigh=joint(rig,s*.114,1.04),knee=joint(thigh,0,-.43),ankle=joint(knee,0,-.43)
   return {thigh,knee,ankle}
  })
  const err=[0,0]
  let y=1,at=0
  for(let f=0;f<=1920;f++){
   const p=beat(f/240)
   placeLegs(p,rig,legs)
   for(const [i,{ankle}] of legs.entries()){
    const a=ankle.getWorldPosition(new T.Vector3()),q=targets(p,i?1:-1)
    const d=a.distanceTo(new T.Vector3(q.x,q.y,q.z))
    if(d>err[1])at=p.t
    err[1]=Math.max(d,err[1])
    if(q.lift<1e-6)err[0]=Math.max(d,err[0])
    for(const z of [-.09,.17,.212])y=Math.min(y,ankle.localToWorld(new T.Vector3(0,-.165,z)).y)
   }
  }
  assert(err[0]<1e-5&&err[1]<1e-5&&y>-.00001, `ankle error ${err[1]} at ${at}s, minimum sole height ${y}`)
})
