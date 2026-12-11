// Original light choreography, driven by the same phase clock as the hit test.
export function createKataFX({THREE,scene,reduced}) {
 const root=new THREE.Group();root.visible=false;scene.add(root);
 const material=new THREE.MeshBasicMaterial({color:'#a4f5ed',transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
 const palm=new THREE.Mesh(new THREE.RingGeometry(.2,.25,40),material);palm.position.set(-.3,1.4,1.15);root.add(palm);
 const arc=new THREE.Mesh(new THREE.RingGeometry(1.2,1.25,48,1,0,Math.PI*1.15),material);root.add(arc);
 const guard=new THREE.Mesh(new THREE.IcosahedronGeometry(.09,0),material);root.add(guard);
 return {update({player,kata,move}){root.visible=Boolean(kata.active&&move);if(!root.visible)return;root.position.set(player.x,player.y,player.z);root.rotation.y=player.yaw;const t=kata.elapsed,w=move.windup,a=move.active,recovery=move.recovery;const wind=Math.min(1,t/w),strike=t>=w,fade=strike?Math.max(0,1-(t-w)/(a+recovery*.7)):wind*.45;material.color.set(['#a4f5ed','#e9b9ce','#fff0c1'][kata.stage]);material.opacity=fade*(reduced?.42:.8);
 palm.visible=kata.stage===0;palm.scale.setScalar(.45+wind*.9);palm.position.z=strike?1.5:1.05;
 arc.visible=kata.stage>0;arc.position.set(0,kata.stage===2?.65:1.35,.45);arc.rotation.set(kata.stage===2?-Math.PI/2:0,0,kata.stage===1?-.6:0);arc.rotation.z+=(strike?Math.min(1,(t-w)/(a+.1)):0)*1.3;arc.scale.setScalar(strike?1:wind*.7);
 guard.position.set(.32,1.35,.35);guard.scale.setScalar(.5+wind);}
 };
}
