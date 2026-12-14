import test from 'node:test';
import assert from 'node:assert/strict';
import {createFootwork,damp,turnToward,strikePose,solveKnee} from '../src/app/dojo-motion.js';

test('contact feet remain planted during a small movement, then lift into a step',()=>{
  const move=createFootwork(),start=move({time:0,x:0,z:0,heading:0});
  const contact=move({time:.02,x:.05,z:0,heading:0});
  assert.deepEqual(contact,start);
  let lifted=false,landed=false;
  for(let i=2;i<=40;i++){const feet=move({time:i*.02,x:Math.min(i*.05,.7),z:0,heading:0});lifted ||= feet.some(p=>p.y>.08);if(lifted&&i>30)landed ||= feet.every(p=>p.planted);}
  assert(lifted);assert(landed);
});
test('footwork does not advance on a paused repaint, and a new round resets its anchors',()=>{
  const move=createFootwork();move({time:0,x:0,z:0,heading:0});
  move({time:.1,x:.5,z:.1,heading:0});const mid=move({time:.15,x:.6,z:.1,heading:0});
  for(let i=0;i<10;i++)assert.deepEqual(move({time:.15,x:.6,z:.1,heading:0}),mid);
  const reset=move({time:0,x:-3,z:2,heading:Math.PI/2});
  assert(reset.every(p=>p.planted&&p.y===.075));assert(reset.every(p=>Math.hypot(p.x+3,p.z-2)<.4));
});
test('backward and lateral footwork stay finite; Stillness uses grounded fixed poses',()=>{
  for(const [dx,dz] of [[-1,0],[0,-1],[1,1]]){
    const move=createFootwork();for(let i=0;i<100;i++){
      const feet=move({time:i/60,x:dx*i*.03,z:dz*i*.03,heading:Math.PI/3});
      assert(feet.every(p=>[p.x,p.y,p.z].every(Number.isFinite)));assert(feet.every(p=>p.y>=.075));
    }
    const still=move({time:2,x:0,z:0,heading:0,reduced:true});assert(still.every(p=>p.planted&&p.y===.075));
  }
});
test('pose damping is frame-rate independent and turns take the short arc',()=>{
  const full=damp(0,1,.1),halves=damp(damp(0,1,.05),1,.05);assert(Math.abs(full-halves)<1e-12);
  assert.equal(damp(.4,1,0),.4);
  const a=Math.PI-.01,b=-Math.PI+.01,turned=turnToward(a,b,.02);assert(turned>a&&turned<a+.02);
});

test('the full articulated rig keeps every joint finite through walking, guarding, striking and resetting',async()=>{
  const {createDojoFighter}=await import('../src/app/dojo-rig.js');
  const {Scene}=await import('../xi/vendor/three.min.js');
  const rig=createDojoFighter(new Scene());rig.root.scale.setScalar(1.15);
  for(let i=0;i<180;i++){
    rig.root.position.set(Math.sin(i/40),0,i*.015);rig.root.rotation.y=i*.02;
    rig.update({time:i/60,speed:2,guard:i>20&&i<50,kata:i>=60&&i<90?{stage:0,elapsed:(i-60)/60,windup:.12,active:.18,recovery:.2}:null,dash:i>=100&&i<114?{t:(i-100)/60,x:1,z:-1}:null});
    rig.root.updateMatrixWorld(true);rig.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
  }
  const before=[];rig.root.traverse(o=>before.push(o.matrixWorld.elements.slice()));
  rig.update({time:179/60,speed:2});rig.root.updateMatrixWorld(true);
  const after=[];rig.root.traverse(o=>after.push(o.matrixWorld.elements.slice()));assert.deepEqual(after,before,'paused pose must remain fixed');
  rig.update({time:0,reduced:true});rig.root.updateMatrixWorld(true);rig.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));
});


test('strikes reach contact on the simulation boundary and return continuously to guard',()=>{
  for(const windup of [.12,.66,.82,1.02]){
    const active=.18,recovery=.2,sample=t=>strikePose({elapsed:t,windup,active,recovery});
    assert.deepEqual(sample(-.01),{coil:0,reach:0});
    assert.equal(sample(windup).reach,1,'contact must coincide with the damage/guard beat');
    assert(sample(windup-.04).reach<1,'last windup frames commit toward contact');
    assert(sample(windup+active/2).reach>.72,'follow-through retains weight');
    for(const boundary of [windup,windup+active,windup+active+recovery]){
      const before=sample(boundary-1e-7),after=sample(boundary+1e-7);
      assert(Math.abs(before.reach-after.reach)<1e-5,'no reach pop between phases');
      assert(Math.abs(before.coil-after.coil)<1e-5,'no torso snap between phases');
    }
    assert.deepEqual(sample(windup+active+recovery+.01),{coil:0,reach:0});
    for(let t=0;t<windup+active+recovery;t+=1/120){const pose=sample(t);assert(Number.isFinite(pose.coil));assert(pose.reach>=0&&pose.reach<=1);}
  }
});


test('lead foot supports the striking hand and the knee preserves limb length laterally',()=>{
  const feet=createFootwork()({time:0,x:0,z:0,heading:0});
  assert(feet[0].z>feet[1].z,'left striking side leads toward +Z');
  for(const foot of [[-.3,.075,.24],[.3,.075,-.24],[-.15,.55,.65]]){
    const hip=[-.15,.9,0],knee=solveKnee(hip,foot);
    const distance=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
    assert(Math.abs(distance(hip,knee)-.49)<1e-10);
    assert(Math.abs(distance(knee,foot)-.49)<1e-10);
  }
});

test('weight follows the support foot, responds to travel, settles after braking and freezes on pause',async()=>{
 const {createWeightShift}=await import('../src/app/dojo-motion.js');const shift=createWeightShift();
 const feet=[{x:-.18,z:.24,planted:false},{x:.18,z:-.24,planted:true}];
 shift({time:0,x:0,z:0,heading:0,feet});
 const support=shift({time:.1,x:0,z:0,heading:0,feet});assert(support.x>0&&support.z<0,'weight moves toward the supporting foot');
 let moving;
 for(let i=2;i<=30;i++)moving=shift({time:i/60,x:(i-1)*.05,z:0,heading:0,feet});
 assert(moving.roll<0&&moving.drop>0,'lateral movement loads the stance');
 const fixed=shift({time:.5,x:1.45,z:0,heading:0,feet});
 for(let i=0;i<8;i++)assert.deepEqual(shift({time:.5,x:1.45,z:0,heading:0,feet}),fixed);
 let settled;for(let i=31;i<150;i++)settled=shift({time:i/60,x:1.45,z:0,heading:0,feet:feet.map(f=>({...f,planted:true}))});
 assert(Math.abs(settled.roll)<.001&&Math.abs(settled.x)<.001);
 const quiet=shift({time:3,x:1.5,z:0,heading:0,feet,reduced:true});assert(Object.values(quiet).every(v=>v===0));
});


test('fixed arm segments keep their lengths through guard, cross and unreachable targets',async()=>{
 const {solveArm}=await import('../src/app/dojo-motion.js');
 const d=(a,b)=>Math.hypot(...a.map((n,i)=>n-b[i]));
 for(const side of [-1,1])for(const target of [[side*.14,.60,.24],[0,.45,.9],[side*.29,.40,0],[2,2,3]]){
  const shoulder=[side*.29,.40,0],pole=[side*.34,.13,.18],{elbow,hand}=solveArm(shoulder,target,pole);
  assert(Math.abs(d(shoulder,elbow)-.31)<1e-9);assert(Math.abs(d(elbow,hand)-.30)<1e-9);
  assert(d(shoulder,hand)<.61);assert([...elbow,...hand].every(Number.isFinite));
 }
});

test('ready stance is asymmetric, bounded, deterministic and absent under reduced motion',async()=>{
 const {readyPose}=await import('../src/app/dojo-motion.js');
 const a=readyPose(1.2),b=readyPose(1.6);assert.notDeepEqual(a,b);assert.notEqual(a.lead,a.rear);
 assert.deepEqual(readyPose(1.2),a);assert(Object.values(a).every(n=>Math.abs(n)<.04));
 assert(Object.values(readyPose(1.2,{reduced:true})).every(n=>n===0));
 assert(Math.abs(readyPose(1.2,{guard:1}).lead)<Math.abs(a.lead));
});


test('directional dodge carries into landing, freezes on pause and yields to stillness',async()=>{
 const {createDodgeFlow}=await import('../src/app/dojo-motion.js');
 for(const [x,z] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const move=createDodgeFlow();move({time:0});let active;
  for(let i=1;i<=14;i++)active=move({time:i/60,dash:{t:i/60,x,z}});
  assert(active.amount>.5);assert(Math.sign(active.side||active.forward)===Math.sign(x||z));
  const landing=move({time:.25});assert(landing.amount>.3,'landing must carry compression beyond the dash');
  assert.deepEqual(move({time:.25}),landing,'paused landing stays fixed');
  const turned=move({time:.26,heading:Math.PI/2});
  assert(Math.abs(turned.side+z*turned.amount)<1e-10,'world direction survives a facing change');
  let rest;for(let i=17;i<70;i++)rest=move({time:i/60});assert(rest.amount<.001);
  move({time:1.2,dash:{t:0,x,z}});assert.equal(move({time:1.2,reduced:true}).amount,0);
  assert.equal(move({time:0}).amount,0,'round restart clears landing state');
 }
});

test('dodge steps retain one support foot and land without changing flight timing mid-step',()=>{
 const move=createFootwork();move({time:0,x:0,z:0,heading:0});let lowStep=false,afterDash=false;
 for(let i=1;i<=90;i++){
  const dodging=i<15,x=i<15?i*.09:1.26+(i<32?(i-14)*.025:.425);
  const feet=move({time:i/60,x,z:0,heading:0,dodge:dodging});
  assert(feet.some(f=>f.planted),'each frame has a support foot');
  if(dodging&&feet.some(f=>!f.planted)){lowStep=true;assert(feet.every(f=>f.y<=.12+1e-9));}
  if(!dodging&&feet.every(f=>f.planted))afterDash=true;
 }
 assert(lowStep&&afterDash);
});


test('fast lateral and backward dodges cannot stretch ankles beyond the stance',()=>{
 for(const [dx,dz] of [[1,0],[-1,0],[0,-1]]){
  const move=createFootwork();for(let i=0;i<50;i++){
   const t=Math.min(i,14)*.16,x=dx*t,z=dz*t,dodge=i<15;
   const feet=move({time:i/60,x,z,heading:0,scale:1.15,dodge});
   assert(feet.every(f=>Math.hypot(f.x-x,f.z-z)/1.15<=(dodge?.58:.48)+1e-9));
  }
 }
});


test('curved punch return leaves contact and next-action boundaries unchanged',async()=>{
 const {strikeReturnArc}=await import('../src/app/dojo-motion.js');
 const sample=elapsed=>strikeReturnArc({stage:0,elapsed,windup:.12,active:.18,recovery:.2});
 assert.equal(sample(.12),0);assert.equal(sample(.30),0);assert.equal(sample(.50),0);
 assert(sample(.40)>.99);assert(sample(.30+1e-5)<1e-6);assert(sample(.50-1e-5)<1e-6);
 assert.equal(strikeReturnArc(null),0);
 assert.equal(strikeReturnArc({stage:2,elapsed:.4,windup:.12,active:.18,recovery:.2}),0);
 for(let t=0;t<.7;t+=1/120)assert(sample(t)>=0&&sample(t)<=1);
});


test('planted toes hold world heading while hips turn, then the next step carries the pivot',()=>{
  const move=createFootwork();move({time:0,x:0,z:0,heading:Math.PI-.03});
  const held=move({time:.02,x:0,z:0,heading:-Math.PI+.03});
  assert(held.every(f=>f.planted&&Math.abs(f.heading-(Math.PI-.03))<1e-8));
  let lifting=false;
  for(let i=2;i<=60;i++){
    const feet=move({time:i/60,x:0,z:0,heading:-Math.PI/2});
    lifting ||= feet.some(f=>!f.planted);
    assert(feet.every(f=>Number.isFinite(f.heading)));
    assert(feet.every(f=>Math.abs(f.heading-(Math.PI-.03))<Math.PI));
  }
  assert(lifting);
  const landed=move({time:1.1,x:0,z:0,heading:-Math.PI/2});
  assert(landed.every(f=>f.planted));
  assert(landed.every(f=>Math.abs(Math.atan2(Math.sin(f.heading+Math.PI/2),Math.cos(f.heading+Math.PI/2)))<1e-6));
  assert.deepEqual(move({time:1.1,x:0,z:0,heading:-Math.PI/2}),landed,'paused repaint does not rotate the feet');
});


test('travel follows opposing foot contact, settles at rest and freezes with bout time',async()=>{
 const {createStrideFlow}=await import('../src/app/dojo-motion.js');const flow=createStrideFlow();
 const feet=[{x:-.18,z:.24,y:.075},{x:.18,z:-.45,y:.11}];flow({time:0,feet,moving:1});
 let pose;for(let i=1;i<=30;i++)pose=flow({time:i/60,feet,moving:1});
 assert(pose.left<-.07&&Math.abs(pose.right)<1e-12,'right trailing foot draws the left arm back');
 assert(pose.leftLift>0&&pose.rightLift===0);assert(pose.twist>0);
 assert.deepEqual(flow({time:.5,feet,moving:0}),pose,'repainting a paused frame cannot change travel');
 for(let i=31;i<=120;i++)pose=flow({time:i/60,feet,moving:0});
 assert(Object.values(pose).every(n=>Math.abs(n)<1e-6),'stop returns to guard without a new gait cycle');
 assert(Object.values(flow({time:3,feet,moving:1,reduced:true})).every(n=>n===0));
 assert(Object.values(flow({time:0,feet,moving:1})).every(n=>n===0));
});
