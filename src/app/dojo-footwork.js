// Input and visible coaching share the bout clock; no independent animation loop.
export function stickVector(dx,dy,radius=32) {
  const length=Math.hypot(dx,dy);
  if(!Number.isFinite(length)||!Number.isFinite(radius)||radius<=0||length<=radius*0.12)return{x:0,y:0};
  const strength=Math.min(1,(length/radius-0.12)/0.88);
  return{x:dx/length*strength,y:dy/length*strength};
}

export function mountFootwork(el,{on,enabled,change}) {
  let pointer=null,center=null;
  function reset(){
    const previous=pointer;pointer=null;center=null;
    change({x:0,y:0});el.style.setProperty('--stick-x','0px');el.style.setProperty('--stick-y','0px');
    el.dataset.held='false';
    if(previous!==null&&el.hasPointerCapture(previous))el.releasePointerCapture(previous);
  }
  function move(e){
    if(e.pointerId!==pointer)return;
    if(!enabled()){reset();return;}
    const dx=e.clientX-center.x,dy=e.clientY-center.y,length=Math.hypot(dx,dy),limit=Math.min(1,32/(length||1));
    change(stickVector(dx,dy));
    el.style.setProperty('--stick-x',`${dx*limit}px`);el.style.setProperty('--stick-y',`${dy*limit}px`);
  }
  on(el,'pointerdown',e=>{
    if(pointer!==null||!enabled()||(e.pointerType==='mouse'&&e.button!==0))return;
    e.preventDefault();const box=el.getBoundingClientRect();
    center={x:box.left+box.width/2,y:box.top+46};pointer=e.pointerId;
    el.setPointerCapture(pointer);el.dataset.held='true';move(e);
  });
  on(el,'pointermove',move);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])on(el,type,e=>{if(e.pointerId===pointer)reset();});
  return{reset};
}

export function sparringCue(s){
  const p=s.player,e=s.enemy,d=Math.hypot(e.x-p.x,e.y-p.y);
  if(s.transition>0)return{tone:'open',title:'ROUND CLEAR',detail:'Breathe. The next partner steps in.',progress:0};
  if(e.phase==='windup'){
    const near=e.timer<=0.23,duration=(s.stepped?1.1:0.9)-s.round*0.08;
    return{tone:near?'near':'windup',title:near?'IMPACT NEAR':'READ THE WIND-UP',detail:{mark:'Mark · leave the circle',cut:'Cut · step out of the lane',sweep:'Sweep · leave the wide circle'}[e.pattern],progress:Math.max(0,Math.min(1,1-e.timer/duration))};
  }
  if(p.exposed>0||p.cooldown>0||p.dodge>0)return{tone:'rest',title:'FIND YOUR FEET',detail:'Recover before your next move.',progress:0};
  if(p.breath<15)return{tone:'rest',title:'CATCH YOUR BREATH',detail:'Give yourself room to recover.',progress:0};
  if(s.vow==='echo'&&!p.token)return{tone:'rest',title:'ANSWER, DON’T CHASE',detail:'A perfect guard earns your strike.',progress:0};
  if(p.token)return{tone:'open',title:'COUNTER READY',detail:d<=108?'In range · strike to answer':'Step closer to land your counter',progress:1};
  if(e.phase==='recover')return{tone:'open',title:'OPENING',detail:d<=108?'In range · your turn':'Close the distance',progress:0};
  return{tone:'rest',title:d<=108?'IN RANGE':'FIND YOUR RANGE',detail:'Watch your partner. Keep your breath.',progress:0};
}
