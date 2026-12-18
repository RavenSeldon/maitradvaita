import * as THREE from '../../xi/vendor/three.min.js';

const point=new THREE.Vector3();
// Sample the existing sole in fighter-local coordinates. A soft height weighting
// shifts the contact patch toward the planted toe or heel without snapping.
export function bootContact(sole){
  sole.updateMatrix();
  const positions=sole.geometry.attributes.position;
  let lowest=Infinity;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(sole.matrix);
    lowest=Math.min(lowest,point.y);
  }
  let x=0,z=0,total=0;
  for(let i=0;i<positions.count;i++){
    point.fromBufferAttribute(positions,i).applyMatrix4(sole.matrix);
    const weight=Math.exp(-(point.y-lowest)/.014);
    x+=point.x*weight;z+=point.z*weight;total+=weight;
  }
  const clearance=Math.max(0,lowest-.02);
  return {x:x/total,z:z/total,yaw:sole.rotation.y,
    width:.26,length:.18+.31*Math.exp(-Math.abs(sole.rotation.x)*9),
    opacity:1-THREE.MathUtils.smoothstep(clearance,.012,.14)};
}

// Read confirmed combat outcomes without mutating the simulation. Snapshot scalar
// values because live bout objects are updated in place between renderer calls.
export function createDojoContactReadout(){
  let previous=null,player=null,enemy=null;
  return s=>{
    const p=s.player,e=s.enemy;
    const reset=!previous||s.time<previous.time||s.round!==previous.round||s.phase==='ready';
    if(reset){player=enemy=null;}
    else{
      if(p.hp<previous.hp)player={at:s.time,strength:1,kind:'hit'};
      else if(s.parries>previous.parries)player={at:s.time,strength:.65,kind:'guard',perfect:true};
      else if(s.event>previous.event&&previous.enemyPhase==='windup'&&e.phase==='recover'&&p.guard&&p.breath<previous.breath-10)
        player={at:s.time,strength:.85,kind:'guard',perfect:false};
      if(e.hp<previous.enemyHp)enemy={at:s.time,strength:Math.min(1.1,.7+(previous.enemyHp-e.hp)*.1),kind:'hit'};
    }
    previous={time:s.time,round:s.round,hp:p.hp,enemyHp:e.hp,enemyPhase:e.phase,breath:p.breath,parries:s.parries,event:s.event};
    return {player,enemy};
  };
}
