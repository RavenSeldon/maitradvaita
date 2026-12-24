import * as T from '../vendor/three.min.js'
import {material as mat} from './sculpt.js'
const pi=Math.PI,tau=2*pi,{sin,cos,abs,exp,sqrt}=Math
const V=(...v)=>new T.Vector3(...v),G=(x,w)=>exp(-((x/w)**2))
function panel(parent,m,n,k,surface){
 const p=[],uv=[],idx=[]
 for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
  const u=i/n,v=j/k,point=surface(u,v)
  p.push(point.x,point.y,point.z);uv.push(u,v)
  if(j&&i){
   const d=p.length/3-1,a=d-n-2
   idx.push(a,a+1,d,a,d,d-1)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 const o=new T.Mesh(g,m);parent.add(o);return o
}
function pipe(parent,m,points,r,n=32){
 const curve=new T.CatmullRomCurve3(points)
 const o=new T.Mesh(new T.TubeGeometry(curve,n,r,6),m)
 parent.add(o);return o
}
function jewel(parent,m,p,w,h=w,d=w){
 const o=new T.Mesh(new T.SphereGeometry(1,14,9),m);o.scale.set(w,h,d);o.position.copy(p);parent.add(o);return o
}
function brocade(col,scale=1,shine=.15){
 const m=mat(col,.55,.14,{side:T.DoubleSide})
 m.customProgramCacheKey=()=>col+scale+shine
 m.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 clothUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n clothUV=uv;')
  s.fragmentShader='varying vec2 clothUV;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 cell=clothUV*vec2(45.,17.)*${scale.toFixed(2)};
   vec2 v=fract(cell)-.5;
   float d=abs(v.x)+abs(v.y),aa=max(.008,length(fwidth(cell))*.32);
   float h=abs(d-.427);
   float line=1.-smoothstep(.008,.034+aa,h);
   line+=.7*(1.-smoothstep(.01,.055+aa,abs(d-.186)));
   float thread=(sin(cell.x*85.+45.*cell.y)*.16+.11*cos(110.*cell.y))*(1.-smoothstep(.012,.086,aa));
   diffuseColor.rgb*=1.+thread;
   diffuseColor.rgb+=vec3(.13,.105,.082)*${shine.toFixed(3)}*line*(1.-smoothstep(.07,.43,aa));
  `)
 }
 return m
}
function radii(y,rows){
 let i=1;while(i<rows.length-1&&rows[i][0]<y)i++
 const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0])
 return a.slice(1).map((v,k)=>v+(b[k+1]-v)*t)
}
const points=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1)))
export function tailor(root,hib){
 const rig=root.getObjectByName('articulated silhouette'),chest=root.getObjectByName('chest')
 const gold=mat('#ecc469',.32,.59),bronze=mat('#ab6a32',.5,.4)
 const velvet=brocade(hib?'#621633':'#17283b',1.03,.08),jade=brocade(hib?'#aa3046':'#165050',.38,.37),wine=brocade(hib?'#32132b':'#9e1029',1,.19)
 const black=mat('#161626',.58,.1),skin=mat(hib?'#64312b':'#654035'),leather=mat('#251e28',.45,.19)
 const stone=mat(hib?'#ff9348':'#0aa38e',.18,.48),thread=mat('#f5d992',.51,.34)
 const neck=skin.clone()
 neck.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 collarPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncollarPoint=position;')
  shader.fragmentShader='varying vec3 collarPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float underJaw=smoothstep(.50,.59,collarPoint.y);
    float front=smoothstep(-.05,.048,collarPoint.z);
    diffuseColor.rgb*=.84-underJaw*(.27+.38*front);
  `)
 }
 for(const m of chest.children){
  if(m.isMesh){if(m.material.isMeshStandardMaterial)m.material=neck;else m.visible=false}
  if(m.name==='split wheel emblem')m.visible=false
 }
 const scarf=root.getObjectByName('crimson scarf')
 for(const o of scarf.children)if(o.isMesh)o.visible=false
 const train=scarf.getObjectByName('scarf tail')
 train.children[0].visible=false
 // Two silk ends hang from the wrapped knot. Stitching follows the animated hem.
 for(const sign of [-1,1]){
  const tail=new T.Group();train.add(tail)
  tail.position.set(.118+sign*.066,.026,.01)
  const hem=(u,t)=>{
   const x=(u-.5)*(.124+.084*t)
   return V(x+sign*(.155*t+.012*sin(t*6)),t*(-.86+.094*cos(pi*u)+.033*sign),-.034-.097*t+.019*sin(pi*3*u+2*t)-.034*sin(t*pi))
  }
  panel(tail,wine,28,42,hem)
  for(const k of [.013,.982])pipe(tail,bronze,points(42,t=>hem(k,t)),.002,42)
  pipe(tail,gold,points(30,u=>hem(u,.986)),.002,30)
  tail.userData.trail=sign
 }
 for(const m of rig.children)if(m.isMesh)m.visible=false
 for(const s of [-1,1]){
  const left=s<0?'left':'right'
  const tails=root.getObjectByName(left+' coat tail')
  tails.visible=false
  const fan=new T.Group();chest.add(fan)
  fan.position.set(s*.085,-.062,-.135)
  const cut=(u,v)=>{
   const a=(u-.5)*2,drape=.12+.038*sin(pi*v)-.015*v
   return V(s*(a*drape+.087*v),-.035-v*(.737+.08*s-.2*a*a+.034*a),
    -.028-.064*sin(pi*v*.94)+.07*a*a+.015*sin(9*u+v)*v)
  }
  panel(fan,velvet,30,38,cut)
  for(const u of [.012,.98])pipe(fan,bronze,points(38,t=>cut(u,t)),.003,38)
  for(const v of [.92,.988])pipe(fan,gold,points(38,t=>cut(t,v)),.0023,38)
  for(const n of [1,.72]){
   pipe(fan,n===1?gold:bronze,points(50,t=>cut(.5+.19*n*sin(t*tau),.736+n*.112*cos(t*tau))),.0027,50)
  }
  fan.userData.train=s
  const thigh=root.getObjectByName(left+' hip'),shoulder=root.getObjectByName(left+' shoulder')
  const elbow=shoulder.getObjectByName('elbow'),hand=shoulder.getObjectByName('hand')
  const ankle=thigh.getObjectByName('ankle')
  thigh.scale.setScalar(1)
  shoulder.scale.set(hib?.766:1.023,hib?1.054:1.114,hib?.968:1.052)
  shoulder.position.x*=hib?.91:1.08
  shoulder.getObjectByName('continuous sleeve').material=mat(hib?'#49132a':'#192939',.63,.09,{vertexColors:false})
  thigh.getObjectByName('continuous trouser').material=mat('#1c2131',.74,.06)
  shoulder.children.filter(o=>o.isMesh&&o.name!=='continuous sleeve').forEach(o=>o.visible=false)
  elbow.children.filter(o=>o.isMesh).forEach(o=>o.visible=false)
  hand.scale.set(1.13,1.06,1.12)
  // Inside facing closes the space between sleeve and embroidered cuff.
  panel(elbow,leather,40,5,(u,v)=>{
   const r=.064-.026*v
   return V(sin(u*tau)*r,-.27+.018*v,cos(u*tau)*r)
  })
  for(const o of hand.children)if(o.isMesh){
   o.material=skin
   if(o.geometry.type==='SphereGeometry')o.visible=false
  }
  // The thumb turns from the fleshy heel and index web.
  const pad=jewel(hand,skin,V(s*.023,-.037,.010),.020,.033,.010)
  pad.rotation.z=s*.36
  jewel(hand,skin,V(-s*.022,-.044,.013),.019,.029,.009)
  for(const o of ankle.children)if(o.isMesh){
   const t=o.material.color?.getHexString()
   o.material=t==='d4a158'||t==='b9c5d2'?gold:t==='bcb09c'?bronze:leather
  }
  // The shaft follows the shin while the instep stays on the foot.
  const shaft=new T.Group()
  ankle.parent.add(shaft);shaft.position.copy(ankle.position)
  const boot=ankle.children.filter(o=>o.isMesh)
  for(const i of [0,3,4,5])shaft.add(boot[i])
  jewel(shaft,leather,V(0,0,0),.071,.066,.077)
  // Bias cut under the shoulder. The cap rolls into the armhole.
  const top=(u,v)=>{
   const a=tau*u,r=cos(v*1.57)
   return V(.108*r*sin(a)-s*.008*v,-.077+.156*sin(v*1.57),.11*r*cos(a))
  }
  panel(shoulder,velvet,44,22,top)
  for(const h of [.031,.075])pipe(shoulder,bronze,points(44,t=>top(t,h)),.0018,54)
  // Each quill has a raised spine, swept barbs and a gold nib.
  if(s===(hib?-1:1)){
   const iridescent=brocade(hib?'#73214a':'#16454d',.22,.09)
   for(let row=0;row<2;row++)for(let i=0;i<9;i++){
    const bearing=-.52+.48*i+row*.16
    const feather=(u,v,offset=0)=>{
     const k=1-v,a=bearing+.17*v
     const b=2*u-1
     const w=.036*sin(pi*v)**.7*(.91+.09*sin(58*v+abs(b)*2))
     const radial=.131*v+.018*row+.011*sin(pi*v)+offset
     const y=.086-(row?.095:.17)*v*v+.013*row+.006*(1-b*b)+.005*sin(6*a)*v
     return V(s*(radial*sin(a)-.046*k+b*w*cos(a)),y,radial*cos(a)-b*w*sin(a))
    }
    panel(shoulder,(i+row)%2?iridescent:velvet,8,28,feather)
    const seam=(u,v)=>feather(u,v,.0006).add(V(0,.0007,0))
    pipe(shoulder,row?gold:bronze,points(28,t=>seam(.5,t)),.00155,28)
    for(const u of [.02,.98])pipe(shoulder,bronze,points(25,t=>seam(u,t)),.001,26)
    if(row){
     for(let j=0;j<4;j++)for(const u of [0,1]){
      const base=.32+.11*j
      pipe(shoulder,thread,points(6,t=>seam(.5+(u-.5)*t,base+.12*t)),.0007,6)
     }
     jewel(shoulder,gold,seam(.5,.84),.0034)
    }
   }
  }
  // Piping and fine ridges wrap the knee without changing the stride.
  const knee=thigh.getObjectByName('knee')
  for(let k=0;k<3;k++){
   const stitch=points(25,t=>{
    const a=(t-.5)*2.3
    return V(.088*sin(a),-.072-.014*k+.024*abs(sin(a)),.088*cos(a)-.006)
   })
   pipe(knee,k===0?bronze:leather,stitch,.0027,24)
  }
  for(const [obj,a,b,width,depth] of [[shoulder,-.154,-.073,.094,.093],[elbow,-.271,-.159,.069,.069]]){
   const cuff=(u,v)=>{
    const k=u*tau,w=width*(obj===elbow?.93+.14*v:1-.11*(1-v))
    return V(w*sin(k),a+v*(b-a)+.012*cos(k+.57)*sin(v*pi),depth*cos(k))
   }
   panel(obj,jade,48,12,cuff)
   for(const v of [0,.093,.88,1])pipe(obj,gold,points(40,u=>cuff(u,v)),.0019,48)
   for(let i=0;i<12;i++){
    const f=(u,v)=>cuff((i+u)/12,v)
    pipe(obj,bronze,[f(0,.5),f(.48,.17),f(.99,.5),f(.48,.83),f(0,.5)],.0014,12)
    jewel(obj,gold,f(.48,.5),.004)
   }
  }
 }
 const rows=[[-.216,.235,.156],[-.167,.224,.157],[-.125,.209,.148],[-.064,.189,.137],[.023,.171,.129],[.099,.18,.133],[.185,.207,.141],[.25,.222,.155],[.319,.233,.152],[.367,.242,.137],[.398,.259,.119],[.428,.251,.113],[.445,.219,.109],[.464,.141,.104],[.498,.099,.091],[.52,.085,.076]]
 if(hib){
  for(const row of rows){
   row[1]*=1-.106*G(row[0]-.03,.198)-.08*G(row[0]-.392,.095)
   row[2]*=1-.057*G(row[0],.13)+.058*G(row[0]-.28,.087)
  }
 }
 if(!hib)for(const row of rows){
  const chestMass=G(row[0]-.337,.141)
  row[1]*=1+.077*chestMass-.042*G(row[0]-.05,.087)
  row[2]*=1+.107*chestMass
 }
 const shape=(a,y,add=0)=>{
  const [rx,rz]=radii(y,rows)
  const crease=.0045*G(y-.06,.103)*sin(105*y+5*cos(a)+3*sin(a*2))+.003*G(y-.31,.094)*sin(53*y+8*abs(sin(a)))
  const p=V((rx+crease+add)*sin(a),y,(rz+add+crease)*cos(a))
  p.z+=(hib?.014:.02)*G(y-.31,.102)*G(abs(p.x)-.091,.065)*Math.max(0,cos(a))
  return p
 }
 panel(chest,velvet,92,100,(u,v)=>shape((u-.5)*tau,-.148+.666*v))
 const at=(x,y,h=.006)=>shape(Math.asin(Math.max(-.991,Math.min(.991,x/radii(y,rows)[0]))),y,h)
 for(const s of [-1,1]){
  // Swept brocade facings interrupted by hand-worked mirrored scrolls.
  const lapel=(u,t,d=0)=>{
   const y=-.034+t*.504,mid=.032+t*.075+.036*sin(pi*t)
   const w=.021+.065*sin(pi*t)**.7
   return at(s*(mid+w*(u-.5)),y,.007+.004*sin(pi*u)+d)
  }
  panel(chest,jade,18,56,lapel)
  for(const u of [.02,.11,.91,.985])pipe(chest,u===.02||u===.985?gold:bronze,points(64,t=>lapel(u,t,.001)),u===.02?.0021:.00135,64)
  for(let j=0;j<5;j++){
   const i=j%2===0?1:-1,b=.139+.18*j
   const leaf=points(26,t=>{
    const a=t*7.52,r=1-.82*t
    return lapel(.5+i*.32*r*sin(a),b-.071*r*cos(a),.0018)
   })
   pipe(chest,thread,leaf,.0017,24)
   jewel(chest,gold,leaf.at(-1),.0032)
  }
  for(const off of [0,.018]){
   pipe(chest,bronze,points(48,t=>shape(s*(.96+.26*t+off),.021+.366*t,.003)),.00165,48)
  }
 }
 for(const y of [.12,.186,.252,.318,.384]){
  const w=y*.126+.027
  for(const s of [-1,1]){
   const end=at(w*s,y,.011)
   pipe(chest,bronze,points(10,t=>at(s*t*w,y-.005*sin(t*pi),.009)),.0031,14)
   jewel(chest,gold,end,.006)
  }
  jewel(chest,gold,at(0,y,.012),.012,.012,.004)
  jewel(chest,stone,at(0,y,.016),.007,.008,.004)
 }
 for(const s of [-1,1]){
  const collar=(u,v)=>{const a=s*(.016+.17*v+u*(pi-.016-.17*v)),r=.12-.022*v
    return V(sin(a)*r,.420+v*.143-.033*cos(a),.94*r*cos(a)-.005)}
  panel(chest,jade,36,15,collar)
  pipe(chest,gold,points(44,u=>collar(u,1)),.003,46)
  pipe(chest,gold,points(12,v=>collar(0,v)),.003,15)
 }
 // Several gathered layers rather than a single circular roll.
 for(let j=0;j<3;j++){
  const sash=(u,v)=>{
   const a=(u-.5)*tau,r=.13+.011*j+.006*sin(5*a+j)+.008*sin(v*pi)
   return V(r*sin(a),.476-.016*j+.046*v-.037*cos(a+.48*j)+.012*sin(3*a+j),r*cos(a))
  }
  panel(chest,wine,80,14,sash)
  pipe(chest,j===2?gold:bronze,points(72,u=>sash(u,.01)),.002,88)
 }
 for(const [i,d] of [[0,.002],[1,.004],[2,.006]]){
  const cord=points(42,t=>at((hib?-1:1)*(.018+t*(.154-.019*i)),.328+.071*t-(.172-.036*i)*sin(t*pi),.006+d+.005*sin(pi*t)))
  for(const end of [cord[0],cord.at(-1)]){
   jewel(chest,gold,end,.009,.009,.012);jewel(chest,stone,end.clone().add(V(0,0,.01)),.005)
  }
  pipe(chest,gold,cord,.0016,50)
  for(let j=0;j<cord.length;j+=2)jewel(chest,thread,cord[j],.00275)
 }
 const zone=(u,v)=>shape((u-.5)*tau,-.108+.098*v+.012*sin(u*tau),.017)
 panel(chest,leather,72,10,zone)
 for(const v of [.07,.94])pipe(chest,bronze,points(72,u=>zone(u,v)),.0027,80)
 for(let i=0;i<28;i++)jewel(chest,gold,zone(i/28,.5),.0045)
 const buckle=at(0,-.052,.031)
 for(const [r,metal] of [[.046,gold],[.035,bronze],[.024,gold]]){
  const o=new T.Mesh(new T.TorusGeometry(r,.003,8,48,5.36),metal)
  o.position.copy(buckle);o.rotation.z=.46;chest.add(o)
 }
 jewel(chest,stone,buckle,.015)
 // Two split embroidered fronts soften the junction with the trousers.
 for(const s of [-1,1]){
  const apron=new T.Group();chest.add(apron);apron.position.set(s*.114,-.092,0)
  apron.userData.apron=s
  const front=(u,t)=>{
   const a=s*(.06+.27*t+1.63*u)
   const y=-.096-(hib?.367:.29)*t+.118*u*t
   const w=.224+.093*t
   return V(sin(a)*w-s*.114,y+.092,(.171+.035*t+.008*sin(10*u)*t)*cos(a))
  }
  panel(apron,hib?velvet:brocade('#d0b597',.76,.19),42,24,front)
  for(const u of [.01,.05])pipe(apron,u>.02?bronze:gold,points(32,v=>front(u,v)),.0021,36)
  for(const v of [.934,.99])pipe(apron,v<.95?bronze:gold,points(42,u=>front(u,v)),.0022,42)
  const arc=points(40,t=>front(.195+.115*sin(tau*t),.71+.147*cos(tau*t)))
  pipe(apron,bronze,arc,.0026,38)
  pipe(apron,gold,points(30,t=>front(.195+.062*sin(tau*t),.71+.108*cos(tau*t))),.0023,32)
 }
 // A brass wheel set directly on the back of the coat.
 const wheel=(t,r)=>shape(pi+sin(t)*r/.22,.213+cos(t)*r,.006)
 for(const r of [.101,.113])pipe(chest,gold,points(60,t=>wheel(.37+t*5.55,r)),.004,64)
 for(let i=0;i<8;i++)pipe(chest,bronze,points(17,t=>wheel(i*pi/4+.55*t,.025+.061*t)),.003,20)
 const node=wheel(0,0)
 jewel(chest,gold,node,.031,.031,.009)
 jewel(chest,stone,node.clone().add(V(0,0,-.01)),.022,.022,.009)
 mergeStatic(root)
}

// Group immobile trims in each joint's own space. No baking of poses.
function mergeStatic(root){
 root.traverse(parent=>{
  if(!parent.isGroup)return
  const sets=new Map()
  for(const mesh of parent.children){
   if(!mesh.isMesh||!mesh.visible||mesh.name||mesh.children.length||mesh.geometry.morphAttributes.position?.length)continue
   if(!mesh.material.isMeshStandardMaterial)continue
   if(!sets.has(mesh.material))sets.set(mesh.material,[])
   sets.get(mesh.material).push(mesh)
  }
  for(const [material,list] of sets){
   if(list.length<4)continue
   const p=[],normal=[],uv=[],idx=[],point=V(),nm=new T.Matrix3()
   for(const mesh of list){
    const g=mesh.geometry,b=p.length/3
    mesh.updateMatrix();nm.getNormalMatrix(mesh.matrix)
    for(let i=0;i<g.attributes.position.count;i++){
     point.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mesh.matrix);p.push(point.x,point.y,point.z)
     point.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);normal.push(point.x,point.y,point.z)
     uv.push(g.attributes.uv?.getX(i)||0,g.attributes.uv?.getY(i)||0)
    }
    if(g.index)for(const i of g.index.array)idx.push(i+b)
    else for(let i=0;i<g.attributes.position.count;i++)idx.push(b+i)
    parent.remove(mesh);g.dispose()
   }
   const geo=new T.BufferGeometry()
   for(const [k,v,d] of [['position',p,3],['normal',normal,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,d))
   geo.setIndex(idx)
   parent.add(new T.Mesh(geo,material))
  }
 })
}
