import * as T from '../vendor/three.min.js'
const hibiscus=true
const PI=Math.PI,TAU=2*PI,abs=Math.abs,exp=Math.exp,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
const G=(x,w)=>exp(-((x/w)**2))
const V=(x,y,z)=>new T.Vector3(x,y,z)
const mix=(a,b,t)=>a+(b-a)*t
const C=s=>new T.Color(s)
let seed=2007
function R(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
function sample(rows,y,col){
 let i=1;while(i<rows.length-1&&rows[i][0]<y)i++
 const a=rows[i-1],b=rows[i],p=rows[Math.max(0,i-2)],q=rows[Math.min(i+1,rows.length-1)]
 const h=b[0]-a[0],t=clamp((y-a[0])/h)
 const m=(b[col]-p[col])/(b[0]-p[0]),n=(q[col]-a[col])/(q[0]-a[0])
 return mix(a[col],b[col],t*t*(3-2*t))+h*t*(1-t)*((1-t)*m-t*n)
}
// Transverse dimensions in the face's own rest frame. Rear vault and
// mandible have independent depths. The jaw turns under the ear.
const rings=[
 [-127,1,63,60],[-125,15,75,46],[-120,27,82,27],[-113,40,85,5],
 [-103,54,84,-22],[-87,68,86,-51],[-65,78,88,-77],[-43,86.7,89,-94],
 [-21,91.2,89,-103],[0,94,88,-108],[21,93,90,-110],[39,94,92,-108],
 [61,95,91,-104],[87,92,84,-96],[108,83,71,-84],[126,67,55,-67],
 [139,45,34,-47],[148,18,11,-23],[150,1,-5,-6]]
const bridge=[[-59,0,10],[-53,5.8,13.3],[-49,10.5,14.4],[-42,16.6,16.3],[-36,18.6,16.8],[-29,17.8,14.6],[-17,15.7,12.5],[-2,10,12.7],[14,6.1,12],[29,2,14],[40,0,17]]
function eyeY(x){return 4+(hibiscus?.19:.126)*(abs(x)-38)}
function lips(x){return -78+1.7*(x/34)**2+0.93*G(sqrt(x*x+12)-9.65,6.6)+x*.012}
function depth(x,y,w=sample(rings,y,1),front=sample(rings,y,2),back=sample(rings,y,3)){
 const X=abs(x),u=clamp(X/w),waterline=y-eyeY(x)
 const D=(a,b,c,d)=>G(X-a,c)*G(y-b,d)
 const z=(front+back)*.5+(front-back)*.5*sqrt(1-u**2.38)
 // Brow ridge, orbital hollow, lower orbital rim, zygoma and masseter.
 const orbit= -(hibiscus?6.5:6.8)*G(X-41,26)*G(waterline-2,17)+3.2*D(39,26,30,14)+.37*G(X-39,21)*G(waterline+10,7)
 // A broad malar pad connects the under-eye to the outer jaw.
 const cheek=4.8*D(47,-24,34,29)+2.85*D(43,-45,36,37)-.28*D(63,-58,26,37)+1.2*D(65,-71,24,30)
 let nose=0
 if(y>-59&&y<40){
  const d=sample(bridge,y,1),b=sample(bridge,y,2)
  nose=d*(hibiscus?.79:.9)*G(X,b*(hibiscus?.88:1.05))+8.7*D(hibiscus?14:15,-41,10.8,10.5)+3.2*D(8,-39,14,12)-2.62*D(12,-48+.084*(X-12),5.5,2.83)-1.3*D(22,-45,4.1,7)
 }
 const h=y-lips(x),r=X/33
 const mouth=7.3*D(0,-75,35,22)+1.02*D(5,-60,4.6,8)-.68*D(0,-62,3.8,8)
 +G(r,.78)*(5.2*G(h-5,6.6)+6.32*G(h+6,7.4)-1.28*G(h,2.08))-1.7*D(32,-76,6,6)
 const chin=1.64*D(0,-109,25,14)-1.02*D(0,-97,22,9)
 const fold=G(X-23+(.48*(y+53)),3.8)*G(y+58,14)
 return z+(cheek+orbit+nose+mouth+chin-.32*fold)*(1-smooth(.79,1,u))
}
function skull(a,y){
 const w=sample(rings,y,1)*(hibiscus?1-.06*smooth(-38,-120,y):1),front=sample(rings,y,2),back=sample(rings,y,3),x=w*sin(a)
 return V(x,y,cos(a)>0?depth(x,y,w,front,back):.5*(front+back+(front-back)*cos(a)))
}
function grid(nx,ny,fn,flip=false){
 const p=[],uv=[],ids=[]
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const u=i/nx,v=j/ny,b=fn(u,v)
  p.push(b.x,b.y,b.z);uv.push(u,v)
  if(!i||!j)continue
  const d=j*(nx+1)+i,c=d-1,a=c-nx-1,k=a+1
  if(flip)ids.push(a,d,k,a,c,d);else ids.push(a,k,d,a,d,c)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(ids);g.computeVertexNormals();return g
}
export function material(hex,roughness=.58,metalness=0,props={}){
 return new T.MeshStandardMaterial({color:hex,roughness,metalness,...props})
}
function put(group,g,m,name=''){
 const mesh=new T.Mesh(g,m);group.add(mesh);mesh.name=name;return mesh
}
function oval(group,m,xyz,radii){
 const o=put(group,new T.SphereGeometry(1,24,16),m)
 o.position.set(...xyz);o.scale.set(...radii);return o
}
function line(group,m,pts,r,n=22){
 const o=put(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts),n,r,7),m)
 return o
}
function complexion(base){
 const m=material(base,.67),rouge=hibiscus
 m.customProgramCacheKey=()=>rouge?'hibiscus':'raven'
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 pSkin;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npSkin=position;')
  s.fragmentShader=`varying vec3 pSkin;
    float gauss(float x,float w){return exp(-x*x/(w*w));}
    float dab(vec2 p,vec2 a,vec2 r){vec2 q=(p-a)/r;return exp(-dot(q,q));}
    float seed(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005838))));}
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=vec2(abs(pSkin.x),pSkin.y);
  float x=p.x,y=p.y;
  float mask=smoothstep(19.,55.,pSkin.z);
  vec3 c=diffuseColor.rgb;
  float hollow=dab(p,vec2(42.,11.),vec2(27.,18.));
  float blush=dab(p,vec2(48.,-25.),vec2(35.,20.));
  float jaw=gauss(y+106.,40.);
  c*=vec3(1.)-.214*hollow+vec3(.22,-.071,.056)*blush-vec3(.138,.075,.037)*jaw;
  c*=1.-.12*dab(p,vec2(0.,-53.),vec2(20.,6.));
  c*=1.-.27*dab(p,vec2(0.,-96.),vec2(25.,5.));
  c*=1.-.21*dab(p,vec2(22.,-42.),vec2(2.7,6.));
  c*=1.-.32*dab(p,vec2(32.,-76.),vec2(5.,4.));
  float h=y-(-78.+1.7*(x*x/1156.)+0.93*gauss(sqrt(x*x+12.)-9.65,6.6)+.012*pSkin.x);
  float w=max(0.,1.-x*x/1060.);
  float lips=smoothstep(-1.1,1.2,min((9.3+2.65*gauss(x-9.,5.))*w-h,11.1*w+h))*(1.-smoothstep(30.,34.,x));
  vec3 rose=mix(vec3(.72,.46,.63),vec3(1.21,.75,.94),smoothstep(-1.,4.,-h));
  c=mix(c,c*rose+${rouge?"vec3(.118,.004,.028)":"vec3(.042,.005,.013)"},lips);
  c*=1.-.68*gauss(h,.96)*(1.-smoothstep(25.,35.,x));
  float nostril=gauss(x-12.,5.93)*gauss(y+48.-.088*(x-12.)+.021*(x-12.)*(x-12.),2.12);
  c*=1.-.83*smoothstep(.012,.76,nostril);
  vec2 cell=pSkin.xy*.245+sin(pSkin.yx*.112)*.35;
  vec2 a=floor(cell);
  vec2 v=fract(cell)-.2-.6*vec2(seed(a),seed(a+43.));
  float speck=1.-smoothstep(.043,.128+.051*seed(a+109.),length(v));
  float grain=(seed(floor(pSkin.xy*2.24))-.5)*(1.-smoothstep(.3,1.8,length(fwidth(pSkin.xy))));
  c*=1.-speck*step(.59,seed(a-7.))*blush*(.16+.39*seed(a+6.))+grain*.09;
  // Engraved strokes bunch into the hollows and feather out on lit planes.
  float arc=.74*p.x+.56*y+.14*pSkin.z+1.2*sin(y*.1);
  float hatch=smoothstep(.64,.99,sin(arc*3.7))*(1.-smoothstep(.54,1.6,fwidth(arc)));
  float pen=clamp(.86*hollow+.37*jaw+.34*blush+.6*smoothstep(56.,84.,x),0.,1.);
  c*=1.-.062*hatch*pen;
  float beard=dab(p,vec2(51.,-94.),vec2(32.,23.))+dab(p,vec2(14.,-114.),vec2(24.,17.));
  float pore=seed(floor(pSkin.xy*1.46))-.5;
  c*=1.+.075*pore*(1.-smoothstep(.42,1.08,fwidth(pSkin.x)));
  c*=1.-${rouge?'0.':'.33'}*gauss(y+64.+x*.17,2.8)*gauss(x-14.,15.);
  c*=1.-beard*${rouge?'0.':'(.038+.09*max(0.,pore))'};
  c*=1.-.11*dab(p,vec2(46.,-6.),vec2(16.,3.));
  float vermilion=sin(1.91*pSkin.x+.44*sin(y*.83)+.21*y)*.042;
  c*=1.+lips*vermilion;
  c*=1.-.31*dab(p,vec2(15.,-47.),vec2(4.,2.));
  float tearTrough=gauss(y+7.+.07*(x-38.)+.004*(x-38.)*(x-38.),2.6)*gauss(x-37.,17.);
  c*=1.-.071*tearTrough;
  c+=vec3(.018,.003,.0005)*dab(p,vec2(12.,-36.),vec2(20.,12.));
  // Soft reflected colour from the cheeks and the brow bone.
  c+=vec3(.021,.005,.003)*dab(p,vec2(44.,-18.),vec2(21.,9.));
  c+=vec3(.017,.008,.006)*dab(p,vec2(43.,21.),vec2(19.,6.));
  c*=1.-.3*dab(p,vec2(39.,10.),vec2(26.,9.));
  c+=vec3(.024,.005,.004)*dab(p,vec2(0.,-31.),vec2(30.,18.));
  c*=1.-.55*dab(vec2(pSkin.x,y),vec2(54.,-20.),vec2(1.15,1.09));
  diffuseColor.rgb=mix(diffuseColor.rgb,c,mask);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor-=.233*lips*mask+.063*blush*mask+.034*gauss(x,13.)*gauss(y+29.,26.)*mask;
    roughnessFactor+=.12*grain;
    totalEmissiveRadiance+=mask*vec3(.043,.012,.007)*dab(p,vec2(0.,-46.),vec2(23.,14.))*(1.-.84*smoothstep(.02,.75,nostril));
  `)
 }
 return m
}
// Compact swept fibres. Every lock, eyebrow hair and lash is real geometry.
class Fibres{
 constructor(){this.p=[];this.c=[];this.i=[]}
 add(pts,r,c,n=4){
  let across=V(1,0,0)
  for(let j=0;j<pts.length;j++){
   const axis=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(0,j-1)]).normalize()
   across.addScaledVector(axis,-across.dot(axis))
   if(across.lengthSq()<.0001)across=V(0,0,1).cross(axis)
   across.normalize()
   const normal=axis.clone().cross(across),t=j/(pts.length-1),radius=r*(.1+.9*(1-t**3)),start=this.p.length/3
   for(let k=0;k<n;k++){
    const a=k*TAU/n
    const pt=pts[j].clone().addScaledVector(across,radius*cos(a)).addScaledVector(normal,radius*sin(a))
    this.p.push(pt.x,pt.y,pt.z)
    const tone=.56+.44*t
    this.c.push(c.r*tone,c.g*tone,c.b*tone)
    if(j){
     const l=start+k,b=start+(k+1)%n
     this.i.push(l-n,b-n,l,b-n,b,l)
    }
   }
  }
 }
 bake(group,name){
  const g=new T.BufferGeometry()
  for(const [key,v] of [['position',this.p],['color',this.c]])g.setAttribute(key,new T.Float32BufferAttribute(v,3))
  g.setIndex(this.i);g.computeVertexNormals()
  return put(group,g,material('#ffffff',.65,0,{vertexColors:true,side:T.DoubleSide}),name)
 }
}
// The same curved aperture drives the skin, eye shader and lash roots.
const eyeWidth=20.75,spanY=13.45
const arcAt=u=>Math.max(0,1-u*u)**.81
function socket(side,u,v){
 const x=side*(38+eyeWidth*u),bow=arcAt(u)
 const y=eyeY(x)+bow*(v*spanY-5.4-1.15*u)
 return V(x,y,depth(x,y)+.33+bow*(2.47+1.5*sin(PI*v)))
}
function cornea(side){
 const uniforms={gaze:{value:0},drop:{value:0},span:{value:new T.Vector3()},side:{value:side},slope:{value:eyeY(38+eyeWidth)-4}}
 return new T.ShaderMaterial({uniforms,side:T.DoubleSide,
 vertexShader:`varying vec2 e;void main(){e=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 e;uniform vec3 span;uniform float gaze,drop,side,slope;
 float glint(vec2 d,float r){return 1.-smoothstep(.6*r,r+fwidth(d.x)*.4,length(d));}
 void main(){
  float x=2.*e.x-1.,b=pow(max(0.,1.-x*x),.81);
  float line=(mix(span.x-5.4,span.z-5.4+span.y,e.y)*b+slope*x-1.15*x*b)/20.75;
  vec2 q=vec2((x+.069)*side-gaze,line-.038+.23*drop);
  float r=length(q),a=atan(q.y,q.x+.0001);
  vec3 sclera=mix(vec3(.326,.254,.226),vec3(.12,.035,.037),smoothstep(.40,1.,abs(x)));
  sclera*=.62+.38*smoothstep(.0,.41,e.y);
  // A shaded upper iris and a low amber crescent under reflected sky.
  vec3 iris=mix(vec3(.313,.122,.027),vec3(.023,.007,.009),smoothstep(-.31,.04,q.y));
  float thread=.13*sin(37.*a+r*19.)+.10*sin(69.*a-r*17.)+.08*cos(87.*a+6.*sin(16.*a));
  iris*=1.+thread;
  iris+=vec3(.15,.066,.014)*exp(-pow(abs(r-.269-.016*sin(26.*a))*40.,2.));
  iris+=vec3(.13,.08,.017)*exp(-pow(abs(r-.364)*28.,2.))*smoothstep(.0,.36,-q.y);
  iris=mix(iris,vec3(.007,.002,.006),1.-smoothstep(.207,.227,r)+smoothstep(.342,.425,r));
  vec3 color=mix(iris,sclera,smoothstep(.418,.462,r));
  color*=.58+.42*smoothstep(.0,.19,e.y);
  color*=1.-.73*smoothstep(.40,1.,e.y);
  color+=vec3(.041,.058,.081)*exp(-pow(abs(q.y-.106)*7.,2.))*(1.-smoothstep(.34,.46,r));
  vec2 glass=vec2(x*side,line);
  color+=vec3(1.76,1.45,1.14)*glint(glass-vec2(-.169,.104),.067);
  color+=vec3(.73,.88,1.)*glint(glass-vec2(-.071,.136),.03);
  color+=vec3(.51,.39,.26)*glint(q-vec2(.187,-.211),.034);
  color+=vec3(.34,.206,.176)*exp(-pow(abs(e.y-.036)*37.,2.))*max(0.,.84-x*x*2.);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`})
}
function eyes(head,s,skin,respond){
 const lash=material('#170e13',.81),water=material('#a35049',.47)
 const eye=put(head,grid(60,18,(u,v)=>socket(s,2*u-1,v),s<0),cornea(s),'iris')
 const lidParts=[]
 for(const upper of [false,true]){
  const shade=skin.clone()
  shade.side=T.DoubleSide
  shade.roughness=.68
  // Keep the wet rim opaque. Blend the fold into the moving cheek beneath it.
  shade.transparent=true
  shade.depthWrite=false
  shade.forceSinglePass=true
  shade.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 lidUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n lidUV=uv;')
   shader.fragmentShader='varying vec2 lidUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.a*=1.-smoothstep(.05,.80,lidUV.y);
   `)
  }
  shade.vertexColors=true
  const g=grid(60,16,(u,v)=>{
   const pt=socket(s,u*2-1,upper?1:0)
   const reach=(upper?12:-13.2)*sin(PI*u)**.58
   const z=pt.z-depth(pt.x,pt.y)
   pt.y+=reach*v
   pt.z=depth(pt.x,pt.y)+mix(z,-.12,smooth(.03,1,v))+sin(PI*u)*(upper?-.47*G(v-.52,.12):.11*G(v-.15,.13))
   return pt
  },(s<0)===upper)
  const values=[]
  for(let j=0;j<g.attributes.uv.count;j++){
   const v=g.attributes.uv.getY(j),u=g.attributes.uv.getX(j)
   const k=upper?.67*G(v,.31)+.25*G(v-.55,.14)+.15*(1-v):.15*G(v,.26)
   values.push(1-.78*k,1-k,1-.67*k)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(values,3))
  lidParts.push(put(head,g,shade,'eyelid'))
  const path=Array.from({length:39},(_,j)=>socket(s,j/19-1,upper?1:0))
  if(upper){
   const wing=grid(60,4,(u,v)=>{
    const q=u*2-1,tail=smooth(.89,1,u),pt=socket(s,q,1)
    pt.y+=(.18+2.12*sin(PI*u)**.64*u+1.36*tail*(1-tail))*(v-.19)+1.08*tail*tail
    pt.x+=s*2.06*tail*tail
    pt.z+=.29+.17*sin(PI*v)-.41*tail
    return pt
   },s<0)
   lash.side=T.DoubleSide
   lidParts.push(put(head,wing,lash,'upper margin'))
  }else lidParts.push(line(head,water,path,.22,44))
 }
 const brows=new Fibres()
 for(let i=0;i<215;i++){
  const t=R(),base=14+R()**2*3+t*47,spread=(R()-.5)*(7.35-4.8*t)
  const pts=[]
  for(let j=0;j<=5;j++){
   const q=j/5,f=t+q*(.083+.11*t),x=s*(base+49*(f-t))
   const h=20.95+6.15*sin(f*2.45)-7.1*f**4+spread*(1-.35*q)+(q-1)*(1-t)*3.2
   pts.push(V(x,h,depth(x,h)+.46+.49*sin(q*PI)))
  }
  brows.add(pts,(.216+.215*R())*(.56+.44*smooth(0,.15,t)),C(R()>.83?'#692d28':'#38191d'))
 }
 respond.push(muscles(brows.bake(head,'brow')))
 const fan=new Fibres()
 for(let i=0;i<70;i++){
  const t=i/70,u=-.89+1.89*t,p=socket(s,u,1),length=(.6+4.5*t)*(.74+.32*R())
  fan.add([p,p.clone().add(V(s*length*.35,.4,length*.63)),p.clone().add(V(s*length*.72,length*.38,length*.93)),p.clone().add(V(s*length*1.06,length*.75,length*1.1))],.29,C('#1b0f15'))
 }
 lidParts.push(fan.bake(head,'lashes'))
 // Only the lid margins travel the full distance. The orbital rim stays
 // anchored and the corneal reflections keep their size as the aperture closes.
 const parts=[eye,...lidParts].map((mesh,i)=>{
  const g=mesh.geometry,p=g.attributes.position
  const coeff=new Float32Array(4*p.count)
  for(let j=0;j<p.count;j++){
   const x=p.getX(j),u=(abs(x)-38)/eyeWidth,bow=arcAt(u)
   const v=g.attributes.uv?.getY(j)
   const weight=i===1||i===3?1-smooth(.01,1,v):1
   coeff.set([bow,weight,i===0?v:i<=2?0:1,p.getY(j)-eyeY(x)],j*4)
  }
  return {mesh,coeff,base:p.array.slice()}
 })
 const span=spanY
 return pose=>{
  const {smile,lift,focus,down,blink}=pose
  const shut=clamp(blink*(1+s*.018))
  const low=-.18+1.76*smile+focus*.82-.75*lift-.55*down
  const high=-1.24+1.6*lift-.97*smile-1.55*focus-2.58*down
  const meet=3.18+smile*1.38-down
  const lo=mix(low,meet,shut),hi=mix(high,meet-span,shut)
  const uniforms=eye.material.uniforms
  uniforms.gaze.value=pose.gaze-s*(pose.converge||0);uniforms.drop.value=down
  uniforms.span.value.set(lo,hi,span)
  eye.visible=shut<.965
  for(let i=0;i<parts.length;i++){
   const {mesh,coeff,base}=parts[i],p=mesh.geometry.attributes.position
   for(let j=0;j<p.count;j++){
    const k=j*4,bow=coeff[k],weight=coeff[k+1],upper=coeff[k+2],dy=bow*mix(lo,hi,upper)
    const x=base[j*3],y=base[j*3+1],z=base[j*3+2]
    const arc=coeff[k+3],curve=.012*(arc*arc-(arc+dy)**2)
    const dz=curve+.7*smile*(1-upper)+.33*shut
    p.setXYZ(j,x,y+dy*weight,z+weight*dz+(i===5?-shut*bow:0))
   }
   p.needsUpdate=true
   if(i===1||i===3)mesh.geometry.computeVertexNormals()
  }
 }
}
function hairline(a){
 return 4+66*cos(a)+.57*sin(48*a)+.43*cos(89*a)-12*G(cos(a)-.37,.14)-2.5*cos(5*a)*Math.max(0,cos(a))+2*sin(3*a)
}
function crown(a,v){
 const y=mix(hairline(a),150,sin(v*PI*.5)),p=skull(a,y),n=V(sin(a),.16+1.8*v,cos(a)).normalize()
 return p.addScaledVector(n,0.54+3.9*smooth(0,.32,v))
}
function hair(head){
 const hairmat=material('#67201b',.82,0,{vertexColors:true,transparent:true})
 hairmat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec2 rootUV;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rootUV=uv;')
   shader.fragmentShader='varying vec2 rootUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=rootUV*vec2(270.,98.);
    p+=sin(p.yx*.41)*.28;
    float l=length(fract(p)-.5);
    float fleck=fract(52.982*fract(dot(floor(p),vec2(.06711,.005838))));
    diffuseColor.a*=smoothstep(.0,.068,rootUV.y+.023*(fleck-.5));
    float fade=smoothstep(.0,.25,rootUV.y);
    diffuseColor.rgb*=mix(vec3(.36,.33,.28),vec3(.97),fade);
    diffuseColor.rgb*=.59+.46*fleck+.24*(1.-smoothstep(.04,.23,abs(l-.31)));
   `)
 }
 const shell=grid(110,48,(u,v)=>crown(u*TAU,v)),colors=[]
 for(let i=0;i<shell.attributes.position.count;i++){
  const t=shell.attributes.uv.getY(i),w=(.45+.55*smooth(0,.35,t))*(.86+.19*R())
  colors.push(w,w,w*1.07)
 }
 shell.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 put(head,shell,hairmat,'copper fade')
 const curls=new Fibres()
 const tones=['#681421','#941c20','#b22822','#c64127','#991821','#892128'].map(C)
 for(let i=0;i<2640;i++){
  const a=R()*TAU,t=Math.asin(R())/(PI*.5),p=crown(a,t),n=V(sin(a),.12+2.2*t,cos(a)).normalize()
  const u=V(cos(a),0,-sin(a)),v=n.clone().cross(u)
  const k=.11+.96*smooth(.034,.392,t),phi=R()*TAU
  const steps=9,pts=[]
  for(let j=0;j<=steps;j++){
   const f=j/steps,ang=phi+f*6.98
   pts.push(p.clone().addScaledVector(u,k*(2.24*sin(ang)+4.45*f)).addScaledVector(v,k*(2.2*cos(ang)+6*f)).addScaledVector(n,k*(-1.8+sin(PI*f)*5.55+2.6*f)))
  }
  curls.add(pts,k*(.475+R()*.69),tones[Math.floor(R()*tones.length)],3)
  if(i%3===0){
   const fine=pts.map((p,j)=>p.clone().addScaledVector(n,.48+1.25*sin(j*.5)).addScaledVector(u,1.9*cos(j*.44)))
   curls.add(fine,k*.29,tones[2+i%3],3)
  }
 }
 // Short, irregular temple hairs soften the transition into the fade.
 for(let i=0;i<1220;i++){
  const a=(R()-.5)*3.05,v=R()*.097
  const p=crown(a,v),u=V(cos(a),0,-sin(a)),n=V(sin(a),.15,cos(a))
  const root=p.clone().addScaledVector(n,-.44).addScaledVector(V(0,1,0),-.88*R())
  curls.add([root,p.clone().addScaledVector(u,.6).addScaledVector(n,.32),p.clone().addScaledVector(u,2.3).addScaledVector(V(0,1,0),1.97)],.119+.093*R(),C('#421e1a'),3)
 }
 curls.bake(head,'carmine coils')
}
export function sculpt(head){
 seed=2007
 const base=hibiscus?'#66352e':'#754634',skin=material(base,.56),brass=material('#edb354',.27,.61),ink=material('#52251f')
 const unit=new T.Group();unit.scale.setScalar(.001);head.add(unit)
 const respond=faceSkin(unit,base)
 const lids=[],drops=[]
 for(const s of [-1,1]){
  lids.push(eyes(unit,s,skin,respond))
  oval(unit,skin,[s*93,-14,-2],[14,29,13]).rotation.z=-s*.16
  oval(unit,ink,[s*98,-12,7],[7,16,5])
  const helix=[[92,-32,8],[100,-24,10],[106,-6,8],[105,8,6],[99,13,8],[90,10,11],[90,3,11]].map(([x,y,z])=>V(s*x,y,z))
  line(unit,skin,helix,3.3)
  line(unit,skin,[[95,-23,11],[100,-8,12],[97,-1,11],[93,0,12]].map(([x,y,z])=>V(s*x,y,z)),2)
  oval(unit,skin,[s*91,-16,10],[5,7,5])
  oval(unit,brass,[s*100,-36,6],[3.4,3.4,3.4])
  for(const [r,y,d] of [[18,-54,1.5],[14,-50,.48]]){
   const hoop=put(unit,new T.TorusGeometry(r,d,9,52),brass)
   hoop.position.set(s*101,y,5);hoop.rotation.y=s*.93
  }
  drops.push(...pendants(unit,brass,s))

 }
 if(hibiscus)knots(unit,brass);else hair(unit)
 const crest=Array.from({length:36},(_,j)=>{
  const a=.64+j/35*(TAU-1.28),x=10*cos(a),y=51+10*sin(a)
  return V(x,y,depth(x,y)+1.25)
 })
 if(!hibiscus){
  line(unit,brass,crest,1.25,38)
  const dot=depth(1,51)
  for(const s of [-1,1])line(unit,brass,[V(1,51,dot+2),V(1+s*2,51,dot+2.1),V(1+s*4,51,dot+2)],.55,6)
  oval(unit,brass,[1,51,dot+1.7],[.95,4.6,1])
 }
 else{
  for(const s of [-1,1]){
   const a=[[-6,0],[0,7],[6,0],[0,-7],[-6,0]].map(([x,y])=>V(x*.68+s*5,50+y,depth(x*.68+s*5,50+y)+1.1))
   line(unit,brass,a,.98,22)
  }
 }
 if(!hibiscus){
 const stubble=new Fibres()
 for(const s of [-1,1])for(let i=0;i<194;i++){
  const t=R(),a=s*(1+26.5*t),b=-62.95-t*t*5.49-3.65*R()
  const pts=[]
  for(let j=0;j<=4;j++){
   const q=j/4,x=a+s*q*(2.6+3.75*t),y=b-3*q+1.13*sin(q*PI)
   pts.push(V(x,y,depth(x,y)+.76+.42*sin(PI*q)))
  }
  stubble.add(pts,.151*(1-.55*t**3),C(R()<.36?'#85322a':'#602822'),3)
 }
 respond.push(muscles(stubble.bake(unit,'auburn pencil')))
 }
 head.userData.track=(object,weight,pose)=>{
  const local=head.worldToLocal(object.clone()).sub(V(0,.005,.085))
  const vertical=Math.atan2(-local.y,Math.hypot(local.x,local.z))
  const horizontal=Math.atan2(local.x,local.z)
  const aim={...pose,down:mix(pose.down,clamp(vertical*3.3,-.58,1.26),weight),
   gaze:mix(pose.gaze,clamp(horizontal*.75,-.28,.28),weight),converge:weight*.024}
  for(const lid of lids)lid(aim)
 }
 head.userData.express=pose=>{
  for(const r of respond)r(pose)
  for(const o of drops){o.rotation.z=-pose.tilt+pose.sway;o.rotation.x=-pose.nod+pose.sway*.52}
  for(const lid of lids)lid(pose)
 }
 return ()=>{}
}
function knots(unit,gold){
 const black=material('#25121f',.64),plum=material('#522039',.53)
 const crownHair=(a,v)=>{
  const pt=crown(a,v)
  pt.z+=.75*cos(a);return pt
 }
 put(unit,grid(116,55,(u,v)=>crownHair(u*TAU,v)),black,'braided foundation')
 // Each parting follows a meridian into a coiled crown.
 const strands=new Fibres()
 const shades=['#35152a','#511832','#692039','#311324','#471529'].map(C)
 for(let i=0;i<32;i++){
  const angle=i/32*TAU
  const lock=(t,phase)=>{
   const a=angle+.27*t+.038*sin(t*8+angle)
   const p=crownHair(a,Math.min(.96,t))
   const n=V(sin(a),t*2,cos(a)).normalize(),u=V(cos(a),0,-sin(a))
   const wave=phase+TAU*10*t
   const r=(.27+.73*sin(PI*t))*(1-.37*t)
   return p.addScaledVector(u,4.2*r*sin(wave)).addScaledVector(n,r*(3.45+1.92*cos(2*wave)))
  }
  for(let j=0;j<3;j++){
   const path=Array.from({length:88},(_,k)=>lock(k/91,j*TAU/3))
   strands.add(path,2.91,shades[(i+j)%5],5)
  }
  if(i%4===2){
   const y=.16+.064*R()
   line(unit,gold,[lock(y,1),lock(y+.019,1),lock(y+.035,1)],4.1,8)
  }
 }
 oval(unit,black,[0,170,-37],[63,53,64])
 for(let i=0;i<18;i++){
  const a=i/18*TAU
  for(let j=0;j<3;j++){
   const path=[]
   for(let k=0;k<=36;k++){
    const t=k/36,q=t*PI*.98,angle=a+1.84*t
    const r=(68+3*cos(t*51+j*TAU/3))*sin(q)
    path.push(V(r*cos(angle),170-54*cos(q)+3*sin(t*51+j*TAU/3),-37+r*sin(angle)))
   }
   strands.add(path,5.8,shades[(i+j)%shades.length],6)
  }
 }
 strands.bake(unit,'twisted crown')
 for(let j=0;j<3;j++){
  const o=put(unit,new T.TorusGeometry(58+j*1.6,1.76,8,64),j===1?plum:gold)
  o.rotation.x=1.4;o.position.set(0,135+j*4,-33)
 }
 for(const side of [-1,1]){
  const cord=[]
  for(let j=0;j<=9;j++)cord.push(V(side*(97+6*sin(j*.76)),28-11*j,21+4*cos(j*.8)))
  line(unit,plum,cord,2.47,44)
  for(let j=6;j<=9;j++)oval(unit,gold,cord[j].toArray(),[3.1,3.3,3.1])
 }
}

// A pocket sky. Each office suspends the same little star in a different instrument.
function pendants(parent,gold,side){
 const drops=[]
 for(let i=0;i<3;i++){
  const group=new T.Group()
  drops.push(group);group.userData.seal=i;parent.add(group)
  group.position.set(side*101,-72,5);group.rotation.y=side*.56
  const stone=material(['#0cf4dd','#ff5672','#84a3ff'][i],.18,.23,{emissive:['#016250','#920016','#1837bc'][i]})
  const ring=(x,y,r,angle=0,z=0)=>{
   const obj=put(group,new T.TorusGeometry(r,.77,6,44),gold)
   obj.position.set(x,y,z);obj.rotation.y=angle
  }
  ring(0,0,2.4,1.2)
  const wire=(...pts)=>line(group,gold,pts.map(([x,y])=>V(x,y,0)),.75,24)
  if(i===0){
   for(const s of [-1,1]){
    wire([0,-2],[s*4,-6],[s*12,-5],[s*7,-15],[0,-21])
    wire([s*11,-6],[s*5,-9],[0,-18])
   }
  }else if(i===1){
   ring(0,-4,3);ring(-4,-13,8.5,.4);ring(4,-13,8.5,-.4)
  }else{
   for(const s of [-1,1])wire([0,-2],[9*s,-12],[0,-25])
   wire([0,0],[0,-12],[0,-25])
   ring(0,-12,6)
  }
  oval(group,stone,[0,-13,1],[3.5,4.8,3.6])
  oval(group,gold,[0,i===2?-26:-21,0],[1.6,2.5,1.6])
 }
 return drops
}

// Along the lip boundary both halves share exactly the same sample points.
// Four coupled deformations are baked once, including the change in normals.
// Rest positions remain available to the skin shader, so freckles ride the face.
function muscles(mesh,half=0,which=''){
 const g=mesh.geometry,p=g.attributes.position,ns=g.attributes.normal
 const d=Array.from({length:4},()=>new Float32Array(p.array.length))
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=abs(x),s=Math.tanh(x*.22)
  if(z<5||y>62)continue
  const F=smooth(5,48,z),h=y-lips(x),inner=1-smooth(26,35,a)
  const lower=half<0?1:half>0?0:smooth(1,-1,h)
  const corner=G(sqrt(a*a+48)-32,20)*G(h,19),cheek=G(a-45,31)*G(y+30,28)
  const muzzle=G(a,29)*G(h,13),lip=G(h,19)*inner
  const smile=1+.114*Math.tanh(x/14)
  const bulge=G(y+21,16)*G(a-44,24)
  const nasolabial=G(a-24+.48*(y+53),3.1)*G(y+56,16)
  const brow=G(y-26,14)*G(a-33,29),medial=G(a-17,19)*G(y-23,16)
  const set=(k,dx,dy,dz)=>{const j=i*3;d[k][j]=dx*F;d[k][j+1]=dy*F;d[k][j+2]=dz*F}
  // Lip pull, malar lift and nasolabial compression.
  set(0,s*(4.1*corner*Math.tanh(a/13)+1.64*cheek+.062*x*s*muzzle),
   smile*(6.3*corner+3.56*cheek+.74*bulge+2.4*muzzle),
   1.83*cheek+.77*bulge-1.33*corner-.42*nasolabial-1.2*muzzle)
  // The mandible recedes as it lowers. The lips part first at the middle.
  const jaw=smooth(-63,-119,y)*smooth(3,61,z)
  const aperture=1-smooth(8,36,a)
  set(1,.65*s*corner, -10*jaw+lip*aperture*(lower?-7.9:2.9)-1.15*corner,
   -5*jaw-lip*aperture*(lower?1.8:.28))
  set(2,s*.42*brow,(5.8*brow+1.65*medial)*(1-.27*s),1.45*brow)
  set(3,-2.6*s*medial,-5.8*medial-2.4*corner+.88*lip,2.5*medial+1.8*muzzle-.84*corner)
 }
 g.morphTargetsRelative=true
 g.morphAttributes.position=d.map(arr=>new T.BufferAttribute(arr,3))
 if(which==='skin'){
  const tmp=new T.BufferGeometry();tmp.setIndex(g.index)
  g.morphAttributes.normal=d.map(arr=>{
   const pos=p.clone()
   for(let i=0;i<arr.length;i++)pos.array[i]+=arr[i]
   tmp.setAttribute('position',pos);tmp.computeVertexNormals()
   const n=tmp.attributes.normal.clone()
   for(let i=0;i<n.array.length;i++)n.array[i]-=ns.array[i]
   return n
  })
  tmp.dispose()
 }
 mesh.updateMorphTargets()
 return pose=>{
  const w=mesh.morphTargetInfluences
  w[0]=pose.smile;w[1]=pose.part;w[2]=pose.lift;w[3]=pose.focus
 }
}
function faceSkin(unit,base){
 const skin=complexion(base),respond=[]
 const edge=(u,distance=0)=>{
  // Concentrate vertices around the mouth, leaving the cranium coarser.
  const k=u*2-1,a=k*(1.54+1.60159265359*k*k)
  const spread=G(distance,22)*(1-smooth(.5,1.18,abs(a)))
  let y=-78+distance
  for(let i=0;i<3;i++)y=-78+distance+(lips(Math.min(34,abs(skull(a,y).x))*Math.sign(k))+78)*spread
  return skull(a,y)
 }
 for(const half of [-1,1]){
  const g=grid(272,half<0?52:169,(u,v)=>edge(u,half<0?49*(v-1):228*v))
  const obj=put(unit,g,skin,half===1?'face':'jaw')
  respond.push(muscles(obj,half,'skin'))
 }
 // A recessed continuous lining joins the inner edges even on the widest smile.
 const map=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{part:{value:0},warm:{value:0}},
  vertexShader:`varying vec2 v;varying float ax;
  void main(){
   v=uv;ax=position.x;
   vec3 transformed=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
  }`,
  fragmentShader:`varying vec2 v;varying float ax;uniform float part,warm;void main(){
   float x=abs(ax),u=v.y;
   float t=fract(x/9.65+.02);
   float seam=pow(abs(2.*t-1.),8.);
   float gum=.497+.044*seam-.005*x+.00028*x*x+.19*(1.-warm);
   float tooth=smoothstep(gum-.024,gum+.025,u)*smoothstep(.09,.43,part)*(1.-smoothstep(15.,29.,x));
   vec3 inside=vec3(.024,.002,.005)+vec3(.091,.008,.014)*exp(-90.*(u-.166)*(u-.166));
   vec3 enamel=vec3(.365,.285,.237)*(1.-.25*seam)*(1.-.61*smoothstep(.57,1.,u))*(1.-.79*smoothstep(3.,29.,x));
   gl_FragColor=vec4(mix(inside,enamel,tooth),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 const g=grid(96,12,(u,v)=>edge(.5+(u-.5)*.3))
 const mouth=put(unit,g,map,'inside lips'),p=g.attributes.position
 const rest=p.array.slice()
 // Sample the two displaced boundaries, leaving a shallow recess for the teeth.
 const proxy=new T.Mesh(g,new T.MeshBasicMaterial())
 for(const half of [-1,1]){
  const key=half<0?'bottom':'top'
  muscles(proxy,half);mouth.userData[key]=g.morphAttributes.position
 }
 g.morphAttributes={};proxy.material.dispose()
 const {bottom,top}=mouth.userData
 respond.push(pose=>{
  const m=map.uniforms;m.part.value=pose.part;m.warm.value=pose.smile
  const w=[pose.smile,pose.part,pose.lift,pose.focus]
  for(let i=0;i<p.count;i++){
   const v=g.attributes.uv.getY(i)
   for(let j=i*3;j<i*3+3;j++){
    let value=rest[j]
    for(let k=0;k<4;k++)value+=w[k]*mix(bottom[k].array[j],top[k].array[j],v)
    p.array[j]=value
   }
   p.array[3*i+2]-=pose.part*2.1*sin(PI*v)
  }
  p.needsUpdate=true
 })
 return respond
}
