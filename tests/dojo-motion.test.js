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
   const limit=dodge?.58:.48+.10*Math.exp(-10*(i-14)/60);
   assert(feet.every(f=>Math.hypot(f.x-x,f.z-z)/1.15<=limit+1e-9));
   if(i>=33)assert(feet.every(f=>Math.hypot(f.x-x,f.z-z)/1.15<.485));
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


test('garment follow-through trails a turn, freezes on pause and settles after release',async()=>{
 const {createClothFlow}=await import('../src/app/dojo-motion.js');const flow=createClothFlow();
 flow({time:0});const turn=flow({time:.1,turn:.2,pitch:.12});
 assert(turn.turn>0&&turn.turn<.2);assert(turn.pitch>0&&turn.pitch<.12);
 for(let i=0;i<10;i++)assert.deepEqual(flow({time:.1,turn:-.2}),turn);
 const release=flow({time:.2});assert(release.turn>0&&release.turn<turn.turn);
 let settled;for(let i=3;i<=80;i++)settled=flow({time:i/10});
 assert(Math.abs(settled.turn)<1e-8);
 assert.deepEqual(flow({time:0}),{pitch:0,turn:0,roll:0});
 flow({time:.1,pitch:.2,turn:.2});assert.deepEqual(flow({time:.2,reduced:true}),{pitch:0,turn:0,roll:0});
});


test('strike weight leads the final hand extension and stays continuous through contact',async()=>{
 const {strikeWeight}=await import('../src/app/dojo-motion.js');
 const kata={stage:0,windup:.2,active:.18,recovery:.2};
 assert(strikeWeight({...kata,elapsed:.1})>0);
 assert.equal(strikePose({...kata,elapsed:.1}).reach,0);
 assert(Math.abs(strikeWeight({...kata,elapsed:.2-1e-6})-strikeWeight({...kata,elapsed:.2}))<1e-5);
 for(let i=0;i<=100;i++){const w=strikeWeight({...kata,elapsed:i/100});assert(w>=0&&w<=1);}
 assert.equal(strikeWeight(null),0);assert.equal(strikeWeight({...kata,elapsed:1}),0);
});

test('strike has readable anticipation and a continuous ninety-millisecond contact hold',()=>{
 for(const windup of [.12,.15,.66,.82]){
  const sample=elapsed=>strikePose({elapsed,windup,active:.18,recovery:.2});
  if(windup>.15){assert.equal(sample(.06).coil,1);assert.equal(sample(windup-.09).coil,1);}
  for(const offset of [0,.016,.033,.066,.089])assert.deepEqual(sample(windup+offset),{coil:-.2,reach:1});
  for(const boundary of [windup-.08,windup,windup+.09,windup+.18,windup+.38]){
   const left=sample(boundary-1e-7),right=sample(boundary+1e-7);
   assert(Math.abs(left.reach-right.reach)<1e-5);assert(Math.abs(left.coil-right.coil)<1e-5);
  }
 }
});

test('actual rig reaches the same contact key at 30, 60 and 120 fps, then keeps the other hand recovering',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const {Scene,Vector3}=await import('../xi/vendor/three.min.js');
 const snapshots=[];
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new Scene());rig.update({time:0});
  const kata={stage:0,hand:-1,windup:.12,active:.18,recovery:.2};
  for(let i=1;i/fps<.12;i++)rig.update({time:i/fps,kata:{...kata,elapsed:i/fps}});
  rig.update({time:.12,kata:{...kata,elapsed:.12}});rig.root.updateMatrixWorld(true);
  const fists=[];rig.root.traverse(o=>{if(o.name==='wrapped fist')fists.push(o);});
  snapshots.push(fists.map(f=>f.getWorldPosition(new Vector3()).toArray()));
  const before=fists[0].position.clone();
  rig.update({time:.12+1/fps,kata:{...kata,hand:1,elapsed:.12}});
  assert(fists[0].position.distanceTo(before)<.20,'previous hand continues its return instead of teleporting to guard');
  const held=fists.map(f=>f.position.toArray());
  rig.update({time:.12+1/fps,kata:{...kata,hand:1,elapsed:.3}});
  assert.deepEqual(fists.map(f=>f.position.toArray()),held,'paused repaint cannot advance an authored key');
 }
 for(const s of snapshots.slice(1))for(let hand=0;hand<2;hand++)for(let axis=0;axis<3;axis++)
  assert(Math.abs(s[hand][axis]-snapshots[0][hand][axis])<1e-9,'contact pose must not lag at a different frame rate');
});

test('a counter unwinds the dodge lean while the previous landing remains continuous and pauseable',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const {Scene}=await import('../xi/vendor/three.min.js');
 const counter=createDojoFighter(new Scene()),landing=createDojoFighter(new Scene());let previous=null,maxStep=0;
 for(let i=0;i<=30;i++){
  const time=i/60,base={time,dash:i<14?{t:time,x:1,z:0}:null};
  landing.update(base);counter.update({...base,kata:i>=25?{stage:0,hand:-1,elapsed:.12+(i-25)/60,windup:.12,active:.18,recovery:.2}:null});
  const chest=counter.root.getObjectByName('chest');
  if(previous!==null)maxStep=Math.max(maxStep,Math.abs(chest.rotation.z-previous));previous=chest.rotation.z;
  if(i===28)assert(chest.rotation.z>landing.root.getObjectByName('chest').rotation.z,'the counter gradually releases lateral landing lean');
 }
 assert(maxStep<.12,'dodge-to-counter shoulder transition must not pop');
 counter.root.updateMatrixWorld(true);const held=[];counter.root.traverse(o=>held.push(o.matrixWorld.elements.slice()));
 counter.update({time:.5});counter.root.updateMatrixWorld(true);const paused=[];counter.root.traverse(o=>paused.push(o.matrixWorld.elements.slice()));
 assert.deepEqual(paused,held,'all articulated parts stay fixed while paused');
});


test('support load transfers through toe-off rather than jumping on the planted flag',async()=>{
 const {createWeightShift}=await import('../src/app/dojo-motion.js');const shift=createWeightShift();
 const feet=[{x:-.18,z:.24,planted:true,swing:0},{x:.18,z:-.24,planted:true,swing:0}];
 shift({time:0,x:0,z:0,heading:0,feet});
 const toeOff=shift({time:.02,x:0,z:0,heading:0,feet:[{...feet[0],planted:false},feet[1]]});
 assert(Math.abs(toeOff.x)<1e-12,'lifting begins before weight leaves the trailing toe');
 let loaded;
 for(let i=2;i<=12;i++)loaded=shift({time:i*.02,x:0,z:0,heading:0,feet:[{...feet[0],planted:false,swing:i/24},feet[1]]});
 assert(loaded.x>.04,'mid-step loads the planted leg');
 const frozen=shift({time:.24,x:0,z:0,heading:0,feet});assert.deepEqual(frozen,loaded,'paused repaint does not transfer support');
 let settled;for(let i=13;i<=100;i++)settled=shift({time:i*.02,x:0,z:0,heading:0,feet});
 assert(Math.abs(settled.x)<1e-8&&settled.drop<1e-8);
});

test('a landing counter retains knee load and rises smoothly into recovery',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const {Scene}=await import('../xi/vendor/three.min.js');
 for(const fps of [30,60,120]){
  const rig=createDojoFighter(new Scene());let previous=null,peakVelocity=0,peakDrop=0;
  for(let i=0;i<=fps;i++){
   const time=i/fps,attack=time>=1/3&&time<.83;
   rig.root.position.x=Math.min(time,.24)*4;
   rig.update({time,speed:time<.24?4:0,dash:time<.24?{t:time,x:1,z:0}:null,kata:attack?{stage:0,hand:-1,elapsed:.12+time-1/3,windup:.12,active:.18,recovery:.2}:null});
   const body=rig.root.getObjectByName('body');
   if(previous!==null&&time>=1/3&&time<.46){peakVelocity=Math.max(peakVelocity,(body.position.y-previous)*fps);peakDrop=Math.max(peakDrop,(previous-body.position.y)*fps);}
   if(Math.abs(time-1/3)<1e-8)assert(body.position.y<.80,'counter begins from the compressed landing');
   previous=body.position.y;
  }
  assert(peakVelocity<.8,`counter must not snap upright at ${fps} fps: ${peakVelocity}`);
  assert(peakDrop<.8,`hip drive must blend into the landing at ${fps} fps: ${peakDrop}`);
  assert(previous>.88,'stance recovers after the action');
 }
});

test('footwork opens toward travel before drawing the trailing foot through',()=>{
 for(const heading of [0,Math.PI/2,-Math.PI+.03])for(const [side,forward,expected] of [[1,0,1],[-1,0,0],[0,1,0],[0,-1,1]]){
  const move=createFootwork();move({time:0,x:0,z:0,heading});let opening=-1;
  for(let i=1;i<40;i++){
   const x=(side*Math.cos(heading)+forward*Math.sin(heading))*i*.025;
   const z=(-side*Math.sin(heading)+forward*Math.cos(heading))*i*.025;
   const feet=move({time:i/60,x,z,heading});opening=feet.findIndex(f=>!f.planted);
   assert(feet.some(f=>f.planted),'the other foot supports the opening');if(opening>=0)break;
  }
  assert.equal(opening,expected,'opening foot follows travel even after turning');
 }
});

test('knees follow toe heading while preserving both leg lengths',()=>{
 const hip=[0,.9,0],foot=[0,.075,0];
 for(const yaw of [-1.2,-.6,0,.6,1.2]){
  const pole=[Math.sin(yaw),0,Math.cos(yaw)],knee=solveKnee(hip,foot,.49,pole);
  assert(Math.abs(Math.hypot(...knee.map((n,i)=>n-hip[i]))-.49)<1e-10);
  assert(Math.abs(Math.hypot(...knee.map((n,i)=>n-foot[i]))-.49)<1e-10);
  assert(Math.abs(Math.atan2(knee[0],knee[2])-yaw)<1e-10,'patella follows the planted toe');
 }
});

test('a step leaves and returns to the floor without a vertical velocity pop',()=>{
 const move=createFootwork();move({time:0,x:0,z:0,heading:0});let time=0,feet,index;
 for(let i=1;i<40;i++){
  time=i/60;feet=move({time,x:i*.025,z:0,heading:0});index=feet.findIndex(f=>!f.planted);if(index>=0)break;
 }
 assert(index>=0);const x=time*1.5,epsilon=1e-5;
 const early=move({time:time+epsilon,x,z:0,heading:0})[index];
 assert((early.y-.075)/epsilon<.01,'toe-off starts without a vertical kick');
 const duration=epsilon/early.swing;
 // Advance in small increments: the runtime deliberately caps long frame deltas.
 for(let now=time+epsilon+.01;now<time+duration-epsilon;now+=.01)move({time:now,x,z:0,heading:0});
 const sample=move({time:time+duration-epsilon,x,z:0,heading:0})[index];
 assert((sample.y-.075)/epsilon<.01,'touchdown eases into the ground');
});


test('torso unwinds after the hand without changing contact or extending recovery',async()=>{
 const {strikeTorsoReach}=await import('../src/app/dojo-motion.js');
 const base={stage:0,hand:-1,windup:.12,active:.18,recovery:.2};
 const pose=t=>({...base,elapsed:t});
 assert.equal(strikeTorsoReach(null),0);
 for(const t of [0,.06,.12,.21,.30,.50,.60])assert.equal(strikeTorsoReach(pose(t)),strikePose(pose(t)).reach);
 for(const t of [.34,.38,.44])assert(strikeTorsoReach(pose(t))>strikePose(pose(t)).reach,'ribs keep rotating as the hand folds back');
 for(const t of [.30,.50])assert(Math.abs(strikeTorsoReach(pose(t-1e-6))-strikeTorsoReach(pose(t+1e-6)))<1e-5);
 let previous=.82;for(let i=0;i<=100;i++){const reach=strikeTorsoReach(pose(.3+.2*i/100));assert(reach<=previous+1e-10);assert(reach-strikePose(pose(.3+.2*i/100)).reach<.13,'torso delay stays bounded');previous=reach;}
 for(const t of [.12,.34,.44])assert.equal(strikeTorsoReach({...pose(t),stage:2}),strikePose({...pose(t),stage:2}).reach,'kick choreography remains unchanged');
});


test('interrupted recovery settles without a torso pop at 30, 60 and 120 fps',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const {Scene}=await import('../xi/vendor/three.min.js');
 for(const fps of [30,60,120])for(const phase of [.25,.5,.75])for(const mode of ['guard','dodge','offhand']){
  const rig=createDojoFighter(new Scene()),chest=rig.root.getObjectByName('chest');
  const cut=.3+.2*phase;let previous=null,maxVelocity=0;
  for(let i=0;i<=Math.ceil((cut+.4)*fps);i++){
   const time=i/fps,interrupted=time>=cut;
   const kata=!interrupted?{stage:0,hand:-1,elapsed:time,windup:.12,active:.18,recovery:.2}:mode==='offhand'?{stage:0,hand:1,elapsed:time-cut,windup:.12,active:.18,recovery:.2}:null;
   rig.update({time,kata,guard:interrupted&&mode==='guard',dash:interrupted&&mode==='dodge'&&time<cut+.18?{x:1,z:0,t:time-cut}:null});
   // Measure the hand-off, before a new off-hand punch begins its fast extension.
   if(interrupted&&time<cut+.05&&previous!==null)maxVelocity=Math.max(maxVelocity,Math.abs(chest.rotation.y-previous)*fps);
   previous=chest.rotation.y;assert(Number.isFinite(previous));
  }
  assert(maxVelocity<8,`${mode} recovery must stay continuous at ${fps} fps: ${maxVelocity}`);
  rig.root.updateMatrixWorld(true);const frozen=chest.matrixWorld.elements.slice();
  rig.update({time:Math.ceil((cut+.4)*fps)/fps});rig.root.updateMatrixWorld(true);assert.deepEqual(chest.matrixWorld.elements,frozen);
 }
});


test('dodge landing settles planted feet without a frame-rate dependent inward snap',()=>{
 for(const fps of [30,60,120])for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const move=createFootwork(),dt=1/fps;let previous,contacts=0;
  for(let i=0;i<=fps*1.2;i++){
   const time=i/fps,distance=Math.min(time,14/60)*9.6,x=dx*distance,z=dz*distance;
   const input={time,x,z,heading:0,scale:1.15,dodge:time<14/60},feet=move(input);
   assert(feet.some(f=>f.planted),'retain a supporting foot throughout landing');
   if(previous&&time>=14/60){
    const bodyTravel=Math.hypot(x-previous.x,z-previous.z);
    feet.forEach((f,j)=>{
     const old=previous.feet[j];if(!f.planted||!old.planted)return;
     contacts++;
     const slide=Math.hypot(f.x-old.x,f.z-old.z);
     assert(slide<=bodyTravel+1.5*dt+1e-9,`${fps}fps support foot snapped inward`);
    });
    assert.deepEqual(move(input),feet,'paused landing cannot advance its stance settling');
   }
   previous={feet,x,z};
  }
  assert(contacts>0,'exercise planted contact frames');
  assert(previous.feet.every(f=>f.planted),'finish back in a grounded stance');
  const reset=move({time:0,x:0,z:0,heading:0});
  assert(reset.every(f=>f.planted&&Math.hypot(f.x,f.z)<.48),'new round clears widened stance');
 }
});

test('a dodge feeds the counter wind-up before contact while the knees retain load',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');const {Scene}=await import('../xi/vendor/three.min.js');
 for(const fps of [30,60,120])for(const side of [-1,1]){
  const counter=createDojoFighter(new Scene()),landing=createDojoFighter(new Scene());
  let previous,peakVelocity=0,sampled=false;
  for(let i=0;i<=fps*.6;i++){
   const time=i/fps,elapsed=time-7/30;
   const base={time,dash:elapsed<0?{t:time,x:side,z:0}:null};
   const input={...base,kata:elapsed>=0?{stage:0,hand:-1,elapsed,windup:.12,active:.18,recovery:.2}:null};
   counter.update(input);landing.update(base);
   const chest=counter.root.getObjectByName('chest'),body=counter.root.getObjectByName('body');
   if(previous!==undefined&&elapsed>=0&&elapsed<.25)peakVelocity=Math.max(peakVelocity,Math.abs(chest.rotation.z-previous)*fps);
   if(Math.abs(elapsed-.1)<1e-8){
    sampled=true;
    assert((chest.rotation.z-landing.root.getObjectByName('chest').rotation.z)*side>.025,'ribs must start unwinding before impact');
    assert(body.position.y<.85,'wind-up retains knee load in the shallower evasion stance');
    const held=chest.rotation.toArray();counter.update(input);assert.deepEqual(chest.rotation.toArray(),held,'pause freezes the counter wind-up');
   }
   previous=chest.rotation.z;
  }
  assert(sampled);assert(peakVelocity<1.6,`${fps}fps counter uncoil pops: ${peakVelocity}`);
 }
});


test('dodges hinge over a shallower support stance without moving the root or drifting on pause',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const {Scene,Vector3}=await import('../xi/vendor/three.min.js');
 for(const fps of [30,60,120])for(const [dx,dz] of [[0,-1],[0,1],[1,0],[-1,0]]){
  const rig=createDojoFighter(new Scene()),legs=[];
  rig.root.traverse(o=>{if(o.name==='continuous tailored trouser')legs.push(o);});
  for(let i=0;i<=fps;i++){
   const time=i/fps,travel=Math.min(time,.24)*4;
   rig.root.position.set(dx*travel,0,dz*travel);
   const input={time,speed:time<.24?4:0,dash:time<.24?{x:dx,z:dz,t:time}:null};
   rig.update(input);rig.root.updateMatrixWorld(true);
   assert.deepEqual(rig.root.position.toArray(),[dx*travel,0,dz*travel],'pose cannot change simulation displacement');
   for(const leg of legs){
    const hip=leg.skeleton.bones[0].getWorldPosition(new Vector3());
    const foot=new Vector3(0,.49,0).applyMatrix4(leg.skeleton.bones[1].matrixWorld);
    assert(hip.distanceTo(foot)<.981,'evasion must remain within two-bone anatomical reach');
   }
   if(Math.abs(time-.2)<1e-8){
    const body=rig.root.getObjectByName('body'),chest=rig.root.getObjectByName('chest');
    assert(body.position.y>.74&&body.position.y<.81,'loaded dodge remains athletic rather than seated or bolt upright');
    assert(chest.rotation.x>.20,'ribs hinge forward over the loaded stance, including a backward dodge');
    const headOverHip=body.worldToLocal(rig.root.getObjectByName('head').getWorldPosition(new Vector3()));
    assert(headOverHip.z>.25&&headOverHip.z<.50,'head carries forward from the pelvis without folding the torso flat');
    assert(headOverHip.y>.55,'loaded guard keeps its head above the chest');
    const before=[];rig.root.traverse(o=>before.push(o.matrixWorld.elements.slice()));
    rig.update(input);rig.root.updateMatrixWorld(true);
    const after=[];rig.root.traverse(o=>after.push(o.matrixWorld.elements.slice()));
    assert.deepEqual(after,before,'paused repaint does not shift the support hip');
   }
  }
  assert(rig.root.getObjectByName('body').position.y>.88,'stance rises naturally after landing');
 }
});


test('the loaded dodge keeps chin clearance without separating the neck, and settles on recovery',async()=>{
 const {createDojoFighter}=await import('../src/app/dojo-rig.js');
 const {Scene,Vector3}=await import('../xi/vendor/three.min.js');
 for(const fps of [30,60,120])for(const [x,z]of [[0,-1],[0,1],[1,0],[-1,0]]){
  const rig=createDojoFighter(new Scene()),head=rig.root.getObjectByName('head');
  rig.update({time:0});const rest=head.position.clone();
  for(let i=1;i<=fps;i++){
   const time=i/fps,input={time,speed:time<.24?4:0,dash:time<.24?{t:time,x,z}:null};
   rig.update(input);rig.root.updateMatrixWorld(true);
   if(Math.abs(time-.2)<1e-8){
    const chin=new Vector3(0,-.163,.09).applyMatrix4(head.matrix);
    assert(chin.y-.54>.07,'jaw remains visibly above the collar during loaded evasion');
    assert(chin.y<.635,'jaw still overlaps the neck surface rather than floating');
    const held=head.matrixWorld.elements.slice();rig.update(input);rig.root.updateMatrixWorld(true);
    assert.deepEqual(head.matrixWorld.elements,held,'paused pose holds the neck exactly');
   }
  }
  assert(head.position.distanceTo(rest)<.001,'head returns to its resting height');
 }
});

test('stepping guard leads with the elbows, lets the hands follow and settles consistently across frame rates',async()=>{
 const {createStrideFlow}=await import('../src/app/dojo-motion.js');
 const snapshots=[];
 for(const fps of [30,60,120]){
  const flow=createStrideFlow();const feet=[{z:.40,y:.075},{z:-.40,y:.105}];
  flow({time:0,feet,moving:1});let pose,previous;
  for(let i=1;i<=fps;i++){
   const time=i/fps;pose=flow({time,feet,moving:time<=.3?1:0});
   assert(Object.values(pose).every(Number.isFinite));
   assert(Math.abs(pose.left)<=.075&&Math.abs(pose.right)<=.075,'hands stay inside the relaxed guard envelope');
   assert(Math.abs(pose.leftElbow-pose.left)<.04,'lag cannot pull the elbow away from its hand');
   if(previous)assert(Math.abs(pose.left-previous.left)<.022,'step and stop cannot snap the hand');
   if(Math.abs(time-.1)<1e-8){
    assert(pose.leftElbow<pose.left-.01&&pose.rightElbow>pose.right+.01,'elbows establish the step before the hands');
    snapshots.push({...pose});
    assert.deepEqual(flow({time,feet,moving:0}),pose,'pause cannot advance the follow-through');
   }
   previous=pose;
  }
  assert(Object.values(pose).every(n=>Math.abs(n)<.0001),'the guard settles after stopping');
 }
 for(const key of Object.keys(snapshots[0]))assert(Math.abs(snapshots[0][key]-snapshots[2][key])<1e-10,'same support signal has frame-rate independent follow-through');
});
