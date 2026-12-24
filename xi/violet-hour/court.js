import * as T from '../vendor/three.min.js'
import {distance,targets} from './step.js'
const {sin,cos,PI,abs,exp}=Math,TAU=2*PI
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
let seed=421
const R=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
function surface(n,draw){
 const c=document.createElement('canvas');c.width=c.height=n
 const ctx=c.getContext('2d')
 ctx.scale(n/1000,n/1000);draw(ctx)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function scenery(c){
 const gradient=c.createLinearGradient(0,0,0,1000)
 for(const [t,h] of [[0,'#374866'],[.36,'#97cbd4'],[.6,'#ffe8bb'],[1,'#448282']])gradient.addColorStop(t,h)
 c.fillStyle=gradient;c.fillRect(0,0,1000,1000)
 function dot(x,y,w,h,col,a=0){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,a,0,TAU);c.fill()
 }
 const sun=c.createRadialGradient(702,268,0,702,268,345)
 sun.addColorStop(0,'#fffce5');sun.addColorStop(.28,'#ffebbe88');sun.addColorStop(1,'#ffd79800')
 c.fillStyle=sun;c.fillRect(0,0,1000,720)
 dot(702,268,94,94,'#fff7d7')
 for(let j=0;j<43;j++){
  const x=R()*1100,y=R()*490
  for(let i=0;i<19;i++)dot(x+R()*151,y+R()*21,R()*69,R()*12,'#fff4dc17',-.035)
 }
 for(let j=0;j<4;j++){
  const col=['#9baabd','#7795a7','#558393','#315f70'][j]
  for(let i=0;i<1000;i++){
   const y=420+j*107+43*sin(i*.013+3*j)+17*sin(i*.041+9*j)+115*sin(i*.0034)+R()*14
   c.fillStyle=col;c.fillRect(i,y,1,1000-y)
   if(j>0&&R()>.65){
    const h=R()*j*16
    for(let k=0;k<7;k++)dot(i,y-h+k*h/6,1+k*.55,h*.22+.1,col)
   }
  }
  const fog=c.createLinearGradient(0,390+105*j,0,640+105*j)
  fog.addColorStop(0,'#fae9b400');fog.addColorStop(.8,'#ffeecc88')
  c.fillStyle=fog;c.fillRect(0,390+105*j,1000,410)
 }
 for(const [x,b,h] of [[120,621,247],[175,605,143],[220,631,188],[808,563,168],[851,554,244],[894,558,152]]){
  c.fillStyle='#39576a9d'
  c.fillRect(x-13,b-h+49,26,h+120)
  for(let k=0;k<3;k++){
   const y=b-h+48+k*34
   c.beginPath();c.moveTo(x-30,y);c.quadraticCurveTo(x-6,y-10,x,y-48);c.quadraticCurveTo(x+8,y-9,x+30,y);c.fill()
   c.fillStyle='#ffe4aa';c.fillRect(x-2,y+5,4,11);c.fillStyle='#39576ad9'
  }
 }
 for(let i=0;i<1000;i++){
  const y=537+65*sin(i*.0037)+13*sin(i*.041)+11*cos(i*.017)+R()*11
  c.fillStyle='#4c7984';c.fillRect(i,y,1,490)
  if(R()>.49)dot(i,y,3,4+R()*27,'#4c7984')
 }
 const haze=c.createLinearGradient(0,520,0,795)
 haze.addColorStop(0,'#fff8db00');haze.addColorStop(1,'#f0d7b1bb')
 c.fillStyle=haze;c.fillRect(0,520,1000,480)
 // The valley and its reflecting pool.
 const water=c.createLinearGradient(0,686,0,966)
 water.addColorStop(0,'#adc8be');water.addColorStop(1,'#365867')
 c.fillStyle=water;c.fillRect(0,684,1000,316)
 for(let i=0;i<3100;i++){
  const x=R()*1000,y=685+R()*247
  c.fillStyle=abs(x-700)<R()*107?'#fff5ceab':'#e3f4e534'
  c.fillRect(x,y,R()*33,R()*1.6)
 }
 for(let i=0;i<1000;i++){
  const top=705+sin(i*.009)*16-53*cos(i*.005)+210*(1-Math.min(1,Math.abs(i-490)/420))**2
  if(i>436&&i<560)continue
  c.fillStyle='#305061';c.fillRect(i,top,2,395)
  if(R()<.51)dot(i,top,2,5+R()*21,'#305061')
 }
 // Branches and flowers at three depths, with warm edges on the lit side.
 for(const s of [-1,1]){
  c.save();if(s===1){c.translate(1000,0);c.scale(-1,1)}
  function branch(x,y,a,l,d){
   const u=x+cos(a)*l,v=y+sin(a)*l
   c.lineCap='round';c.lineWidth=d*d*.99;c.strokeStyle='#202f4099'
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l*.15,(y+v)/2,u,v);c.stroke()
   if(d>1){
    branch(u,v,a-.42*R(),l*.79,d-1)
    branch(u,v,a+.22+R()*.47,l*.82,d-1)
   }
   if(d<=3){
    for(let j=0;j<330;j++){
     const b=R()*TAU,r=R()**.56,xx=u+r*74*cos(b),yy=v+r*42*sin(b)
     const t=Math.min(4,Math.max(0,Math.floor(2.7-1.65*sin(b)*r+1.75*(R()-.5))))
     dot(xx,yy,2+R()*8,1.5+R()*3,['#112e38','#1c4450','#386663','#628563','#a9b971'][t],R()*2-1)
    }
    for(let i=0;i<4;i++){
     const ox=u+R()*90-45,h=R()*96+18
     for(let k=0;k<52;k++){
      const q=R(),w=1-q
      dot(ox+(R()-.5)*(15*w+3)+5*sin(q*3),v+21+q*h,2+3*w,2+2*R(),['#cf9fa6','#efe1d0','#ba8698','#965d78'][k%4],R()*3)
     }
    }
   }
  }
  branch(-75,692,-1.51,235+s*17,6)
  c.restore()
 }
 for(let i=0;i<1650;i++){
  const x=R()*1000,y=772+R()*230+96*sin(x*.004)
  dot(x,y,1+R()*5,8+R()*29,['#1c4f50','#346969','#9aaf73','#4c846c'][i%4],R()-.5)
  if(i%5===0)dot(x,y-15,4,3,'#ffe9ae')
 }
}
function dial(c){
 c.translate(500,500)
 const radial=c.createRadialGradient(0,0,0,0,0,500)
 radial.addColorStop(0,'#547075');radial.addColorStop(.73,'#253d4a');radial.addColorStop(1,'#13232e')
 c.fillStyle=radial;c.fillRect(-500,-500,1000,1000)
 for(let i=0;i<23000;i++){
  c.fillStyle=i%2?'#0b203723':'#fffcc311';c.fillRect(R()*1000-500,R()*1000-500,R()*12,R()*2)
 }
 function circle(r,w,col='#e8bd74'){
  c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(0,0,r,0,TAU);c.stroke()
 }
 for(const r of [56,63,175,198,268,277,342,385,390,460,481])circle(r,r===385?4:1.35)
 for(let i=0;i<120;i++){
  c.rotate(TAU/120)
  c.fillStyle='#ffe6a6';c.fillRect(-1,350,2,i%5?10:29)
  if(i%10)continue
  c.strokeStyle='#ffdc90';c.lineWidth=1.5
  c.beginPath();c.moveTo(0,63);c.quadraticCurveTo(-83,188,0,333);c.quadraticCurveTo(83,188,0,63);c.stroke()
  c.beginPath();c.moveTo(0,105);c.lineTo(-12,215);c.lineTo(0,281);c.lineTo(12,215);c.closePath();c.stroke()
  c.save();c.translate(0,423);circle(24,2);circle(15,.9);c.rotate(PI/4);c.fillRect(-5,-5,10,10);c.restore()
 }
}
export function court(scene){
 const backdrop=surface(1450,scenery)
 // The still painted landscape sits beyond the physical court.
 const sky=document.createElement('canvas');sky.width=sky.height=1450;sky.id='land';sky.setAttribute('aria-hidden','true')
 sky.getContext('2d').drawImage(backdrop.image,0,0)
 document.getElementById('stage').prepend(sky)
 const pad=new T.Mesh(new T.CircleGeometry(2.53,120),new T.MeshBasicMaterial({map:surface(1536,dial),toneMapped:false}))
 pad.rotation.x=-PI/2;pad.position.set(.59,0,0)
 const ground=new T.Group();scene.add(ground);ground.add(pad)
 const blur=surface(128,c=>{
  const g=c.createRadialGradient(500,500,0,500,500,500)
  g.addColorStop(0,'white');g.addColorStop(.52,'#ffffff60');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,1000,1000)
 })
 const shadows=[0,1,2].map(i=>{
  const m=new T.Mesh(new T.PlaneGeometry(i===2?1.52:.44,i===2?.84:.66),new T.MeshBasicMaterial({map:blur,color:0x031420,transparent:true,opacity:.83,depthWrite:false}))
  m.rotation.x=-PI/2;ground.add(m);return m
 })
 const petals=new T.InstancedMesh(new T.SphereGeometry(1,7,4),new T.MeshStandardMaterial({color:'#fff5d8',emissive:'#946351',roughness:.72}),116)
 petals.frustumCulled=false;scene.add(petals)
 const notes=Array.from({length:116},()=>[R()*5-2,R()*4,R()*2.8-2.7,R()*.014+.003,R()*7])
 const helper=new T.Object3D()
 const wake=new T.Group();ground.add(wake)
 const trails=[]
 for(let i=0;i<6;i++){
  const path=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(56*3),3);path.setAttribute('position',pos)
  const line=new T.Line(path,new T.LineBasicMaterial({color:i%2?'#8dfaff':'#fffbd9',transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
  line.frustumCulled=false;wake.add(line);trails.push(line)
 }
 const ripples=[0,1,2].map(i=>{
  const o=new T.Mesh(new T.RingGeometry(1-.017/(i+1),1,80),new T.MeshBasicMaterial({color:i%2?'#ffeb96':'#adffff',side:T.DoubleSide,transparent:true,depthWrite:false,toneMapped:false}))
  ground.add(o);o.rotation.x=-PI/2;return o
 })
 const sparks=new T.Group();ground.add(sparks)
 const motes=[]
 for(let i=0;i<32;i++){
  const m=new T.Sprite(new T.SpriteMaterial({map:blur,color:i%3?'#91ebff':'#fff6cb',blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false}))
  motes.push(m);sparks.add(m)
 }
 const pulse=new T.PointLight('#a1f7ff',0,2.4,1.4);ground.add(pulse)
 return (p,yaw)=>{
  ground.rotation.y=yaw
  for(let i=0;i<2;i++){
   const f=targets(p,i?1:-1)
   shadows[i].position.set(f.x,.006,f.z+.06);shadows[i].material.opacity=.96-.64*f.lift
  }
  shadows[2].position.set(p.x,.003,-.05);shadows[2].material.opacity=.56-p.fly*.27
  petals.visible=!document.getElementById('stage').classList.contains('portrait')
  for(let i=0;i<notes.length;i++){
   const [x,y,z,r,a]=notes[i],phase=p.t*PI*.25
   helper.position.set(x+.31*sin(phase+a)+.34*p.wind,(4+y-p.t/2)%4-.34,z+.15*cos(phase+a))
   helper.scale.set(r*1.3,.16*r,.76*r)
   helper.rotation.set(phase*3+a,a+phase*2,phase*5)
   helper.updateMatrix();petals.setMatrixAt(i,helper.matrix)
  }
  petals.instanceMatrix.needsUpdate=true
  const flash=exp(-(((p.u-.038)/.157)**2))
  pulse.intensity=flash*.73;pulse.position.set(p.x,.68,.55)
  sparks.visible=flash>.006
  motes.forEach((m,i)=>{
   const q=(i*.618034+p.t*2.1)%1
   m.position.set(p.x-p.sign*q*1.34,.22+(i%11)*.12+.075*sin(22*q+i),.28*cos(3*i))
   m.scale.set(.21*flash,.031*flash,.1);m.material.opacity=sin(PI*q)*flash
  })
  wake.visible=flash>.007
  if(wake.visible)trails.forEach((line,i)=>{
   const pos=line.geometry.attributes.position
   for(let k=0;k<pos.count;k++){
    const a=k/(pos.count-1),b=sin(a*PI),t=a*9+p.t*18+i*2
    pos.setXYZ(k,p.x-p.sign*(.096+1.28*a)*flash,.32+.094*i+.16*sin(a*4+i)*b+.034*sin(t*5)*b,
     (i%3===0?.24:-.26)+.23*sin(t)*b)
   }
   pos.needsUpdate=true;line.material.opacity=flash*.9
  })
  ripples.forEach((o,i)=>{
   const f=(p.u-.11-i*.066)/.48
   o.visible=f>0&&f<1
   o.position.set(p.out?distance+.165:-.165,.009,.072*p.sign)
   o.scale.setScalar(.1+.96*(1-(1-f)**2));o.material.opacity=(1-f)**2
  })
 }
}
