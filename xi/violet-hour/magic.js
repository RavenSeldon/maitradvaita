import * as T from '../vendor/three.min.js'
const {cos,sin,PI,abs}=Math,tau=2*PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b)
const colors=['#49cecd','#ff99ac','#acbcff'],ink=['#047968','#ae133f','#3a41af']
const basic=c=>new T.MeshBasicMaterial({color:c,toneMapped:false,side:T.DoubleSide})
function mesh(parent,g,m){
 const ob=new T.Mesh(g,m);parent.add(ob);return ob
}
function group(parent){
 const g=new T.Group();parent.add(g);return g
}
function curve(parent,material,points,r=.001,count=36){
 return mesh(parent,new T.TubeGeometry(new T.CatmullRomCurve3(points),count,r,5),material)
}
const samples=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const ring=(r,x=0,y=0)=>samples(88,t=>V(x+r*cos(t*tau),y+r*sin(t*tau)))
// A common outer stroke closes first. Each inner mark is written in order.
function seal(root,i){
 const gold=basic('#ffe7a3'),lit=basic(colors[i]),layer=group(root),strokes=[]
 const pen=(points,width=.001,mat=gold)=>strokes.push(curve(layer,mat,points,width,points.length>60?88:40))
 pen(ring(.119),.0013,lit);pen(ring(.112),.00066)
 if(i===0){
  for(const s of [-1,1]){
   pen([[0,.05],[.038,.032],[.08,.05],[.045,-.013],[0,-.056]].map(([x,y])=>V(x*s,y)),.0017)
   pen([V(.08*s,.05),V(.042*s,.012),V(0,-.056)],.001,lit)
  }
 }else if(i===1){
  for(const s of [-1,1])pen(ring(.052,.032*s,0),.0016)
  pen(samples(144,t=>{const a=t*tau,r=.055+.027*sin(6*a);return V(r*cos(a),r*sin(a))}),.00095,lit)
 }else{
  for(const s of [-1,1])pen([V(0,.099),V(.054*s,.009),V(0,-.099)],.0015)
  pen(ring(.037),.0014,lit);pen([V(0,.099),V(0,-.099)])
 }
 for(let k=0;k<12;k++){
  const a=k*tau/12,x=cos(a),y=sin(a)
  const q=mesh(layer,new T.OctahedronGeometry(.0035),gold)
  q.position.set(.099*x,.099*y,0);q.rotation.z=a;q.scale.x=k%3===0?3:1.45
 }
 return fraction=>{
  layer.visible=fraction>0
  strokes.forEach(({geometry:g},j)=>{
   const w=smooth(fraction*strokes.length-j,0,1)
   g.setDrawRange(0,30*Math.floor(g.index.count*w/30))
  })
 }
}
function bloom(obj,i){
 const heart=basic('#fff6b3'),vein=basic('#ffe192'),petals=[]
 const ruby=new T.MeshStandardMaterial({side:T.DoubleSide,color:colors[i],emissive:ink[i],emissiveIntensity:.9,roughness:.31,vertexColors:true})
 for(let k=0;k<18;k++){
  const ring=Math.floor(k/6),a=tau*k/6+.46*ring,holder=group(obj)
  holder.rotation.y=a
  const petal=group(holder),pos=[],ind=[],pigment=[]
  const p=(u,v)=>{
   const w=Math.pow(Math.max(0,sin(v*PI)),.75)
   return V(u*w*.028,.106*v,.022*w-.013*u*u*w+.022*v)
  }
  for(let y=0;y<=16;y++)for(let x=0;x<=8;x++){
   const u=x/4-1,v=y/16
   pos.push(...p(u,v).toArray())
   pigment.push(1,.19+.79*v*v,.41+.53*v*v)
   const d=y*9+x
   if(x&&y)ind.push(d-10,d-9,d,d-10,d,d-1)
  }
  const g=new T.BufferGeometry()
  g.setIndex(ind)
  for(const [key,array] of [['position',pos],['color',pigment]])g.setAttribute(key,new T.Float32BufferAttribute(array,3))
  g.computeVertexNormals();mesh(petal,g,ruby)
  curve(petal,vein,samples(20,t=>p(-1,t)).concat(samples(20,t=>p(1,1-t)).slice(1)),.00063)
  petal.scale.setScalar(1-.2*ring)
  petals.push({petal,ring})
 }
 for(let k=0;k<13;k++){
  const a=tau*k/13,tip=V(.018*cos(a),.043+.007*cos(3*a),.018*sin(a))
  curve(obj,vein,[V(),tip.clone().multiplyScalar(.47),tip],.0007,8)
  mesh(obj,new T.SphereGeometry(.0033,8,6),heart).position.copy(tip)
 }
 return (time,open)=>{
  for(const {petal,ring} of petals)petal.rotation.x=.09+open*(1.39-.46*ring+.039*sin(time*4+ring))
 }
}
function moth(obj,i){
 const wings=[],edge=basic('#ffdf8b'),ivory=basic('#fff9d4')
 const jade=new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,toneMapped:false,forceSinglePass:true,
  vertexShader:`varying vec2 w;void main(){
   w=position.xy;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 w;void main(){
   float d=length(w),a=atan(w.y,abs(w.x));
   float bands=pow(.5+.5*sin(d*291.+sin(a*12.)*.7),3.);
   float rays=pow(.5+.5*sin(a*60.+d*52.),6.);
   vec3 tint=mix(vec3(.005,.124,.273),vec3(.072,.972,.737),smoothstep(.012,.095,d));
   tint+=vec3(.29,.21,.13)*(rays+bands*.53);
   gl_FragColor=vec4(tint,.83+.15*bands);
   #include <colorspace_fragment>
  }`
 })
 mesh(obj,new T.SphereGeometry(.007,16,10),edge).scale.set(1,4,1)
 for(const s of [-1,1]){
  const wing=group(obj);wings.push([wing,s])
  for(const lower of [false,true]){
   const points=(lower?[[0,0],[.043,.002],[.064,-.034],[.048,-.05],[.027,-.067],[.008,-.022]]:[[0,0],[.03,.045],[.094,.066],[.083,.024],[.054,-.004],[.012,-.012]]).map(([x,y])=>V(x*s,y))
   const rim=new T.CatmullRomCurve3(points,true).getPoints(48)
   mesh(wing,new T.ShapeGeometry(new T.Shape(rim.map(q=>new T.Vector2(q.x,q.y)))),jade)
   curve(wing,ivory,rim,.00145,48)
   for(const j of [12,16,20,25,29])curve(wing,edge,[V(),rim[j].clone().multiplyScalar(.7).add(V(-s*.005,.004,.001)),rim[j]],.00074,14)
   const eye=V(s*(lower?.041:.064),lower?-.026:.027,.0018)
   mesh(wing,new T.RingGeometry(.008,.0105,32),ivory).position.copy(eye)
   mesh(wing,new T.CircleGeometry(.005,24),edge).position.copy(eye)
  }
  curve(obj,edge,[V(0,.024),V(.006*s,.04),V(.019*s,.047)],.0009)
 }
 return t=>{
  obj.rotation.x=-.35
  for(const [o,s] of wings)o.rotation.y=s*(.16+.69*sin(21*t))
 }
}
function star(obj,i){
 const gold=basic('#ffeaaf')
 const m=new T.MeshStandardMaterial({color:colors[i],emissive:ink[i],roughness:.17,metalness:.52,flatShading:true})
 const crystal=mesh(obj,new T.OctahedronGeometry(.049),m)
 crystal.scale.y=1.92
 const edges=new T.LineSegments(new T.EdgesGeometry(crystal.geometry),new T.LineBasicMaterial({color:'#ffffde',toneMapped:false}))
 crystal.add(edges)
 const orbits=[]
 for(let k=0;k<3;k++){
  const orbit=group(obj);orbits.push(orbit)
  curve(orbit,gold,ring(.073+.008*k),.0011,86)
  mesh(orbit,new T.OctahedronGeometry(.007),gold).position.x=.073+.008*k
 }
 return t=>{crystal.rotation.y=t*1.3;orbits.forEach((o,k)=>o.rotation.set(k*1.1+t,1+k*.31,t*2+k))}
}
function mist(){
 const c=document.createElement('canvas');c.width=c.height=96
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 for(const [r,a] of [[0,1],[.09,.75],[.23,.34],[.51,.09],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96);return new T.CanvasTexture(c)
}
export function spells(scene){
 const light=new T.PointLight(0xffffff,0,.83,1.64);scene.add(light)
 const texture=mist()
 const spells=[moth,bloom,star].map((create,i)=>{
  const root=group(scene),ink=group(root),form=group(root),draw=seal(ink,i),pose=create(form,i)
  const glow=new T.Sprite(new T.SpriteMaterial({color:colors[i],map:texture,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
  glow.scale.setScalar(.42);root.add(glow)
  const sparks=[],pale=basic('#fff4ba'),tint=basic(colors[i]),dust=new T.OctahedronGeometry(.0026)
  for(let n=0;n<45;n++)sparks.push(mesh(root,dust,n%2?pale:tint))
  return {root,ink,form,pose,draw,glow,sparks}
 })
 return (hero,t,id,action)=>{
  const {root,ink,form,draw,pose,glow,sparks}=spells[id]
  const on=smooth(t,3.22,3.75)*(1-smooth(t,4.21,4.59))
  spells.forEach(o=>o.root.visible=o.root===root&&on>0)
  light.intensity=0
  if(!root.visible)return
  const palm=hero.root.getObjectByName('right shoulder').getObjectByName('hand')
  root.position.copy(palm.localToWorld(V(0,-.062,.034)))
  root.position.y+=.054
  ink.rotation.set(-1.08+.05*sin(t*2),0,.33*t)
  ink.scale.setScalar(.72+.28*on);draw(on)
  const rise=smooth(t,3.53,3.95),launch=smooth(t,3.89,4.64),open=smooth(t,3.61,4.14)
  const radius=action===1?.087*open:0,up=action===2?launch*.374:0
  form.scale.setScalar(rise*(1-smooth(t,4.16,4.6))*(id===0?1.05:.92))
  form.position.set(radius*cos(4*t)-up*.94,.015+rise*(id===1?.054:.125)+.017*sin(5*t)+up,radius*sin(4*t))
  form.rotation.y=id===0?.25*sin(t*3):1.56*t
  pose(t,open)
  glow.position.copy(form.position);glow.material.opacity=on*.48
  // Reproject the same world-space target into each character's moving head.
  const target=root.position.clone().add(form.position)
  hero.root.getObjectByName('head').userData.track(target,on,hero.root.userData.take)
  light.position.copy(target);light.color.set(colors[id]);light.intensity=.045*on
  for(let j=0;j<sparks.length;j++){
   const h=(t*.54+j*.618)%1,a=2*t+j*2.4,r=.113+.027*sin(j+h*6)
   const o=sparks[j]
   o.position.set(cos(a)*r-up*.94,.256*h+up*h,sin(a)*r)
   const w=sin(PI*h)*on*(.6+.55*cos(t*6+j))
   o.scale.set(w,w*(j%3?1:2.9),w)
  }
 }
}
