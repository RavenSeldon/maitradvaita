import {dial} from '../3d/violet-dial.js'
import * as T from '../vendor/three.min.js'
const tau=Math.PI*2,{sin,cos,abs,exp}=Math
const ease=T.MathUtils.smoothstep
const V=(x,y,z)=>new T.Vector3(x,y,z)
let seed=84
const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)

// Individual swept blades and five-petalled wildflowers at the rim of the dais.
function meadow(){
 const xyz=[],col=[],idx=[]
 const add=(x,y,z,c)=>{xyz.push(x,y,z);col.push(c.r,c.g,c.b)}
 const tones=['#477989','#154054','#397574','#245665','#87a76f'].map(v=>new T.Color(v))
 for(let i=0;i<1800;i++){
  const a=R()*tau,r=2.58+.57*R(),x=r*sin(a),z=r*cos(a)
  if(z>1.38||abs(x)<.75)continue
  const h=.07+R()**2*.37,w=.006+.01*R(),dx=.28*(R()-.5),k=xyz.length/3,c=tones[i%5]
  add(x-w,-.194,z,c);add(x+w,-.194,z,c)
  add(x-w*.61+dx*.31,h*.56,z,c);add(x+w*.61+dx*.31,h*.56,z,c)
  add(x+dx,h,z+.043,c)
  idx.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
  if(i%6)continue
  const white=new T.Color(i%4?'#fff0dc':'#bd9ff3')
  for(let j=0;j<5;j++){
   const b=j*tau/5+i,L=.026+.031*R(),n=xyz.length/3
   add(x+dx,h,z+.05,new T.Color('#ffbe40'))
   for(const f of [-.53,-.28,0,.28,.53]){
    const d=L*(1-1.6*f*f)
    add(x+dx+cos(b+f)*d,h+sin(b+f)*d,z+.054+d*.41,white)
   }
   for(let m=1;m<5;m++)idx.push(n,n+m,n+m+1)
  }
 }
 const g=new T.BufferGeometry()
 for(const [key,values] of [['position',xyz],['color',col]])g.setAttribute(key,new T.Float32BufferAttribute(values,3))
 g.setIndex(idx);g.computeVertexNormals()
 return new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.88}))
}
export function solstice(scene){
 const clock=dial(T),garden=meadow()
 const bank=new T.Mesh(new T.RingGeometry(2.48,3.28,100),new T.MeshBasicMaterial({color:'#132d39',side:T.DoubleSide}))
 bank.rotation.x=-Math.PI/2;bank.position.y=-.01
 scene.add(bank)
 scene.add(clock,garden)
 const arcs=[]
 for(let i=0;i<5;i++){
  const steps=76,g=new T.BufferGeometry(),indices=[]
  const pos=new T.BufferAttribute(new Float32Array(6*(steps+1)),3)
  const uv=[]
  for(let j=0;j<=steps;j++){
   const k=j*2
   if(j)indices.push(k-2,k-1,k,k,k-1,k+1)
   uv.push(j/steps,-1,j/steps,1)
  }
  g.setIndex(indices);g.setAttribute('position',pos);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const m=new T.ShaderMaterial({uniforms:{strength:{value:0},tint:{value:new T.Color(i%2?'#b674ff':'#60eaff')}},
   transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,forceSinglePass:true,
   vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 st;uniform float strength;uniform vec3 tint;
   void main(){float d=abs(st.y),core=exp(-d*d*700.);
    gl_FragColor=vec4(mix(tint,vec3(1.),core),strength*(core+.53*exp(-d*d*9.))*pow(1.-st.x,.67));
    #include <colorspace_fragment>
   }`})
  const strip=new T.Mesh(g,m);strip.frustumCulled=false;scene.add(strip)
  arcs.push({strip,pos,steps})
 }
 const head=V(0,0,0),focus=V(0,0,0)
 return (hero,cam,p,wide,cast,bonus)=>{
  const {u,sign,x,t}=p
  const power=exp(-(((u-.067)/.205)**2))
  bank.visible=garden.visible=wide>.05
  clock.visible=wide>.05
  if(clock.visible){
   hero.root.getObjectByName('head').getWorldPosition(head)
   focus.set(head.x*(.78+.22*cast),1.33+.42*cast,head.z)
   clock.position.copy(focus).addScaledVector(cam.getWorldDirection(head),1.23)
   clock.quaternion.copy(cam.quaternion)
   clock.rotateZ(-.29*t+.57*(ease(t,2.41,2.96)-ease(t,5.18,5.73)))
   clock.scale.setScalar(.98+.27*power-.44*cast)
   clock.material.opacity=wide*(.176+.43*power+.22*cast+.22*bonus)
  }
  for(const [i,{strip,pos,steps}] of arcs.entries()){
   strip.visible=power>.015
   if(!strip.visible)continue
   strip.rotation.y=hero.root.rotation.y
   strip.material.uniforms.strength.value=power*(.94+.45*bonus)
   for(let j=0;j<=steps;j++){
    const f=j/steps,phase=f*5.3+u*9+i*2.3
    const px=x-sign*(.08+f*(1.2+.13*i))
    const ripple=sin(f*36+i+9*u)*.016+sin(f*108+13*i+u*16)*.009
    const y=.31+.25*i+(.12+.2*f)*sin(phase)+.42*f*f+ripple
    const z=-.21+.18*cos(phase)
    const w=(.035+.04*(i%2))*sin(Math.PI*f)**.48
    pos.setXYZ(j*2,px,y-w,z);pos.setXYZ(j*2+1,px,y+w,z)
   }
   pos.needsUpdate=true
  }
 }
}
